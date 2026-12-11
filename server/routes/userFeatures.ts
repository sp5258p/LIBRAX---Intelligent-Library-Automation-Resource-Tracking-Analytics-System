import { Router } from 'express';
import { ensureUserSupportDocs, getCollections, getDb } from '../db/mongo.ts';
import { requireAuth, sanitizeUser, type AuthedRequest } from '../middleware/auth.ts';
import { serializeCatalogItem } from './catalog.ts';
import {
  asIntInRange,
  asTrimmedString,
  isValidAvatarDataUrl,
  todayStrLocal,
} from '../utils/security.ts';

export const userFeaturesRouter = Router();

const ACHIEVEMENTS = [
  { id: 'a1', name: 'First Steps', desc: '3-day reading streak', days: 3 },
  { id: 'a2', name: 'Week Warrior', desc: '7-day reading streak', days: 7 },
  { id: 'a3', name: 'Fortnight Fan', desc: '14-day reading streak', days: 14 },
  { id: 'a4', name: 'Monthly Master', desc: '30-day reading streak', days: 30 },
  { id: 'a5', name: 'Half Century', desc: '50-day reading streak', days: 50 },
  { id: 'a6', name: 'Centurion', desc: '100-day reading streak', days: 100 },
];

/* ===================== FAVORITES ===================== */
userFeaturesRouter.get('/favorites/list', requireAuth, async (req: AuthedRequest, res) => {
  try {
    const cols = await getCollections();
    const favs = await cols.favorites.find({ userId: req.authUserId! }).sort({ createdAt: -1 }).toArray();
    const codes = favs.map((f) => f.itemCode);
    const items = await cols.catalogItems.find({ itemCode: { $in: codes } }).toArray();
    res.json({ success: true, books: items.map(serializeCatalogItem) });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Unable to load favorites.';
    res.status(503).json({ success: false, message: msg });
  }
});

userFeaturesRouter.post('/favorites/toggle', requireAuth, async (req: AuthedRequest, res) => {
  try {
    const userId = req.authUserId!;
    const itemCode = asTrimmedString(req.body?.book_id ?? req.body?.itemCode, 40);
    if (!itemCode) {
      res.status(422).json({ success: false, message: 'Item id is required.' });
      return;
    }

    const cols = await getCollections();
    const item = await cols.catalogItems.findOne({ itemCode, status: 'active' });
    if (!item || !item._id) {
      res.status(404).json({ success: false, message: 'Catalog item not found.' });
      return;
    }

    const existing = await cols.favorites.findOne({ userId, itemCode });
    if (existing) {
      await cols.favorites.deleteOne({ _id: existing._id });
      res.json({ success: true, favorite: false, message: `Removed "${item.title}" from favorites` });
      return;
    }

    const now = new Date();
    await cols.favorites.insertOne({ userId, itemId: item._id, itemCode, createdAt: now });
    await cols.notifications.insertOne({
      userId,
      title: 'Favorite Added',
      text: `❤️ Added "${item.title}" to favorites`,
      icon: 'fa-heart',
      type: 'success',
      unread: false,
      timeLabel: 'Just now',
      createdAt: now,
    });

    res.json({ success: true, favorite: true, message: `❤️ "${item.title}" added to favorites!` });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Unable to toggle favorite.';
    res.status(500).json({ success: false, message: msg });
  }
});

/* ===================== WISHLIST ===================== */
userFeaturesRouter.get('/wishlist/list', requireAuth, async (req: AuthedRequest, res) => {
  try {
    const cols = await getCollections();
    const list = await cols.wishlist.find({ userId: req.authUserId! }).sort({ createdAt: -1 }).toArray();
    const codes = list.map((w) => w.itemCode);
    const items = await cols.catalogItems.find({ itemCode: { $in: codes } }).toArray();
    res.json({ success: true, books: items.map(serializeCatalogItem) });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Unable to load wishlist.';
    res.status(503).json({ success: false, message: msg });
  }
});

