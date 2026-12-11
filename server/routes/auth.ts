import { Router, type Response } from 'express';
import crypto from 'node:crypto';
import { ensureUserSupportDocs, getCollections, getDb } from '../db/mongo.ts';
import {
  clearSessionCookie,
  optionalAuth,
  sanitizeUser,
  setSessionCookie,
  type AuthedRequest,
} from '../middleware/auth.ts';
import {
  asEmail,
  asString,
  asTrimmedString,
  generateOtpCode,
  generateSessionToken,
  hashPassword,
  hashToken,
  verifyPassword,
} from '../utils/security.ts';

export const authRouter = Router();

async function createAndStoreSession(
  userId: NonNullable<AuthedRequest['authUserId']>,
  rememberMe: boolean,
  res: Response
): Promise<string> {
  const cols = await getCollections();
  const rawToken = generateSessionToken();
  const tokenHash = hashToken(rawToken);
  const now = new Date();
  const ttlDays = rememberMe ? 30 : 1;
  const expiresAt = new Date(now.getTime() + ttlDays * 24 * 60 * 60 * 1000);

  await cols.sessions.insertOne({
    tokenHash,
    userId,
    rememberMe,
    expiresAt,
    createdAt: now,
  });

  setSessionCookie(res, rawToken, rememberMe);
  return rawToken;
}

async function issueOtp(email: string, purpose: 'register' | 'forgot_password'): Promise<string> {
  const cols = await getCollections();
  const code = generateOtpCode();
  const now = new Date();
  const expiresAt = new Date(now.getTime() + 10 * 60 * 1000);

  await cols.otpTokens.deleteMany({ email, purpose });
  await cols.otpTokens.insertOne({
    email,
    purpose,
    codeHash: hashToken(`${email}:${purpose}:${code}`),
    demoCode: code,
    verified: false,
    expiresAt,
    createdAt: now,
  });

  return code;
}

authRouter.get('/check-session', optionalAuth, async (req: AuthedRequest, res: Response) => {
  res.json({
    success: true,
    authenticated: Boolean(req.authUser),
    user: req.authUser ?? null,
  });
});

