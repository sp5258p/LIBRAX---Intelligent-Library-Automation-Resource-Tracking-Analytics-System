import tls from 'node:tls';
import { MongoClient, ObjectId, ServerApiVersion, type Collection, type Db, type MongoClientOptions } from 'mongodb';
import { SEED_CATALOG } from './seedData.ts';
import { hashPassword } from '../utils/security.ts';

export interface UserDoc {
  _id?: ObjectId;
  name: string;
  email: string;
  phone: string | null;
  passwordHash: string;
  role: 'admin' | 'librarian' | 'student';
  status: 'active' | 'inactive';
  verified: boolean;
  memberId: string;
  avatar: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface OtpTokenDoc {
  _id?: ObjectId;
  email: string;
  purpose: 'register' | 'forgot_password';
  codeHash: string;
  demoCode: string;
  verified: boolean;
  expiresAt: Date;
  createdAt: Date;
}

export interface SessionDoc {
  _id?: ObjectId;
  tokenHash: string;
  userId: ObjectId;
  rememberMe: boolean;
  expiresAt: Date;
  createdAt: Date;
}

export interface CatalogItemDoc {
  _id?: ObjectId;
  itemCode: string;
  itemType: 'book' | 'newspaper' | 'magazine';
  title: string;
  author?: string;
  publisher?: string;
  category: string;
  description: string;
  rating: number;
  chapters: number;
  pages: number;
  year?: number | null;
  language: string;
  issue?: number | null;
  dateLabel?: string | null;
  headlines?: string[];
  totalCopies: number;
  availableCopies: number;
  coverClass: string;
  coverIcon: string;
  coverUrl?: string | null;
  status: 'active' | 'inactive';
  createdAt: Date;
  updatedAt: Date;
}

export interface BorrowingDoc {
  _id?: ObjectId;
  userId: ObjectId;
  itemId: ObjectId;
  itemCode: string;
  issueDate: Date;
  dueDate: Date;
  returnDate: Date | null;
  status: 'issued' | 'returned' | 'overdue';
  fineAmount: number;
  finePaid: boolean;
  finePaidAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface FineDoc {
  _id?: ObjectId;
  borrowingId: ObjectId;
  userId: ObjectId;
  itemId: ObjectId;
  itemCode: string;
  title: string;
  issueDate: Date;
  dueDate: Date;
  returnDate: Date | null;
  overdueDays: number;
  amount: number;
  status: 'pending' | 'paid';
  paidAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface FavoriteDoc {
  _id?: ObjectId;
  userId: ObjectId;
  itemId: ObjectId;
  itemCode: string;
  createdAt: Date;
}

export interface WishlistDoc {
  _id?: ObjectId;
  userId: ObjectId;
  itemId: ObjectId;
  itemCode: string;
  createdAt: Date;
}

export interface ReadingProgressDoc {
  _id?: ObjectId;
  userId: ObjectId;
  itemCode: string;
  chapter: number;
  minutes: number;
  bookmarkChapter: number | null;
  completed: boolean;
  updatedAt: Date;
}

export interface ReadingHistoryDoc {
  _id?: ObjectId;
  userId: ObjectId;
  itemCode: string;
  title: string;
  type: string;
  date: string;
  minutes: number;
  readAt: Date;
}

export interface ReadingStreakDoc {
  _id?: ObjectId;
  userId: ObjectId;
  current: number;
  longest: number;
  readingDays: Record<string, number>;
  lastDate: string | null;
  totalMinutes: number;
  dailyGoal: number;
  todayMinutes: number;
  todayDone: boolean;
  xp: number;
  unlockedAch: Record<string, boolean>;
  updatedAt: Date;
}

export interface NotificationDoc {
  _id?: ObjectId;
  userId: ObjectId;
  title: string;
  text: string;
  icon: string;
  type: string;
  unread: boolean;
  timeLabel: string;
  createdAt: Date;
}

export interface UserSettingsDoc {
  _id?: ObjectId;
  userId: ObjectId;
  notifEmail: boolean;
  notifSms: boolean;
  darkMode: boolean;
  fontSize: number;
  readerTheme: 'light' | 'sepia' | 'dark';
  updatedAt: Date;
}

export interface Collections {
  users: Collection<UserDoc>;
  otpTokens: Collection<OtpTokenDoc>;
  sessions: Collection<SessionDoc>;
  catalogItems: Collection<CatalogItemDoc>;
  borrowings: Collection<BorrowingDoc>;
  fines: Collection<FineDoc>;
  favorites: Collection<FavoriteDoc>;
  wishlist: Collection<WishlistDoc>;
  readingProgress: Collection<ReadingProgressDoc>;
  readingHistory: Collection<ReadingHistoryDoc>;
  readingStreaks: Collection<ReadingStreakDoc>;
  notifications: Collection<NotificationDoc>;
  userSettings: Collection<UserSettingsDoc>;
}

let client: MongoClient | null = null;
let database: Db | null = null;
let initPromise: Promise<Db> | null = null;
let lastConnectionError: string | null = null;

function getNormalizedMongoUri(): string {
  return (process.env.MONGODB_URI || '').trim().replace(/^['"]|['"]$/g, '');
}

function getSafeDbName(): string {
  const raw = (process.env.MONGODB_DB_NAME || '').trim().replace(/^['"]|['"]$/g, '');
  if (!raw || raw.includes('mongodb.net') || raw.includes('://')) {
    return 'librax';
  }
  const cleaned = raw
    .replace(/\.db$/i, '')
    .replace(/[/\\."$*<>:|?\s]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 63);
  return cleaned || 'librax';
}

function formatConnectionError(err: unknown): string {
  const raw = err instanceof Error ? err.message : String(err || 'Failed to connect to MongoDB Atlas');
  if (
    raw.includes('SSL alert number 80') ||
    raw.includes('tlsv1 alert internal error') ||
    raw.includes('ERR_SSL_TLSV1_ALERT_INTERNAL_ERROR')
  ) {
    return (
      'MongoDB Atlas rejected the TLS handshake (SSL alert 80). ' +
      'Please verify in MongoDB Atlas: (1) Network Access allows 0.0.0.0/0 (cloud server IPs), ' +
      '(2) your cluster is active and not paused, and (3) MONGODB_URI uses a valid mongodb+srv:// connection string.'
    );
  }
  return raw;
}

export function getMongoConnectionState(): { configured: boolean; connected: boolean; error: string | null } {
  return {
    configured: Boolean(getNormalizedMongoUri()),
    connected: Boolean(database),
    error: lastConnectionError,
  };
}

const VALIDATORS: Record<string, Record<string, unknown>> = {
  users: {
    $jsonSchema: {
      bsonType: 'object',
      required: ['name', 'email', 'passwordHash', 'role', 'status', 'verified', 'memberId', 'createdAt'],
      properties: {
        name: { bsonType: 'string', minLength: 2, maxLength: 120 },
        email: { bsonType: 'string', minLength: 5, maxLength: 190 },
        phone: { bsonType: ['string', 'null'] },
        passwordHash: { bsonType: 'string', minLength: 10 },
        role: { enum: ['admin', 'librarian', 'student'] },
        status: { enum: ['active', 'inactive'] },
        verified: { bsonType: 'bool' },
        memberId: { bsonType: 'string', minLength: 3 },
        avatar: { bsonType: ['string', 'null'] },
      },
    },
  },
  otp_tokens: {
    $jsonSchema: {
      bsonType: 'object',
      required: ['email', 'purpose', 'codeHash', 'expiresAt', 'createdAt'],
      properties: {
        email: { bsonType: 'string' },
        purpose: { enum: ['register', 'forgot_password'] },
        codeHash: { bsonType: 'string' },
        verified: { bsonType: 'bool' },
      },
    },
  },
  sessions: {
    $jsonSchema: {
      bsonType: 'object',
      required: ['tokenHash', 'userId', 'expiresAt', 'createdAt'],
      properties: {
        tokenHash: { bsonType: 'string' },
        userId: { bsonType: 'objectId' },
        rememberMe: { bsonType: 'bool' },
      },
    },
  },
  catalog_items: {
    $jsonSchema: {
      bsonType: 'object',
      required: ['itemCode', 'itemType', 'title', 'category', 'totalCopies', 'availableCopies', 'status'],
      properties: {
        itemCode: { bsonType: 'string', minLength: 1 },
        itemType: { enum: ['book', 'newspaper', 'magazine'] },
        title: { bsonType: 'string', minLength: 1, maxLength: 255 },
        category: { bsonType: 'string', minLength: 1, maxLength: 100 },
        rating: { bsonType: ['double', 'int', 'decimal'], minimum: 0, maximum: 5 },
        totalCopies: { bsonType: 'int', minimum: 1 },
        availableCopies: { bsonType: 'int', minimum: 0 },
        status: { enum: ['active', 'inactive'] },
      },
    },
  },
  borrowings: {
    $jsonSchema: {
      bsonType: 'object',
      required: ['userId', 'itemId', 'itemCode', 'issueDate', 'dueDate', 'status', 'fineAmount'],
      properties: {
        userId: { bsonType: 'objectId' },
        itemId: { bsonType: 'objectId' },
        itemCode: { bsonType: 'string' },
        status: { enum: ['issued', 'returned', 'overdue'] },
        fineAmount: { bsonType: ['double', 'int', 'decimal'], minimum: 0 },
        finePaid: { bsonType: 'bool' },
      },
    },
  },
  fines: {
    $jsonSchema: {
      bsonType: 'object',
      required: ['borrowingId', 'userId', 'itemId', 'itemCode', 'overdueDays', 'amount', 'status', 'createdAt'],
      properties: {
        borrowingId: { bsonType: 'objectId' },
        userId: { bsonType: 'objectId' },
        itemId: { bsonType: 'objectId' },
        itemCode: { bsonType: 'string' },
        title: { bsonType: 'string' },
        overdueDays: { bsonType: 'int', minimum: 0 },
        amount: { bsonType: ['double', 'int', 'decimal'], minimum: 0 },
        status: { enum: ['pending', 'paid'] },
      },
    },
  },
  favorites: {
    $jsonSchema: {
      bsonType: 'object',
      required: ['userId', 'itemId', 'itemCode', 'createdAt'],
      properties: {
        userId: { bsonType: 'objectId' },
        itemId: { bsonType: 'objectId' },
        itemCode: { bsonType: 'string' },
      },
    },
  },
  wishlist: {
    $jsonSchema: {
      bsonType: 'object',
      required: ['userId', 'itemId', 'itemCode', 'createdAt'],
      properties: {
        userId: { bsonType: 'objectId' },
        itemId: { bsonType: 'objectId' },
        itemCode: { bsonType: 'string' },
      },
    },
  },
  reading_progress: {
    $jsonSchema: {
      bsonType: 'object',
      required: ['userId', 'itemCode', 'chapter', 'minutes'],
      properties: {
        userId: { bsonType: 'objectId' },
        itemCode: { bsonType: 'string' },
        chapter: { bsonType: 'int', minimum: 0 },
        minutes: { bsonType: 'int', minimum: 0 },
      },
    },
  },
  reading_history: {
    $jsonSchema: {
      bsonType: 'object',
      required: ['userId', 'itemCode', 'title', 'date', 'minutes', 'readAt'],
      properties: {
        userId: { bsonType: 'objectId' },
        itemCode: { bsonType: 'string' },
        title: { bsonType: 'string' },
        date: { bsonType: 'string' },
        minutes: { bsonType: 'int', minimum: 0 },
      },
    },
  },
  reading_streaks: {
    $jsonSchema: {
      bsonType: 'object',
      required: ['userId', 'current', 'longest', 'dailyGoal', 'xp'],
      properties: {
        userId: { bsonType: 'objectId' },
        current: { bsonType: 'int', minimum: 0 },
        longest: { bsonType: 'int', minimum: 0 },
        dailyGoal: { bsonType: 'int', minimum: 1 },
        xp: { bsonType: 'int', minimum: 0 },
      },
    },
  },
  notifications: {
    $jsonSchema: {
      bsonType: 'object',
      required: ['userId', 'text', 'unread', 'createdAt'],
      properties: {
        userId: { bsonType: 'objectId' },
        text: { bsonType: 'string' },
        unread: { bsonType: 'bool' },
      },
    },
  },
  user_settings: {
    $jsonSchema: {
      bsonType: 'object',
      required: ['userId', 'darkMode', 'fontSize', 'readerTheme'],
      properties: {
        userId: { bsonType: 'objectId' },
        darkMode: { bsonType: 'bool' },
        fontSize: { bsonType: 'int', minimum: 10, maximum: 32 },
        readerTheme: { enum: ['light', 'sepia', 'dark'] },
      },
    },
  },
};

async function ensureSchemaAndIndexes(db: Db): Promise<void> {
  const existing = await db.listCollections({}, { nameOnly: true }).toArray();
  const existingNames = new Set(existing.map((c) => c.name));

  for (const [name, validator] of Object.entries(VALIDATORS)) {
    if (!existingNames.has(name)) {
      await db.createCollection(name, {
        validator,
        validationLevel: 'moderate',
        validationAction: 'error',
      });
    } else {
      try {
        await db.command({
          collMod: name,
          validator,
          validationLevel: 'moderate',
          validationAction: 'error',
        });
      } catch {
        // Ignore collMod permission constraints on restricted tiers if collection already exists
      }
    }
  }

  await Promise.all([
    db.collection('users').createIndexes([
      { key: { email: 1 }, unique: true, name: 'uq_users_email' },
      { key: { memberId: 1 }, unique: true, name: 'uq_users_memberId' },
      { key: { role: 1 }, name: 'idx_users_role' },
    ]),
    db.collection('otp_tokens').createIndexes([
      { key: { email: 1, purpose: 1 }, name: 'idx_otp_email_purpose' },
      { key: { expiresAt: 1 }, expireAfterSeconds: 0, name: 'ttl_otp_expiresAt' },
    ]),
    db.collection('sessions').createIndexes([
      { key: { tokenHash: 1 }, unique: true, name: 'uq_sessions_tokenHash' },
      { key: { userId: 1 }, name: 'idx_sessions_userId' },
      { key: { expiresAt: 1 }, expireAfterSeconds: 0, name: 'ttl_sessions_expiresAt' },
    ]),
    db.collection('catalog_items').createIndexes([
      { key: { itemCode: 1 }, unique: true, name: 'uq_catalog_itemCode' },
      { key: { itemType: 1, status: 1 }, name: 'idx_catalog_type_status' },
      { key: { category: 1 }, name: 'idx_catalog_category' },
      {
        key: { title: 'text', author: 'text', publisher: 'text', category: 'text' },
        name: 'txt_catalog_search',
      },
    ]),
    db.collection('borrowings').createIndexes([
      { key: { userId: 1, status: 1 }, name: 'idx_borrowings_user_status' },
      { key: { userId: 1, itemCode: 1 }, name: 'idx_borrowings_user_item' },
      { key: { dueDate: 1 }, name: 'idx_borrowings_dueDate' },
    ]),
    db.collection('fines').createIndexes([
      { key: { borrowingId: 1 }, unique: true, name: 'uq_fines_borrowingId' },
      { key: { userId: 1, status: 1 }, name: 'idx_fines_user_status' },
      { key: { userId: 1, createdAt: -1 }, name: 'idx_fines_user_created' },
    ]),
    db.collection('favorites').createIndexes([
      { key: { userId: 1, itemCode: 1 }, unique: true, name: 'uq_favorites_user_item' },
    ]),
    db.collection('wishlist').createIndexes([
      { key: { userId: 1, itemCode: 1 }, unique: true, name: 'uq_wishlist_user_item' },
    ]),
    db.collection('reading_progress').createIndexes([
      { key: { userId: 1, itemCode: 1 }, unique: true, name: 'uq_progress_user_item' },
    ]),
    db.collection('reading_history').createIndexes([
      { key: { userId: 1, date: -1 }, name: 'idx_history_user_date' },
      { key: { userId: 1, itemCode: 1, date: 1 }, name: 'idx_history_user_item_date' },
    ]),
    db.collection('reading_streaks').createIndexes([
      { key: { userId: 1 }, unique: true, name: 'uq_streaks_userId' },
    ]),
    db.collection('notifications').createIndexes([
      { key: { userId: 1, createdAt: -1 }, name: 'idx_notifications_user_created' },
    ]),
    db.collection('user_settings').createIndexes([
      { key: { userId: 1 }, unique: true, name: 'uq_settings_userId' },
    ]),
  ]);
}

export async function ensureUserSupportDocs(db: Db, userId: ObjectId): Promise<void> {
  const now = new Date();

  await db.collection<ReadingStreakDoc>('reading_streaks').updateOne(
    { userId },
    {
      $setOnInsert: {
        userId,
        current: 0,
        longest: 0,
        readingDays: {},
        lastDate: null,
        totalMinutes: 0,
        dailyGoal: 30,
        todayMinutes: 0,
        todayDone: false,
        xp: 0,
        unlockedAch: {},
        updatedAt: now,
      },
    },
    { upsert: true }
  );

  await db.collection<UserSettingsDoc>('user_settings').updateOne(
    { userId },
    {
      $setOnInsert: {
        userId,
        notifEmail: true,
        notifSms: false,
        darkMode: false,
        fontSize: 16,
        readerTheme: 'light',
        updatedAt: now,
      },
    },
    { upsert: true }
  );

  const notifCount = await db.collection<NotificationDoc>('notifications').countDocuments({ userId });
  if (notifCount === 0) {
    await db.collection<NotificationDoc>('notifications').insertMany([
      {
        userId,
        title: 'Welcome',
        text: 'Welcome to LibraX! Start your reading journey today.',
        icon: 'fa-star',
        type: '',
        unread: true,
        timeLabel: 'Just now',
        createdAt: now,
      },
      {
        userId,
        title: 'Daily Pick',
        text: 'Atomic Habits — your daily read is waiting for you.',
        icon: 'fa-book-open',
        type: '',
        unread: true,
        timeLabel: '1 hour ago',
        createdAt: new Date(now.getTime() - 3600_000),
      },
      {
        userId,
        title: 'Streak Reminder',
        text: '🔥 Keep the streak alive! You are at 0 days. Read today!',
        icon: 'fa-fire',
        type: 'warning',
        unread: true,
        timeLabel: 'Yesterday',
        createdAt: new Date(now.getTime() - 86400_000),
      },
    ]);
  }
}

async function seedDatabase(db: Db): Promise<void> {
  const now = new Date();

  // Seed catalog items idempotently
  const ops = SEED_CATALOG.map((item) => ({
    updateOne: {
      filter: { itemCode: item.itemCode },
      update: {
        $setOnInsert: {
          ...item,
          year: item.year ?? null,
          issue: item.issue ?? null,
          dateLabel: item.dateLabel ?? null,
          headlines: item.headlines ?? [],
          coverUrl: null,
          status: 'active' as const,
          createdAt: now,
          updatedAt: now,
        },
      },
      upsert: true,
    },
  }));

  if (ops.length > 0) {
    await db.collection<CatalogItemDoc>('catalog_items').bulkWrite(ops, { ordered: false });
  }

  // Seed Demo User (demo@libra.tech / demo123) idempotently
  const demoEmail = 'demo@libra.tech';
  const existingDemo = await db.collection<UserDoc>('users').findOne({ email: demoEmail });
  if (!existingDemo) {
    const res = await db.collection<UserDoc>('users').insertOne({
      name: 'Demo User',
      email: demoEmail,
      phone: '+1 000 000 0000',
      passwordHash: hashPassword('demo123'),
      role: 'student',
      status: 'active',
      verified: true,
      memberId: 'LMS-DEMO001',
      avatar: null,
      createdAt: now,
      updatedAt: now,
    });
    await ensureUserSupportDocs(db, res.insertedId);
  } else if (existingDemo._id) {
    await ensureUserSupportDocs(db, existingDemo._id);
  }

  // Optional Admin bootstrap if ADMIN_EMAIL + ADMIN_PASSWORD provided via env
  const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD;
  if (adminEmail && adminPassword && adminPassword.length >= 6) {
    const existingAdmin = await db.collection<UserDoc>('users').findOne({ email: adminEmail });
    if (!existingAdmin) {
      const res = await db.collection<UserDoc>('users').insertOne({
        name: 'Library Admin',
        email: adminEmail,
        phone: null,
        passwordHash: hashPassword(adminPassword),
        role: 'admin',
        status: 'active',
        verified: true,
        memberId: 'LMS-ADMIN01',
        avatar: null,
        createdAt: now,
        updatedAt: now,
      });
      await ensureUserSupportDocs(db, res.insertedId);
    }
  }

  // Backfill dedicated fines collection for any existing overdue or fined borrowings
  const finedBorrowings = await db
    .collection<BorrowingDoc>('borrowings')
    .find({ $or: [{ fineAmount: { $gt: 0 } }, { status: 'overdue' }] })
    .toArray();
  if (finedBorrowings.length > 0) {
    const codes = [...new Set(finedBorrowings.map((b) => b.itemCode))];
    const items = await db
      .collection<CatalogItemDoc>('catalog_items')
      .find({ itemCode: { $in: codes } })
      .toArray();
    const titleByCode = new Map(items.map((i) => [i.itemCode, i.title]));
    for (const b of finedBorrowings) {
      if (!b._id) continue;
      const overdueDays = Math.max(0, Math.round((b.fineAmount || 0) / 5));
      await db.collection<FineDoc>('fines').updateOne(
        { borrowingId: b._id },
        {
          $setOnInsert: {
            borrowingId: b._id,
            userId: b.userId,
            itemId: b.itemId,
            itemCode: b.itemCode,
            title: titleByCode.get(b.itemCode) || b.itemCode,
            issueDate: b.issueDate,
            dueDate: b.dueDate,
            returnDate: b.returnDate ?? null,
            overdueDays,
            amount: b.fineAmount || 0,
            status: b.finePaid ? 'paid' : 'pending',
            paidAt: b.finePaidAt ?? null,
            createdAt: b.createdAt || now,
            updatedAt: now,
          },
        },
        { upsert: true }
      );
    }
  }
}

async function connectClient(uri: string, dbName: string, useTls12Fallback: boolean): Promise<Db> {
  const options: MongoClientOptions = {
    maxPoolSize: 15,
    minPoolSize: 1,
    serverSelectionTimeoutMS: 8000,
    connectTimeoutMS: 10000,
    family: 4,
    autoSelectFamily: false,
    serverApi: {
      version: ServerApiVersion.v1,
      strict: false,
      deprecationErrors: false,
    },
  };

  if (useTls12Fallback) {
    options.secureContext = tls.createSecureContext({
      minVersion: 'TLSv1.2',
      maxVersion: 'TLSv1.2',
    });
  }

  const nextClient = new MongoClient(uri, options);
  try {
    await nextClient.connect();
    const db = nextClient.db(dbName);
    await db.command({ ping: 1 });
    client = nextClient;
    return db;
  } catch (err) {
    await nextClient.close().catch(() => {});
    throw err;
  }
}

export async function getDb(): Promise<Db> {
  if (database) return database;
  if (initPromise) return initPromise;

  const uri = getNormalizedMongoUri();
  if (!uri) {
    lastConnectionError = 'MONGODB_URI environment variable is not set.';
    throw new Error(lastConnectionError);
  }

  const dbName = getSafeDbName();

  initPromise = (async () => {
    try {
      let db: Db;
      try {
        db = await connectClient(uri, dbName, false);
      } catch (firstErr) {
        const msg = firstErr instanceof Error ? firstErr.message : String(firstErr);
        const isTlsHandshakeIssue =
          msg.includes('SSL alert number 80') ||
          msg.includes('tlsv1 alert internal error') ||
          msg.includes('SSL routines') ||
          msg.includes('ECONNRESET');
        if (!isTlsHandshakeIssue) {
          throw firstErr;
        }
        db = await connectClient(uri, dbName, true);
      }

      await ensureSchemaAndIndexes(db);
      await seedDatabase(db);
      database = db;
      lastConnectionError = null;
      return db;
    } catch (err) {
      lastConnectionError = formatConnectionError(err);
      initPromise = null;
      if (client) {
        await client.close().catch(() => {});
        client = null;
      }
      throw new Error(lastConnectionError);
    }
  })();

  return initPromise;
}

export async function getCollections(): Promise<Collections> {
  const db = await getDb();
  return {
    users: db.collection<UserDoc>('users'),
    otpTokens: db.collection<OtpTokenDoc>('otp_tokens'),
    sessions: db.collection<SessionDoc>('sessions'),
    catalogItems: db.collection<CatalogItemDoc>('catalog_items'),
    borrowings: db.collection<BorrowingDoc>('borrowings'),
    fines: db.collection<FineDoc>('fines'),
    favorites: db.collection<FavoriteDoc>('favorites'),
    wishlist: db.collection<WishlistDoc>('wishlist'),
    readingProgress: db.collection<ReadingProgressDoc>('reading_progress'),
    readingHistory: db.collection<ReadingHistoryDoc>('reading_history'),
    readingStreaks: db.collection<ReadingStreakDoc>('reading_streaks'),
    notifications: db.collection<NotificationDoc>('notifications'),
    userSettings: db.collection<UserSettingsDoc>('user_settings'),
  };
}