userFeaturesRouter.post('/wishlist/toggle', requireAuth, async (req: AuthedRequest, res) => {
  try {
    const userId = req.authUserId!;
    const itemCode = asTrimmedString(req.body?.book_id ?? req.body?.itemCode, 40);
    if (!itemCode) {
      res.status(422).json({ success: false, message: 'Item id is required.' });
      return;
    }

    const cols = await getCollections();
    const item = await cols.catalogItems.findOne({ itemCode, status: 'active' });
    if (!item || !item._id) {
      res.status(404).json({ success: false, message: 'Catalog item not found.' });
      return;
    }

    const existing = await cols.wishlist.findOne({ userId, itemCode });
    if (existing) {
      await cols.wishlist.deleteOne({ _id: existing._id });
      res.json({ success: true, wishlisted: false, message: 'Removed from wishlist' });
      return;
    }

    const now = new Date();
    await cols.wishlist.insertOne({ userId, itemId: item._id, itemCode, createdAt: now });
    await cols.notifications.insertOne({
      userId,
      title: 'Wishlist Added',
      text: `🔖 Added "${item.title}" to wishlist`,
      icon: 'fa-bookmark',
      type: '',
      unread: false,
      timeLabel: 'Just now',
      createdAt: now,
    });

    res.json({ success: true, wishlisted: true, message: `🔖 "${item.title}" added to wishlist!` });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Unable to toggle wishlist.';
    res.status(500).json({ success: false, message: msg });
  }
});