authRouter.post('/register', async (req, res) => {
  try {
    const name = asTrimmedString(req.body?.name, 120);
    const email = asEmail(req.body?.email);
    const phone = asTrimmedString(req.body?.phone, 30) || null;
    const password = asString(req.body?.password);

    if (!name || name.length < 2) {
      res.status(422).json({ success: false, message: 'Please enter your full name (at least 2 characters).' });
      return;
    }
    if (!email) {
      res.status(422).json({ success: false, message: 'Please enter a valid email address.' });
      return;
    }
    if (!password || password.length < 6 || password.length > 128) {
      res.status(422).json({ success: false, message: 'Password must be at least 6 characters.' });
      return;
    }

    const cols = await getCollections();
    const existing = await cols.users.findOne({ email });
    if (existing) {
      if (!existing.verified) {
        const otp = await issueOtp(email, 'register');
        res.json({
          success: true,
          message: 'Account exists but is unverified. A new OTP has been sent.',
          email,
          demoOtp: otp,
        });
        return;
      }
      res.status(409).json({ success: false, message: 'Email already registered.' });
      return;
    }

    const now = new Date();
    const memberId = `LMS-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
    const result = await cols.users.insertOne({
      name,
      email,
      phone,
      passwordHash: hashPassword(password),
      role: 'student',
      status: 'active',
      verified: false,
      memberId,
      avatar: null,
      createdAt: now,
      updatedAt: now,
    });

    const db = await getDb();
    await ensureUserSupportDocs(db, result.insertedId);
    const demoOtp = await issueOtp(email, 'register');

    res.status(201).json({
      success: true,
      message: 'Account created! Please verify with OTP.',
      email,
      demoOtp,
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Registration failed.';
    res.status(500).json({ success: false, message: msg });
  }
});

authRouter.post('/resend-otp', async (req, res) => {
  try {
    const email = asEmail(req.body?.email);
    const purpose = req.body?.purpose === 'forgot_password' ? 'forgot_password' : 'register';
    if (!email) {
      res.status(422).json({ success: false, message: 'Valid email is required.' });
      return;
    }

    const cols = await getCollections();
    const user = await cols.users.findOne({ email });
    if (!user) {
      res.status(404).json({ success: false, message: 'Account not found.' });
      return;
    }

    const demoOtp = await issueOtp(email, purpose);
    res.json({ success: true, message: 'A new OTP has been sent.', demoOtp });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Unable to resend OTP.';
    res.status(500).json({ success: false, message: msg });
  }
});

authRouter.post('/verify-otp', async (req, res) => {
  try {
    const email = asEmail(req.body?.email);
    const code = asTrimmedString(req.body?.code, 6);
    if (!email || !code || !/^\d{6}$/.test(code)) {
      res.status(422).json({ success: false, message: 'Valid email and 6-digit OTP are required.' });
      return;
    }

    const cols = await getCollections();
    const expectedHash = hashToken(`${email}:register:${code}`);
    const otpDoc = await cols.otpTokens.findOne({
      email,
      purpose: 'register',
      codeHash: expectedHash,
      expiresAt: { $gt: new Date() },
    });

    if (!otpDoc) {
      res.status(401).json({ success: false, message: 'Invalid or expired OTP.' });
      return;
    }

    const user = await cols.users.findOneAndUpdate(
      { email },
      { $set: { verified: true, updatedAt: new Date() } },
      { returnDocument: 'after' }
    );

    if (!user || !user._id) {
      res.status(404).json({ success: false, message: 'User not found.' });
      return;
    }

    await cols.otpTokens.deleteMany({ email, purpose: 'register' });
    const db = await getDb();
    await ensureUserSupportDocs(db, user._id);

    await cols.notifications.insertOne({
      userId: user._id,
      title: 'Verified',
      text: `Welcome to LibraX, ${user.name.split(' ')[0]}! 🎉`,
      icon: 'fa-star',
      type: 'success',
      unread: true,
      timeLabel: 'Just now',
      createdAt: new Date(),
    });

    const token = await createAndStoreSession(user._id, true, res);
    res.json({
      success: true,
      message: 'Account verified successfully!',
      token,
      user: sanitizeUser(user),
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'OTP verification failed.';
    res.status(500).json({ success: false, message: msg });
  }
});

authRouter.post('/login', async (req, res) => {
  try {
    const email = asEmail(req.body?.email);
    const password = asString(req.body?.password);
    const rememberMe = Boolean(req.body?.rememberMe);

    if (!email || !password) {
      res.status(422).json({ success: false, message: 'Email and password are required.' });
      return;
    }

    const cols = await getCollections();
    const user = await cols.users.findOne({ email });
    if (!user || user.status !== 'active' || !verifyPassword(password, user.passwordHash)) {
      res.status(401).json({ success: false, message: 'Invalid email or password.' });
      return;
    }

    if (!user.verified) {
      const demoOtp = await issueOtp(email, 'register');
      res.status(403).json({
        success: false,
        requiresOtp: true,
        email,
        demoOtp,
        message: 'Please verify your account first.',
      });
      return;
    }

    if (!user._id) {
      res.status(500).json({ success: false, message: 'User record invalid.' });
      return;
    }

    const db = await getDb();
    await ensureUserSupportDocs(db, user._id);

    const token = await createAndStoreSession(user._id, rememberMe, res);
    res.json({
      success: true,
      message: 'Login successful.',
      token,
      user: sanitizeUser(user),
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Login failed.';
    res.status(500).json({ success: false, message: msg });
  }
});

authRouter.post('/logout', optionalAuth, async (req: AuthedRequest, res: Response) => {
  try {
    if (req.sessionTokenHash) {
      const cols = await getCollections();
      await cols.sessions.deleteOne({ tokenHash: req.sessionTokenHash });
    }
  } catch {
    // Ignore DB errors during logout cleanup
  }
  clearSessionCookie(res);
  res.json({ success: true, message: 'Logged out successfully.' });
});

authRouter.post('/forgot-password', async (req, res) => {
  try {
    const email = asEmail(req.body?.email);
    if (!email) {
      res.status(422).json({ success: false, message: 'Valid email is required.' });
      return;
    }

    const cols = await getCollections();
    const user = await cols.users.findOne({ email });
    if (!user) {
      res.status(404).json({ success: false, message: 'No account found with this email.' });
      return;
    }

    const demoOtp = await issueOtp(email, 'forgot_password');
    res.json({
      success: true,
      message: 'OTP generated successfully.',
      demoOtp,
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Failed to generate OTP.';
    res.status(500).json({ success: false, message: msg });
  }
});

authRouter.post('/verify-forgot-otp', async (req, res) => {
  try {
    const email = asEmail(req.body?.email);
    const code = asTrimmedString(req.body?.code, 6);
    if (!email || !code || !/^\d{6}$/.test(code)) {
      res.status(422).json({ success: false, message: 'Valid email and 6-digit OTP are required.' });
      return;
    }

    const cols = await getCollections();
    const expectedHash = hashToken(`${email}:forgot_password:${code}`);
    const otpDoc = await cols.otpTokens.findOneAndUpdate(
      {
        email,
        purpose: 'forgot_password',
        codeHash: expectedHash,
        expiresAt: { $gt: new Date() },
      },
      { $set: { verified: true } },
      { returnDocument: 'after' }
    );

    if (!otpDoc) {
      res.status(401).json({ success: false, message: 'Invalid or expired OTP.' });
      return;
    }

    res.json({ success: true, message: 'OTP verified successfully.' });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Failed to verify OTP.';
    res.status(500).json({ success: false, message: msg });
  }
});

authRouter.post('/reset-password', async (req, res) => {
  try {
    const email = asEmail(req.body?.email);
    const code = asTrimmedString(req.body?.code, 6);
    const newPassword = asString(req.body?.newPassword);

    if (!email || !code || !/^\d{6}$/.test(code)) {
      res.status(422).json({ success: false, message: 'Valid verification session required.' });
      return;
    }
    if (!newPassword || newPassword.length < 6 || newPassword.length > 128) {
      res.status(422).json({ success: false, message: 'Password must be at least 6 characters.' });
      return;
    }

    const cols = await getCollections();
    const expectedHash = hashToken(`${email}:forgot_password:${code}`);
    const otpDoc = await cols.otpTokens.findOne({
      email,
      purpose: 'forgot_password',
      codeHash: expectedHash,
      verified: true,
      expiresAt: { $gt: new Date() },
    });

    if (!otpDoc) {
      res.status(401).json({ success: false, message: 'OTP verification expired or invalid.' });
      return;
    }

    const updatedUser = await cols.users.findOneAndUpdate(
      { email },
      { $set: { passwordHash: hashPassword(newPassword), updatedAt: new Date() } },
      { returnDocument: 'after' }
    );

    if (!updatedUser || !updatedUser._id) {
      res.status(404).json({ success: false, message: 'Account not found.' });
      return;
    }

    await cols.otpTokens.deleteMany({ email, purpose: 'forgot_password' });
    await cols.sessions.deleteMany({ userId: updatedUser._id });

    res.json({ success: true, message: 'Password reset successfully! Please login.' });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Unable to reset password.';
    res.status(500).json({ success: false, message: msg });
  }
});
