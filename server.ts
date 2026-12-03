import crypto from 'node:crypto';
import fs from 'node:fs';
import fsp from 'node:fs/promises';
import path from 'node:path';
import express from 'express';
import type { Request, Response } from 'express';

type BookCategory = 'رواية دينية' | 'كتاب' | 'أخرى';

interface BookRecord {
  id: string;
  title: string;
  author: string;
  category: BookCategory;
  coverImage: string;
  summary: string;
  review: string;
  rating: number | null;
  createdAt: string;
  updatedAt: string;
}

const PORT = Number(process.env.PORT) || 3000;
const DATA_DIR = path.resolve(process.cwd(), 'data');
const UPLOADS_DIR = path.join(DATA_DIR, 'uploads');
const BOOKS_FILE = path.join(DATA_DIR, 'books.json');
const SAFE_UPLOAD_NAME_RE = /^[a-f0-9-]+\.(jpg|jpeg|png|webp)$/i;
const VALID_CATEGORIES = new Set<BookCategory>(['رواية دينية', 'كتاب', 'أخرى']);

let writeQueue: Promise<void> = Promise.resolve();

async function ensureStorageReady(): Promise<void> {
  await fsp.mkdir(UPLOADS_DIR, { recursive: true });
  if (!fs.existsSync(BOOKS_FILE)) {
    await fsp.writeFile(BOOKS_FILE, '[]', 'utf8');
  }
}

async function readBooks(): Promise<BookRecord[]> {
  await ensureStorageReady();
  const raw = await fsp.readFile(BOOKS_FILE, 'utf8');
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as BookRecord[]) : [];
  } catch {
    return [];
  }
}

function enqueueBooksWrite(books: BookRecord[]): Promise<void> {
  writeQueue = writeQueue.then(async () => {
    await ensureStorageReady();
    const tmpPath = `${BOOKS_FILE}.tmp`;
    await fsp.writeFile(tmpPath, JSON.stringify(books, null, 2), 'utf8');
    await fsp.rename(tmpPath, BOOKS_FILE);
  });
  return writeQueue;
}

function sanitizeText(value: unknown, maxLength: number): string {
  if (typeof value !== 'string') {
    return '';
  }
  return value.trim().slice(0, maxLength);
}

function sanitizeCategory(value: unknown): BookCategory {
  if (value === 'رواية') {
    return 'رواية دينية';
  }
  if (typeof value === 'string' && VALID_CATEGORIES.has(value as BookCategory)) {
    return value as BookCategory;
  }
  return 'رواية دينية';
}

function sanitizeRating(value: unknown): number | null {
  if (value === null || value === undefined || value === '') {
    return null;
  }
  const num = Number(value);
  if (!Number.isInteger(num) || num < 1 || num > 5) {
    return null;
  }
  return num;
}

async function resolveCoverImage(
  rawCover: unknown,
  existingCover = ''
): Promise<string> {
  if (typeof rawCover !== 'string') {
    return existingCover;
  }

  const trimmed = rawCover.trim();
  if (!trimmed) {
    return '';
  }

  // Keep existing local upload path intact
  if (trimmed.startsWith('/uploads/')) {
    const fileName = trimmed.slice('/uploads/'.length);
    if (SAFE_UPLOAD_NAME_RE.test(fileName)) {
      return trimmed;
    }
    throw new Error('مسار صورة الغلاف غير صالح.');
  }

  // Handle data URL upload (JPEG, PNG, WebP)
  const dataUrlMatch = trimmed.match(
    /^data:image\/(jpeg|jpg|png|webp);base64,([A-Za-z0-9+/=]+)$/i
  );
  if (dataUrlMatch) {
    const rawExt = dataUrlMatch[1].toLowerCase();
    const ext = rawExt === 'jpeg' ? 'jpg' : rawExt;
    const buffer = Buffer.from(dataUrlMatch[2], 'base64');
    const maxBytes = 5 * 1024 * 1024;
    if (buffer.byteLength === 0 || buffer.byteLength > maxBytes) {
      throw new Error('حجم صورة الغلاف يجب أن يكون أقل من 5 ميجابايت.');
    }

    await ensureStorageReady();
    const fileName = `${crypto.randomUUID()}.${ext}`;
    await fsp.writeFile(path.join(UPLOADS_DIR, fileName), buffer);
    return `/uploads/${fileName}`;
  }

  // Allow valid external HTTP/HTTPS cover URL
  try {
    const parsedUrl = new URL(trimmed);
    if (parsedUrl.protocol === 'https:' || parsedUrl.protocol === 'http:') {
      return trimmed.slice(0, 1000);
    }
  } catch {
    // Fall through to error
  }

  throw new Error('صيغة صورة الغلاف غير مدعومة. يرجى رفع صورة أو إدخال رابط صحيح.');
}