/* ===================== READING PROGRESS, HISTORY & STREAK ===================== */
userFeaturesRouter.post('/reading/progress', requireAuth, async (req: AuthedRequest, res) => {
  try {
    const userId = req.authUserId!;
    const itemCode = asTrimmedString(req.body?.itemCode, 40);
    const chapter = asIntInRange(req.body?.chapter ?? 1, 1, 200) ?? 1;
    const minutesAdded = asIntInRange(req.body?.minutesAdded ?? 1, 0, 600) ?? 1;

    if (!itemCode) {
      res.status(422).json({ success: false, message: 'itemCode is required.' });
      return;
    }

    const cols = await getCollections();
    const item = await cols.catalogItems.findOne({ itemCode });
    if (!item) {
      res.status(404).json({ success: false, message: 'Item not found.' });
      return;
    }

    const now = new Date();
    const today = todayStrLocal();

    await cols.readingProgress.updateOne(
      { userId, itemCode },
      {
        $set: { chapter, updatedAt: now },
        $inc: { minutes: minutesAdded },
        $setOnInsert: { userId, itemCode, bookmarkChapter: null, completed: false },
      },
      { upsert: true }
    );

    if (minutesAdded > 0) {
      await cols.readingHistory.updateOne(
        { userId, itemCode, date: today },
        {
          $inc: { minutes: minutesAdded },
          $set: { title: item.title, type: item.category, readAt: now },
          $setOnInsert: { userId, itemCode, date: today },
        },
        { upsert: true }
      );
    }

    const db = await getDb();
    await ensureUserSupportDocs(db, userId);
    const streak = await cols.readingStreaks.findOne({ userId });
    if (streak && minutesAdded > 0) {
      const prevLastDate = streak.lastDate;
      let todayMinutes = prevLastDate && prevLastDate !== today ? 0 : streak.todayMinutes || 0;
      let todayDone = prevLastDate && prevLastDate !== today ? false : Boolean(streak.todayDone);

      todayMinutes += minutesAdded;
      const totalMinutes = (streak.totalMinutes || 0) + minutesAdded;
      const readingDays = { ...(streak.readingDays || {}) };
      readingDays[today] = (readingDays[today] || 0) + minutesAdded;

      let current = streak.current || 0;
      let longest = streak.longest || 0;
      let xp = (streak.xp || 0) + 1;
      const unlockedAch = { ...(streak.unlockedAch || {}) };

      if (!todayDone && todayMinutes >= (streak.dailyGoal || 30)) {
        todayDone = true;
        if (!prevLastDate) {
          current = 1;
        } else if (prevLastDate !== today) {
          const diff = Math.round((new Date(today).getTime() - new Date(prevLastDate).getTime()) / 86400000);
          current = diff === 1 ? current + 1 : 1;
        }
        longest = Math.max(longest, current);
        xp += 100;

        await cols.notifications.insertOne({
          userId,
          title: 'Daily Goal Met',
          text: "🔥 You met today's reading goal! Keep the streak going.",
          icon: 'fa-fire',
          type: 'warning',
          unread: true,
          timeLabel: 'Just now',
          createdAt: now,
        });
      }

      for (const a of ACHIEVEMENTS) {
        if (current >= a.days && !unlockedAch[a.id]) {
          unlockedAch[a.id] = true;
          xp += 200;
          await cols.notifications.insertOne({
            userId,
            title: 'Achievement Unlocked',
            text: `🏆 Achievement: ${a.name} — ${a.desc}`,
            icon: 'fa-trophy',
            type: 'success',
            unread: true,
            timeLabel: 'Just now',
            createdAt: now,
          });
        }
      }

      await cols.readingStreaks.updateOne(
        { userId },
        {
          $set: {
            current,
            longest,
            readingDays,
            lastDate: today,
            totalMinutes,
            todayMinutes,
            todayDone,
            xp,
            unlockedAch,
            updatedAt: now,
          },
        }
      );
    }

    const [updatedProg, updatedStreak] = await Promise.all([
      cols.readingProgress.findOne({ userId, itemCode }),
      cols.readingStreaks.findOne({ userId }),
    ]);

    res.json({
      success: true,
      progress: updatedProg,
      streak: updatedStreak,
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Unable to save reading progress.';
    res.status(500).json({ success: false, message: msg });
  }
});

userFeaturesRouter.post('/reading/complete', requireAuth, async (req: AuthedRequest, res) => {
  try {
    const userId = req.authUserId!;
    const itemCode = asTrimmedString(req.body?.itemCode, 40);
    const chapters = asIntInRange(req.body?.chapters ?? 5, 1, 200) ?? 5;
    if (!itemCode) {
      res.status(422).json({ success: false, message: 'itemCode is required.' });
      return;
    }

    const cols = await getCollections();
    const now = new Date();
    const existing = await cols.readingProgress.findOne({ userId, itemCode });
    const alreadyCompleted = Boolean(existing?.completed);

    await cols.readingProgress.updateOne(
      { userId, itemCode },
      {
        $set: { chapter: chapters, completed: true, updatedAt: now },
        $setOnInsert: { userId, itemCode, minutes: 0, bookmarkChapter: null },
      },
      { upsert: true }
    );

    if (!alreadyCompleted) {
      await cols.readingStreaks.updateOne({ userId }, { $inc: { xp: 50 }, $set: { updatedAt: now } });
      await cols.notifications.insertOne({
        userId,
        title: 'Title Completed',
        text: '🏆 You finished reading! +50 XP Bonus',
        icon: 'fa-trophy',
        type: 'success',
        unread: true,
        timeLabel: 'Just now',
        createdAt: now,
      });
    }

    const streak = await cols.readingStreaks.findOne({ userId });
    res.json({ success: true, alreadyCompleted, xp: streak?.xp ?? 0 });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Unable to mark completed.';
    res.status(500).json({ success: false, message: msg });
  }
});

userFeaturesRouter.post('/reading/bookmark', requireAuth, async (req: AuthedRequest, res) => {
  try {
    const userId = req.authUserId!;
    const itemCode = asTrimmedString(req.body?.itemCode, 40);
    const chapter = asIntInRange(req.body?.chapter ?? 1, 1, 200) ?? 1;
    if (!itemCode) {
      res.status(422).json({ success: false, message: 'itemCode is required.' });
      return;
    }

    const cols = await getCollections();
    const existing = await cols.readingProgress.findOne({ userId, itemCode });
    const nextBookmark = existing?.bookmarkChapter === chapter ? null : chapter;
    const now = new Date();

    await cols.readingProgress.updateOne(
      { userId, itemCode },
      {
        $set: { bookmarkChapter: nextBookmark, updatedAt: now },
        $setOnInsert: { userId, itemCode, chapter, minutes: 0, completed: false },
      },
      { upsert: true }
    );

    res.json({
      success: true,
      bookmarkChapter: nextBookmark,
      message: nextBookmark ? '🔖 Chapter bookmarked!' : 'Bookmark removed',
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Unable to update bookmark.';
    res.status(500).json({ success: false, message: msg });
  }
});

userFeaturesRouter.get('/reading/history', requireAuth, async (req: AuthedRequest, res) => {
  try {
    const cols = await getCollections();
    const hist = await cols.readingHistory
      .find({ userId: req.authUserId! })
      .sort({ date: -1, readAt: -1 })
      .limit(100)
      .toArray();
    res.json({
      success: true,
      history: hist.map((h) => ({
        id: h.itemCode,
        title: h.title,
        type: h.type,
        date: h.date,
        minutes: h.minutes,
      })),
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Unable to fetch reading history.';
    res.status(503).json({ success: false, message: msg });
  }
});

/* ===================== STREAK GOAL & DEMO ACTIONS ===================== */
userFeaturesRouter.post('/streak/goal', requireAuth, async (req: AuthedRequest, res) => {
  try {
    const userId = req.authUserId!;
    const dailyGoal = asIntInRange(req.body?.dailyGoal, 5, 240);
    if (!dailyGoal) {
      res.status(422).json({ success: false, message: 'Daily goal must be between 5 and 240 minutes.' });
      return;
    }
    const cols = await getCollections();
    await cols.readingStreaks.updateOne(
      { userId },
      { $set: { dailyGoal, updatedAt: new Date() } },
      { upsert: true }
    );
    res.json({ success: true, dailyGoal });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Unable to update reading goal.';
    res.status(500).json({ success: false, message: msg });
  }
});

userFeaturesRouter.post('/streak/demo', requireAuth, async (req: AuthedRequest, res) => {
  try {
    const userId = req.authUserId!;
    const action = asTrimmedString(req.body?.action, 20);
    const cols = await getCollections();
    const db = await getDb();
    await ensureUserSupportDocs(db, userId);

    const streak = await cols.readingStreaks.findOne({ userId });
    if (!streak) {
      res.status(404).json({ success: false, message: 'Streak record missing.' });
      return;
    }

    const now = new Date();
    const today = todayStrLocal();
    const readingDays = { ...(streak.readingDays || {}) };
    const unlockedAch = { ...(streak.unlockedAch || {}) };
    let current = streak.current || 0;
    let longest = streak.longest || 0;
    let todayMinutes = streak.todayMinutes || 0;
    let totalMinutes = streak.totalMinutes || 0;
    let todayDone = Boolean(streak.todayDone);
    let xp = streak.xp || 0;
    let lastDate = streak.lastDate;
    const dailyGoal = streak.dailyGoal || 30;

    if (action === 'streak7') {
      for (let i = 6; i >= 0; i--) {
        const d = new Date(now);
        d.setDate(now.getDate() - i);
        const k = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
        readingDays[k] = dailyGoal;
      }
      current = 7;
      longest = Math.max(longest, 7);
      lastDate = today;
      todayMinutes = dailyGoal;
      todayDone = true;
      xp += 700;
      await cols.notifications.insertOne({
        userId,
        title: '7-Day Streak',
        text: '🔥 7-Day Reading Streak! Keep going strong.',
        icon: 'fa-fire',
        type: 'warning',
        unread: true,
        timeLabel: 'Just now',
        createdAt: now,
      });
    } else if (action === 'today') {
      todayMinutes = dailyGoal;
      totalMinutes += dailyGoal;
      readingDays[today] = dailyGoal;
      todayDone = true;
      if (!lastDate) current = 1;
      else if (lastDate !== today) {
        const diff = Math.round((new Date(today).getTime() - new Date(lastDate).getTime()) / 86400000);
        current = diff === 1 ? current + 1 : 1;
      }
      longest = Math.max(longest, current);
      lastDate = today;
      xp += 100;
      await cols.notifications.insertOne({
        userId,
        title: 'Daily Goal Met',
        text: '✅ Daily reading goal met!',
        icon: 'fa-check-circle',
        type: 'success',
        unread: true,
        timeLabel: 'Just now',
        createdAt: now,
      });
    } else if (action === 'reset') {
      current = 0;
      todayDone = false;
      todayMinutes = 0;
    } else {
      res.status(422).json({ success: false, message: 'Invalid demo action.' });
      return;
    }

    for (const a of ACHIEVEMENTS) {
      if (current >= a.days && !unlockedAch[a.id]) {
        unlockedAch[a.id] = true;
        xp += 200;
      }
    }

    await cols.readingStreaks.updateOne(
      { userId },
      {
        $set: {
          current,
          longest,
          readingDays,
          lastDate,
          totalMinutes,
          todayMinutes,
          todayDone,
          xp,
          unlockedAch,
          updatedAt: now,
        },
      }
    );

    const updated = await cols.readingStreaks.findOne({ userId });
    res.json({ success: true, streak: updated });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Unable to update streak.';
    res.status(500).json({ success: false, message: msg });
  }
});

/* ===================== NOTIFICATIONS ===================== */
userFeaturesRouter.get('/notifications/list', requireAuth, async (req: AuthedRequest, res) => {
  try {
    const cols = await getCollections();
    const list = await cols.notifications
      .find({ userId: req.authUserId! })
      .sort({ createdAt: -1 })
      .limit(30)
      .toArray();
    res.json({
      success: true,
      notifications: list.map((n) => ({
        id: n._id ? n._id.toHexString() : '',
        text: n.text,
        icon: n.icon,
        type: n.type,
        unread: n.unread,
        time: n.timeLabel,
      })),
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Unable to load notifications.';
    res.status(503).json({ success: false, message: msg });
  }
});

userFeaturesRouter.post('/notifications/create', requireAuth, async (req: AuthedRequest, res) => {
  try {
    const text = asTrimmedString(req.body?.text, 300);
    const icon = asTrimmedString(req.body?.icon, 40) || 'fa-circle-info';
    const type = asTrimmedString(req.body?.type, 20) || 'info';
    const unread = req.body?.unread !== false;
    if (!text) {
      res.status(422).json({ success: false, message: 'Notification text required.' });
      return;
    }

    const cols = await getCollections();
    const now = new Date();
    const ins = await cols.notifications.insertOne({
      userId: req.authUserId!,
      title: 'Notification',
      text,
      icon,
      type,
      unread,
      timeLabel: 'Just now',
      createdAt: now,
    });

    res.status(201).json({
      success: true,
      notification: {
        id: ins.insertedId.toHexString(),
        text,
        icon,
        type,
        unread,
        time: 'Just now',
      },
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Unable to save notification.';
    res.status(500).json({ success: false, message: msg });
  }
});

userFeaturesRouter.post('/notifications/read', requireAuth, async (req: AuthedRequest, res) => {
  try {
    const notifId = asTrimmedString(req.body?.id, 60);
    if (!notifId || !/^[a-fA-F0-9]{24}$/.test(notifId)) {
      res.status(422).json({ success: false, message: 'Valid notification id required.' });
      return;
    }
    const cols = await getCollections();
    const { ObjectId } = await import('mongodb');
    await cols.notifications.updateOne(
      { _id: new ObjectId(notifId), userId: req.authUserId! },
      { $set: { unread: false } }
    );
    res.json({ success: true });
  } catch {
    res.status(500).json({ success: false });
  }
});

userFeaturesRouter.delete('/notifications/clear', requireAuth, async (req: AuthedRequest, res) => {
  try {
    const cols = await getCollections();
    await cols.notifications.deleteMany({ userId: req.authUserId! });
    res.json({ success: true, message: 'All notifications cleared.' });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Unable to clear notifications.';
    res.status(500).json({ success: false, message: msg });
  }
});

/* ===================== PROFILE ===================== */
userFeaturesRouter.get('/profile/get', requireAuth, async (req: AuthedRequest, res) => {
  res.json({ success: true, user: req.authUser });
});

userFeaturesRouter.post('/profile/update', requireAuth, async (req: AuthedRequest, res) => {
  try {
    const name = asTrimmedString(req.body?.name, 120);
    const phone = asTrimmedString(req.body?.phone, 30);
    if (!name || name.length < 2) {
      res.status(422).json({ success: false, message: 'Name is required (at least 2 characters).' });
      return;
    }
    const cols = await getCollections();
    const updated = await cols.users.findOneAndUpdate(
      { _id: req.authUserId! },
      { $set: { name, phone: phone ?? null, updatedAt: new Date() } },
      { returnDocument: 'after' }
    );
    if (!updated) {
      res.status(404).json({ success: false, message: 'User not found.' });
      return;
    }
    res.json({ success: true, message: 'Profile updated.', user: sanitizeUser(updated) });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Unable to update profile.';
    res.status(500).json({ success: false, message: msg });
  }
});

userFeaturesRouter.post('/profile/avatar', requireAuth, async (req: AuthedRequest, res) => {
  try {
    const avatar = req.body?.avatar;
    if (avatar !== null && !isValidAvatarDataUrl(avatar)) {
      res.status(422).json({ success: false, message: 'Please upload a valid PNG, JPEG, GIF, or WEBP image (max 1.5MB).' });
      return;
    }
    const cols = await getCollections();
    const updated = await cols.users.findOneAndUpdate(
      { _id: req.authUserId! },
      { $set: { avatar, updatedAt: new Date() } },
      { returnDocument: 'after' }
    );
    if (!updated) {
      res.status(404).json({ success: false, message: 'User not found.' });
      return;
    }
    res.json({ success: true, message: 'Profile picture updated!', user: sanitizeUser(updated) });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Unable to update profile picture.';
    res.status(500).json({ success: false, message: msg });
  }
});

/* ===================== SETTINGS ===================== */
userFeaturesRouter.get('/settings/get', requireAuth, async (req: AuthedRequest, res) => {
  try {
    const cols = await getCollections();
    const settings = await cols.userSettings.findOne({ userId: req.authUserId! });
    res.json({ success: true, settings });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Unable to load settings.';
    res.status(503).json({ success: false, message: msg });
  }
});

userFeaturesRouter.post('/settings/update', requireAuth, async (req: AuthedRequest, res) => {
  try {
    const notifEmail = Boolean(req.body?.notifEmail);
    const notifSms = Boolean(req.body?.notifSms);
    const darkMode = Boolean(req.body?.darkMode);
    const fontSize = asIntInRange(req.body?.fontSize ?? 16, 12, 26) ?? 16;
    const rt = asTrimmedString(req.body?.readerTheme, 20);
    const readerTheme: 'light' | 'sepia' | 'dark' =
      rt === 'sepia' || rt === 'dark' ? rt : 'light';

    const cols = await getCollections();
    await cols.userSettings.updateOne(
      { userId: req.authUserId! },
      {
        $set: {
          notifEmail,
          notifSms,
          darkMode,
          fontSize,
          readerTheme,
          updatedAt: new Date(),
        },
        $setOnInsert: { userId: req.authUserId! },
      },
      { upsert: true }
    );

    res.json({
      success: true,
      settings: { notifEmail, notifSms, darkMode, fontSize, readerTheme },
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Unable to save settings.';
    res.status(500).json({ success: false, message: msg });
  }
});

userFeaturesRouter.post('/settings/reset-all', requireAuth, async (req: AuthedRequest, res) => {
  try {
    const userId = req.authUserId!;
    const cols = await getCollections();
    const now = new Date();

    // Restore copies for any active borrowings before clearing
    const activeBorrowings = await cols.borrowings
      .find({ userId, status: { $in: ['issued', 'overdue'] } })
      .toArray();
    for (const b of activeBorrowings) {
      await cols.catalogItems.updateOne(
        { itemCode: b.itemCode },
        { $inc: { availableCopies: 1 }, $set: { updatedAt: now } }
      );
    }

    await Promise.all([
      cols.borrowings.deleteMany({ userId }),
      cols.favorites.deleteMany({ userId }),
      cols.wishlist.deleteMany({ userId }),
      cols.readingProgress.deleteMany({ userId }),
      cols.readingHistory.deleteMany({ userId }),
      cols.readingStreaks.deleteMany({ userId }),
      cols.notifications.deleteMany({ userId }),
      cols.userSettings.deleteMany({ userId }),
    ]);

    const db = await getDb();
    await ensureUserSupportDocs(db, userId);

    res.json({ success: true, message: 'All personal library data has been reset.' });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Unable to reset user data.';
    res.status(500).json({ success: false, message: msg });
  }
});
