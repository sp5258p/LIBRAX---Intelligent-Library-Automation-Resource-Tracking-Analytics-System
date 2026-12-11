import { Router } from 'express';
import { getCollections, type BorrowingDoc } from '../db/mongo.ts';
import { requireAuth, type AuthedRequest } from '../middleware/auth.ts';
import { serializeCatalogItem } from './catalog.ts';
import { addDaysDate, asIntInRange, asTrimmedString, toDateOnlyIso } from '../utils/security.ts';

export const libraryRouter = Router();

const FINE_PER_DAY = 5;

function computeFineForBorrowing(b: BorrowingDoc, now: Date): { overdueDays: number; fineAmount: number; isOverdue: boolean } {
  if (b.status === 'returned') {
    return {
      overdueDays: Math.round((b.fineAmount || 0) / FINE_PER_DAY),
      fineAmount: b.fineAmount || 0,
      isOverdue: false,
    };
  }
  const todayMidnight = new Date(now);
  todayMidnight.setHours(0, 0, 0, 0);
  const dueMidnight = new Date(b.dueDate);
  dueMidnight.setHours(0, 0, 0, 0);
  const diffDays = Math.ceil((todayMidnight.getTime() - dueMidnight.getTime()) / (1000 * 60 * 60 * 24));
  const overdueDays = Math.max(0, diffDays);
  return {
    overdueDays,
    fineAmount: overdueDays * FINE_PER_DAY,
    isOverdue: overdueDays > 0,
  };
}

async function upsertFineRecord(
  b: BorrowingDoc,
  title: string,
  overdueDays: number,
  fineAmount: number,
  now: Date
): Promise<void> {
  if (!b._id || (fineAmount <= 0 && b.status !== 'overdue')) return;
  const cols = await getCollections();
  await cols.fines.updateOne(
    { borrowingId: b._id },
    {
      $set: {
        title,
        returnDate: b.returnDate ?? null,
        overdueDays,
        amount: fineAmount,
        status: b.finePaid ? 'paid' : 'pending',
        paidAt: b.finePaidAt ?? null,
        updatedAt: now,
      },
      $setOnInsert: {
        borrowingId: b._id,
        userId: b.userId,
        itemId: b.itemId,
        itemCode: b.itemCode,
        issueDate: b.issueDate,
        dueDate: b.dueDate,
        createdAt: now,
      },
    },
    { upsert: true }
  );
}

async function syncOverdueBorrowings(userId: NonNullable<AuthedRequest['authUserId']>): Promise<void> {
  const cols = await getCollections();
  const now = new Date();

  const candidates = await cols.borrowings
    .find({
      userId,
      $or: [{ status: { $in: ['issued', 'overdue'] } }, { fineAmount: { $gt: 0 } }],
    })
    .toArray();

  if (candidates.length === 0) return;

  const codes = [...new Set(candidates.map((b) => b.itemCode))];
  const items = await cols.catalogItems.find({ itemCode: { $in: codes } }).toArray();
  const titleMap = new Map(items.map((i) => [i.itemCode, i.title]));

  for (const b of candidates) {
    const { overdueDays, fineAmount, isOverdue } = computeFineForBorrowing(b, now);
    if (b.status !== 'returned') {
      const nextStatus = isOverdue ? 'overdue' : 'issued';
      if (b.status !== nextStatus || b.fineAmount !== fineAmount) {
        await cols.borrowings.updateOne(
          { _id: b._id },
          { $set: { status: nextStatus, fineAmount, updatedAt: now } }
        );
        b.status = nextStatus;
        b.fineAmount = fineAmount;
      }
    }
    if (fineAmount > 0 || b.status === 'overdue') {
      await upsertFineRecord(b, titleMap.get(b.itemCode) || b.itemCode, overdueDays, fineAmount, now);
    }
  }
}