async function removeLocalUploadIfUnused(
  coverPath: string,
  allBooks: BookRecord[],
  excludingId?: string
): Promise<void> {
  if (!coverPath.startsWith('/uploads/')) {
    return;
  }
  const fileName = coverPath.slice('/uploads/'.length);
  if (!SAFE_UPLOAD_NAME_RE.test(fileName)) {
    return;
  }

  const stillReferenced = allBooks.some(
    (b) => b.id !== excludingId && b.coverImage === coverPath
  );
  if (stillReferenced) {
    return;
  }

  const fullPath = path.join(UPLOADS_DIR, fileName);
  try {
    await fsp.unlink(fullPath);
  } catch {
    // Ignore if already removed
  }
}

async function startServer(): Promise<void> {
  await ensureStorageReady();

  const app = express();
  app.use(express.json({ limit: '8mb' }));

  // Safely serve uploaded cover images
  app.get('/uploads/:filename', (req: Request, res: Response) => {
    const filename = String(req.params.filename || '');
    if (!SAFE_UPLOAD_NAME_RE.test(filename)) {
      res.status(400).json({ error: 'اسم الملف غير صالح' });
      return;
    }

    const filePath = path.join(UPLOADS_DIR, filename);
    if (!fs.existsSync(filePath)) {
      res.status(404).json({ error: 'الصورة غير موجودة' });
      return;
    }

    res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    res.sendFile(filePath);
  });

  // List all books
  app.get('/api/books', async (_req: Request, res: Response) => {
    try {
      const books = await readBooks();
      res.json(books);
    } catch {
      res.status(500).json({ error: 'تعذر تحميل قائمة الكتب.' });
    }
  });

  // Create a book
  app.post('/api/books', async (req: Request, res: Response) => {
    try {
      const title = sanitizeText(req.body?.title, 150);
      if (!title) {
        res.status(400).json({ error: 'يرجى كتابة اسم الكتاب أو الرواية.' });
        return;
      }

      const coverImage = await resolveCoverImage(req.body?.coverImage, '');
      const now = new Date().toISOString();
      const newBook: BookRecord = {
        id: crypto.randomUUID(),
        title,
        author: sanitizeText(req.body?.author, 100),
        category: sanitizeCategory(req.body?.category),
        coverImage,
        summary: sanitizeText(req.body?.summary, 4000),
        review: sanitizeText(req.body?.review, 4000),
        rating: sanitizeRating(req.body?.rating),
        createdAt: now,
        updatedAt: now,
      };

      const books = await readBooks();
      const nextBooks = [newBook, ...books];
      await enqueueBooksWrite(nextBooks);
      res.status(201).json(newBook);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'تعذر حفظ الكتاب. حاول مرة أخرى.';
      res.status(400).json({ error: message });
    }
  });

  // Update a book
  app.put('/api/books/:id', async (req: Request, res: Response) => {
    try {
      const id = String(req.params.id || '');
      const books = await readBooks();
      const index = books.findIndex((b) => b.id === id);
      if (index === -1) {
        res.status(404).json({ error: 'الكتاب غير موجود.' });
        return;
      }

      const existing = books[index];
      const title = sanitizeText(req.body?.title, 150);
      if (!title) {
        res.status(400).json({ error: 'يرجى كتابة اسم الكتاب أو الرواية.' });
        return;
      }

      const nextCover = await resolveCoverImage(
        req.body?.coverImage,
        existing.coverImage
      );

      const updated: BookRecord = {
        ...existing,
        title,
        author: sanitizeText(req.body?.author, 100),
        category: sanitizeCategory(req.body?.category),
        coverImage: nextCover,
        summary: sanitizeText(req.body?.summary, 4000),
        review: sanitizeText(req.body?.review, 4000),
        rating: sanitizeRating(req.body?.rating),
        updatedAt: new Date().toISOString(),
      };

      const nextBooks = [...books];
      nextBooks[index] = updated;
      await enqueueBooksWrite(nextBooks);

      if (existing.coverImage && existing.coverImage !== nextCover) {
        await removeLocalUploadIfUnused(existing.coverImage, nextBooks, id);
      }

      res.json(updated);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'تعذر تحديث بيانات الكتاب.';
      res.status(400).json({ error: message });
    }
  });

  // Delete a book
  app.delete('/api/books/:id', async (req: Request, res: Response) => {
    try {
      const id = String(req.params.id || '');
      const books = await readBooks();
      const target = books.find((b) => b.id === id);
      if (!target) {
        res.status(404).json({ error: 'الكتاب غير موجود.' });
        return;
      }

      const nextBooks = books.filter((b) => b.id !== id);
      await enqueueBooksWrite(nextBooks);
      await removeLocalUploadIfUnused(target.coverImage, nextBooks, id);

      res.json({ ok: true });
    } catch {
      res.status(500).json({ error: 'تعذر حذف الكتاب.' });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
