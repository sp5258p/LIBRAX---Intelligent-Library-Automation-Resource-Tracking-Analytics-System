import { Router } from 'express';
import { getCollections, type CatalogItemDoc } from '../db/mongo.ts';
import { requireAdminOrLibrarian, requireAuth, type AuthedRequest } from '../middleware/auth.ts';
import { asIntInRange, asNumberInRange, asTrimmedString } from '../utils/security.ts';

export const catalogRouter = Router();

export function serializeCatalogItem(doc: CatalogItemDoc) {
  return {
    id: doc.itemCode,
    mongoId: doc._id ? doc._id.toHexString() : '',
    itemType: doc.itemType,
    title: doc.title,
    author: doc.author,
    publisher: doc.publisher,
    category: doc.category,
    description: doc.description,
    rating: doc.rating,
    chapters: doc.chapters,
    pages: doc.pages,
    year: doc.year ?? undefined,
    language: doc.language,
    issue: doc.issue ?? undefined,
    date: doc.dateLabel ?? undefined,
    headlines: doc.headlines && doc.headlines.length > 0 ? doc.headlines : undefined,
    totalCopies: doc.totalCopies,
    availableCopies: doc.availableCopies,
    coverClass: doc.coverClass,
    coverIcon: doc.coverIcon,
    coverUrl: doc.coverUrl ?? null,
  };
}

catalogRouter.get('/list', async (req, res) => {
  try {
    const q = asTrimmedString(req.query.q, 120) || '';
    const category = asTrimmedString(req.query.category, 80) || '';
    const itemType = asTrimmedString(req.query.type, 20) || '';
    const sort = asTrimmedString(req.query.sort, 20) || 'rating';

    const cols = await getCollections();
    const filter: Record<string, unknown> = { status: 'active' };
    if (itemType === 'book' || itemType === 'newspaper' || itemType === 'magazine') {
      filter.itemType = itemType;
    }
    if (category) {
      filter.category = category;
    }
    if (q) {
      const safeRegex = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$or = [
        { title: safeRegex },
        { author: safeRegex },
        { publisher: safeRegex },
        { category: safeRegex },
      ];
    }

    const sortSpec: Record<string, 1 | -1> =
      sort === 'title-az'
        ? { title: 1 }
        : sort === 'title-za'
          ? { title: -1 }
          : { rating: -1, title: 1 };

    const docs = await cols.catalogItems.find(filter).sort(sortSpec).toArray();
    res.json({ success: true, books: docs.map(serializeCatalogItem) });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Unable to fetch catalog.';
    res.status(503).json({ success: false, message: msg });
  }
});

catalogRouter.get('/get', async (req, res) => {
  try {
    const id = asTrimmedString(req.query.id, 60);
    if (!id) {
      res.status(422).json({ success: false, message: 'Book id is required.' });
      return;
    }
    const cols = await getCollections();
    const doc = await cols.catalogItems.findOne({ itemCode: id, status: 'active' });
    if (!doc) {
      res.status(404).json({ success: false, message: 'Item not found.' });
      return;
    }
    res.json({ success: true, book: serializeCatalogItem(doc) });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Unable to fetch item.';
    res.status(503).json({ success: false, message: msg });
  }
});

catalogRouter.post('/add', requireAuth, requireAdminOrLibrarian, async (req: AuthedRequest, res) => {
  try {
    const title = asTrimmedString(req.body?.title, 255);
    const author = asTrimmedString(req.body?.author, 180) || '';
    const publisher = asTrimmedString(req.body?.publisher, 180) || '';
    const category = asTrimmedString(req.body?.category, 100) || 'General';
    const description = asTrimmedString(req.body?.description, 2000) || '';
    const itemTypeRaw = asTrimmedString(req.body?.itemType, 20);
    const itemType: 'book' | 'newspaper' | 'magazine' =
      itemTypeRaw === 'newspaper' || itemTypeRaw === 'magazine' ? itemTypeRaw : 'book';
    const copies = asIntInRange(req.body?.copies ?? 5, 1, 1000) ?? 5;
    const pages = asIntInRange(req.body?.pages ?? 200, 1, 10000) ?? 200;
    const chapters = asIntInRange(req.body?.chapters ?? 5, 1, 100) ?? 5;
    const year = asIntInRange(req.body?.year ?? new Date().getFullYear(), 1000, 2100);
    const rating = asNumberInRange(req.body?.rating ?? 4.5, 0, 5) ?? 4.5;
    const language = asTrimmedString(req.body?.language, 50) || 'English';
    const coverClass = asTrimmedString(req.body?.coverClass, 20) || 'c1';
    const coverIcon = asTrimmedString(req.body?.coverIcon, 60) || 'fa-book';

    if (!title || (!author && !publisher)) {
      res.status(422).json({ success: false, message: 'Title and author/publisher are required.' });
      return;
    }

    const cols = await getCollections();
    const prefix = itemType === 'newspaper' ? 'n' : itemType === 'magazine' ? 'm' : 'b';
    const count = await cols.catalogItems.countDocuments({ itemType });
    let nextIdx = count + 1;
    let itemCode = `${prefix}${nextIdx}`;
    while (await cols.catalogItems.findOne({ itemCode })) {
      nextIdx += 1;
      itemCode = `${prefix}${nextIdx}`;
    }

    const now = new Date();
    const doc: CatalogItemDoc = {
      itemCode,
      itemType,
      title,
      author: author || undefined,
      publisher: publisher || undefined,
      category,
      description,
      rating,
      chapters,
      pages,
      year,
      language,
      totalCopies: copies,
      availableCopies: copies,
      coverClass,
      coverIcon,
      coverUrl: null,
      status: 'active',
      createdAt: now,
      updatedAt: now,
    };

    await cols.catalogItems.insertOne(doc);
    res.status(201).json({
      success: true,
      message: 'Catalog item added to MongoDB.',
      book: serializeCatalogItem(doc),
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Unable to add item.';
    res.status(500).json({ success: false, message: msg });
  }
});

catalogRouter.patch('/cover', requireAuth, async (req: AuthedRequest, res) => {
  try {
    const itemCode = asTrimmedString(req.body?.itemCode, 40);
    const coverUrl = asTrimmedString(req.body?.coverUrl, 300);
    if (!itemCode || !coverUrl) {
      res.status(422).json({ success: false, message: 'Invalid parameters.' });
      return;
    }
    if (!/^https:\/\/covers\.openlibrary\.org\/b\/id\/\d+-[SML]\.jpg$/.test(coverUrl)) {
      res.status(422).json({ success: false, message: 'Unsupported cover URL.' });
      return;
    }
    const cols = await getCollections();
    await cols.catalogItems.updateOne(
      { itemCode, coverUrl: null },
      { $set: { coverUrl, updatedAt: new Date() } }
    );
    res.json({ success: true });
  } catch {
    res.status(500).json({ success: false });
  }
});