libraryRouter.get('/dashboard/stats', requireAuth, async (req: AuthedRequest, res) => {
  try {
    const userId = req.authUserId!;
    await syncOverdueBorrowings(userId);
    const cols = await getCollections();

    const [books, myBorrowed, totalIssued, overdueCount, memberCount] = await Promise.all([
      cols.catalogItems.find({ itemType: 'book', status: 'active' }).toArray(),
      cols.borrowings.countDocuments({ userId, status: { $in: ['issued', 'overdue'] } }),
      cols.borrowings.countDocuments({ status: { $in: ['issued', 'overdue'] } }),
      cols.borrowings.countDocuments({ status: 'overdue' }),
      cols.users.countDocuments({ role: 'student' }),
    ]);

    const totalBooks = books.length;
    const availableBooks = books.filter((b) => b.availableCopies > 0).length;
    const avgRating =
      totalBooks > 0 ? Number((books.reduce((s, b) => s + (b.rating || 0), 0) / totalBooks).toFixed(1)) : 0;

    res.json({
      success: true,
      stats: {
        total_books: totalBooks,
        available_books: availableBooks,
        avg_rating: avgRating,
        my_borrowed: myBorrowed,
        issued_books: totalIssued,
        overdue_books: overdueCount,
        members: memberCount,
      },
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Unable to fetch dashboard stats.';
    res.status(503).json({ success: false, message: msg });
  }
});

libraryRouter.get('/bootstrap', requireAuth, async (req: AuthedRequest, res) => {
  try {
    const userId = req.authUserId!;
    await syncOverdueBorrowings(userId);
    const cols = await getCollections();
    const now = new Date();

    const [
      catalogDocs,
      borrowingDocs,
      favoriteDocs,
      wishlistDocs,
      progressDocs,
      historyDocs,
      streakDoc,
      notificationDocs,
      settingsDoc,
    ] = await Promise.all([
      cols.catalogItems.find({ status: 'active' }).sort({ rating: -1, title: 1 }).toArray(),
      cols.borrowings.find({ userId }).sort({ createdAt: -1 }).toArray(),
      cols.favorites.find({ userId }).toArray(),
      cols.wishlist.find({ userId }).toArray(),
      cols.readingProgress.find({ userId }).toArray(),
      cols.readingHistory.find({ userId }).sort({ date: -1, readAt: -1 }).limit(100).toArray(),
      cols.readingStreaks.findOne({ userId }),
      cols.notifications.find({ userId }).sort({ createdAt: -1 }).limit(30).toArray(),
      cols.userSettings.findOne({ userId }),
    ]);

    const borrowed: Record<
      string,
      {
        borrowId: string;
        date: string;
        dueDate: string;
        returned: boolean;
        status: string;
        fineAmount: number;
        finePaid: boolean;
      }
    > = {};

    const fines: Array<{
      borrowId: string;
      itemCode: string;
      title: string;
      author: string;
      category: string;
      coverClass: string;
      issueDate: string;
      dueDate: string;
      returnDate: string | null;
      status: string;
      overdueDays: number;
      fineAmount: number;
      finePaid: boolean;
      finePaidAt: string | null;
    }> = [];

    const catalogByCode = new Map(catalogDocs.map((c) => [c.itemCode, c]));

    for (const b of borrowingDocs) {
      const { overdueDays, fineAmount } = computeFineForBorrowing(b, now);
      if (b.status !== 'returned' || !borrowed[b.itemCode]) {
        borrowed[b.itemCode] = {
          borrowId: b._id ? b._id.toHexString() : '',
          date: toDateOnlyIso(b.issueDate),
          dueDate: toDateOnlyIso(b.dueDate),
          returned: b.status === 'returned',
          status: b.status,
          fineAmount,
          finePaid: Boolean(b.finePaid),
        };
      }
      if (fineAmount > 0 || b.status === 'overdue') {
        const item = catalogByCode.get(b.itemCode);
        fines.push({
          borrowId: b._id ? b._id.toHexString() : '',
          itemCode: b.itemCode,
          title: item?.title || b.itemCode,
          author: item?.author || item?.publisher || '',
          category: item?.category || 'General',
          coverClass: item?.coverClass || 'c1',
          issueDate: toDateOnlyIso(b.issueDate),
          dueDate: toDateOnlyIso(b.dueDate),
          returnDate: b.returnDate ? toDateOnlyIso(b.returnDate) : null,
          status: b.status,
          overdueDays,
          fineAmount,
          finePaid: Boolean(b.finePaid),
          finePaidAt: b.finePaidAt ? b.finePaidAt.toISOString() : null,
        });
      }
    }

    const favorites: Record<string, boolean> = {};
    for (const f of favoriteDocs) favorites[f.itemCode] = true;

    const wishlist: Record<string, boolean> = {};
    for (const w of wishlistDocs) wishlist[w.itemCode] = true;

    const readingProgress: Record<
      string,
      { chapter: number; minutes: number; bookmark?: number; completed?: boolean }
    > = {};
    for (const p of progressDocs) {
      readingProgress[p.itemCode] = {
        chapter: p.chapter,
        minutes: p.minutes,
        bookmark: p.bookmarkChapter ?? undefined,
        completed: p.completed,
      };
    }

    res.json({
      success: true,
      user: req.authUser,
      catalog: catalogDocs.map(serializeCatalogItem),
      borrowed,
      fines,
      favorites,
      wishlist,
      readingProgress,
      readingHistory: historyDocs.map((h) => ({
        id: h.itemCode,
        title: h.title,
        type: h.type,
        date: h.date,
        minutes: h.minutes,
      })),
      notifications: notificationDocs.map((n) => ({
        id: n._id ? n._id.toHexString() : '',
        text: n.text,
        icon: n.icon,
        type: n.type,
        unread: n.unread,
        time: n.timeLabel,
      })),
      streak: streakDoc
        ? {
            current: streakDoc.current,
            longest: streakDoc.longest,
            readingDays: streakDoc.readingDays || {},
            lastDate: streakDoc.lastDate,
            totalMinutes: streakDoc.totalMinutes,
            dailyGoal: streakDoc.dailyGoal,
            todayMinutes: streakDoc.todayMinutes,
            todayDone: streakDoc.todayDone,
            xp: streakDoc.xp,
            unlockedAch: streakDoc.unlockedAch || {},
          }
        : {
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
          },
      settings: settingsDoc
        ? {
            notifEmail: settingsDoc.notifEmail,
            notifSms: settingsDoc.notifSms,
            darkMode: settingsDoc.darkMode,
            fontSize: settingsDoc.fontSize,
            readerTheme: settingsDoc.readerTheme,
            rememberLogin: true,
          }
        : {
            notifEmail: true,
            notifSms: false,
            darkMode: false,
            fontSize: 16,
            readerTheme: 'light',
            rememberLogin: true,
          },
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Unable to load workspace.';
    res.status(503).json({ success: false, message: msg });
  }
});

libraryRouter.get('/library/my-borrowings', requireAuth, async (req: AuthedRequest, res) => {
  try {
    const userId = req.authUserId!;
    await syncOverdueBorrowings(userId);
    const cols = await getCollections();
    const list = await cols.borrowings.find({ userId }).sort({ createdAt: -1 }).toArray();
    const codes = [...new Set(list.map((b) => b.itemCode))];
    const items = await cols.catalogItems.find({ itemCode: { $in: codes } }).toArray();
    const itemMap = new Map(items.map((i) => [i.itemCode, i]));

    res.json({
      success: true,
      borrowings: list.map((b) => {
        const item = itemMap.get(b.itemCode);
        return {
          id: b._id ? b._id.toHexString() : '',
          itemCode: b.itemCode,
          title: item?.title || b.itemCode,
          author: item?.author || item?.publisher || '',
          category: item?.category || '',
          issueDate: toDateOnlyIso(b.issueDate),
          dueDate: toDateOnlyIso(b.dueDate),
          returnDate: b.returnDate ? toDateOnlyIso(b.returnDate) : null,
          status: b.status,
          fineAmount: b.fineAmount,
          finePaid: b.finePaid,
        };
      }),
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Unable to fetch borrowings.';
    res.status(503).json({ success: false, message: msg });
  }
});

libraryRouter.post('/library/issue', requireAuth, async (req: AuthedRequest, res) => {
  try {
    const userId = req.authUserId!;
    const itemCode = asTrimmedString(req.body?.book_id ?? req.body?.itemCode, 40);
    const days = asIntInRange(req.body?.days ?? 14, 1, 60) ?? 14;
    if (!itemCode) {
      res.status(422).json({ success: false, message: 'Book identifier is required.' });
      return;
    }

    const cols = await getCollections();
    const existingActive = await cols.borrowings.findOne({
      userId,
      itemCode,
      status: { $in: ['issued', 'overdue'] },
    });
    if (existingActive) {
      res.status(409).json({ success: false, message: 'You have already borrowed this title.' });
      return;
    }

    const updatedItem = await cols.catalogItems.findOneAndUpdate(
      { itemCode, status: 'active', availableCopies: { $gte: 1 } },
      { $inc: { availableCopies: -1 }, $set: { updatedAt: new Date() } },
      { returnDocument: 'after' }
    );

    if (!updatedItem || !updatedItem._id) {
      res.status(422).json({ success: false, message: 'No available copies left for this title.' });
      return;
    }

    const now = new Date();
    const dueDate = addDaysDate(days);
    const borrowDoc: BorrowingDoc = {
      userId,
      itemId: updatedItem._id,
      itemCode,
      issueDate: now,
      dueDate,
      returnDate: null,
      status: 'issued',
      fineAmount: 0,
      finePaid: false,
      finePaidAt: null,
      createdAt: now,
      updatedAt: now,
    };

    const inserted = await cols.borrowings.insertOne(borrowDoc);

    await cols.notifications.insertOne({
      userId,
      title: 'Book Borrowed',
      text: `🎉 Borrowed: "${updatedItem.title}" — enjoy reading!`,
      icon: 'fa-book-open',
      type: 'success',
      unread: true,
      timeLabel: 'Just now',
      createdAt: now,
    });

    res.status(201).json({
      success: true,
      message: `"${updatedItem.title}" borrowed! Due in ${days} days.`,
      borrowing: {
        borrowId: inserted.insertedId.toHexString(),
        itemCode,
        date: toDateOnlyIso(now),
        dueDate: toDateOnlyIso(dueDate),
        returned: false,
        status: 'issued',
        fineAmount: 0,
        finePaid: false,
      },
      availableCopies: updatedItem.availableCopies,
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Unable to borrow item.';
    res.status(500).json({ success: false, message: msg });
  }
});

libraryRouter.post('/library/return', requireAuth, async (req: AuthedRequest, res) => {
  try {
    const userId = req.authUserId!;
    const itemCode = asTrimmedString(req.body?.book_id ?? req.body?.itemCode, 40);
    if (!itemCode) {
      res.status(422).json({ success: false, message: 'Book identifier is required.' });
      return;
    }

    const cols = await getCollections();
    const active = await cols.borrowings.findOne({
      userId,
      itemCode,
      status: { $in: ['issued', 'overdue'] },
    });

    if (!active || !active._id) {
      res.status(404).json({ success: false, message: 'Active borrowing record not found.' });
      return;
    }

    const now = new Date();
    const { overdueDays, fineAmount } = computeFineForBorrowing(active, now);

    await cols.borrowings.updateOne(
      { _id: active._id },
      {
        $set: {
          status: 'returned',
          returnDate: now,
          fineAmount,
          updatedAt: now,
        },
      }
    );

    const updatedItem = await cols.catalogItems.findOneAndUpdate(
      { itemCode },
      { $inc: { availableCopies: 1 }, $set: { updatedAt: now } },
      { returnDocument: 'after' }
    );

    const title = updatedItem?.title || itemCode;
    if (fineAmount > 0 || active.status === 'overdue') {
      active.returnDate = now;
      active.fineAmount = fineAmount;
      await upsertFineRecord(active, title, overdueDays, fineAmount, now);
    }

    await cols.notifications.insertOne({
      userId,
      title: 'Book Returned',
      text: `You returned "${title}"${fineAmount > 0 ? ` (Fine: ₹${fineAmount})` : ''}`,
      icon: 'fa-undo',
      type: fineAmount > 0 ? 'warning' : '',
      unread: false,
      timeLabel: 'Just now',
      createdAt: now,
    });

    res.json({
      success: true,
      message: `"${title}" returned successfully.`,
      fine: fineAmount,
      availableCopies: updatedItem?.availableCopies ?? 1,
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Unable to return book.';
    res.status(500).json({ success: false, message: msg });
  }
});

libraryRouter.get('/fines/list', requireAuth, async (req: AuthedRequest, res) => {
  try {
    const userId = req.authUserId!;
    await syncOverdueBorrowings(userId);
    const cols = await getCollections();
    const now = new Date();

    const list = await cols.borrowings.find({ userId }).sort({ createdAt: -1 }).toArray();
    const codes = [...new Set(list.map((b) => b.itemCode))];
    const items = await cols.catalogItems.find({ itemCode: { $in: codes } }).toArray();
    const itemMap = new Map(items.map((i) => [i.itemCode, i]));

    const fines = list
      .map((b) => {
        const { overdueDays, fineAmount } = computeFineForBorrowing(b, now);
        if (fineAmount <= 0 && b.status !== 'overdue') return null;
        const item = itemMap.get(b.itemCode);
        return {
          borrowId: b._id ? b._id.toHexString() : '',
          itemCode: b.itemCode,
          title: item?.title || b.itemCode,
          author: item?.author || item?.publisher || '',
          category: item?.category || 'General',
          coverClass: item?.coverClass || 'c1',
          issueDate: toDateOnlyIso(b.issueDate),
          dueDate: toDateOnlyIso(b.dueDate),
          returnDate: b.returnDate ? toDateOnlyIso(b.returnDate) : null,
          status: b.status,
          overdueDays,
          fineAmount,
          finePaid: Boolean(b.finePaid),
          finePaidAt: b.finePaidAt ? b.finePaidAt.toISOString() : null,
        };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);

    const totalFine = fines.reduce((s, f) => s + f.fineAmount, 0);
    const paidFine = fines.filter((f) => f.finePaid).reduce((s, f) => s + f.fineAmount, 0);
    const pendingFine = totalFine - paidFine;

    res.json({
      success: true,
      summary: { totalFine, pendingFine, paidFine, count: fines.length },
      fines,
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Unable to load fines.';
    res.status(503).json({ success: false, message: msg });
  }
});

libraryRouter.post('/fines/pay', requireAuth, async (req: AuthedRequest, res) => {
  try {
    const userId = req.authUserId!;
    const borrowId = asTrimmedString(req.body?.borrowId, 60);
    if (!borrowId || !/^[a-fA-F0-9]{24}$/.test(borrowId)) {
      res.status(422).json({ success: false, message: 'Valid borrowing id is required.' });
      return;
    }

    const cols = await getCollections();
    const { ObjectId } = await import('mongodb');
    const oid = new ObjectId(borrowId);
    const now = new Date();

    const record = await cols.borrowings.findOne({ _id: oid, userId });
    if (!record) {
      res.status(404).json({ success: false, message: 'Fine record not found.' });
      return;
    }

    const { overdueDays, fineAmount } = computeFineForBorrowing(record, now);
    await cols.borrowings.updateOne(
      { _id: oid, userId },
      { $set: { fineAmount, finePaid: true, finePaidAt: now, updatedAt: now } }
    );

    const itemDoc = await cols.catalogItems.findOne({ itemCode: record.itemCode });
    record.fineAmount = fineAmount;
    record.finePaid = true;
    record.finePaidAt = now;
    await upsertFineRecord(record, itemDoc?.title || record.itemCode, overdueDays, fineAmount, now);

    await cols.notifications.insertOne({
      userId,
      title: 'Fine Paid',
      text: `✅ Fine payment of ₹${fineAmount} received.`,
      icon: 'fa-check-circle',
      type: 'success',
      unread: true,
      timeLabel: 'Just now',
      createdAt: now,
    });

    res.json({ success: true, message: `Paid ₹${fineAmount} successfully.` });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Unable to pay fine.';
    res.status(500).json({ success: false, message: msg });
  }
});
