import Book, { CATEGORIES, FORMATS } from '../models/Book.js';
import { HttpError } from '../middleware/error.js';
import { uploadBuffer, deleteFile, findFile, contentTypeOf } from '../utils/gridfs.js';
import { getBucket } from '../config/db.js';
import mongoose from 'mongoose';

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

function parseFormats(value) {
  if (value === undefined) return undefined;
  const list = Array.isArray(value) ? value : String(value).split(',');
  return list.map((f) => f.trim()).filter(Boolean);
}

// GET /api/books for search, filtering and pagination
export async function listBooks(req, res) {
  const { search, category, format, availability = 'all' } = req.query;
  const page = Math.max(parseInt(req.query.page) || 1, 1);
  const limit = Math.min(Math.max(parseInt(req.query.limit) || 10, 1), 50);

  const filter = {};
  if (search?.trim()) {
    const rx = new RegExp(escapeRegex(search.trim()), 'i');
    filter.$or = [{ title: rx }, { author: rx }, { description: rx }];
  }
  if (category) {
    if (!CATEGORIES.includes(category)) throw new HttpError(400, `Invalid category. Use: ${CATEGORIES.join(', ')}`);
    filter.category = category;
  }
  if (format) {
    if (!FORMATS.includes(format)) throw new HttpError(400, `Invalid format. Use: ${FORMATS.join(', ')}`);
    filter.formats = format;
  }
  if (availability === 'available') filter.availableCopies = { $gt: 0 };

  const [books, total] = await Promise.all([
    Book.find(filter).sort({ title: 1 }).skip((page - 1) * limit).limit(limit),
    Book.countDocuments(filter),
  ]);

  res.json({ books, page, limit, total, totalPages: Math.max(Math.ceil(total / limit), 1) });
}

export async function getBook(req, res) {
  const book = await Book.findById(req.params.id);
  if (!book) throw new HttpError(404, 'Book not found');
  res.json(book);
}

export async function getCover(req, res) {
  if (!mongoose.isValidObjectId(req.params.id)) throw new HttpError(404, 'Book not found');
  const book = await Book.findById(req.params.id).select('coverImage');
  if (!book?.coverImage) throw new HttpError(404, 'Cover not found');
  const file = await findFile(book.coverImage);
  if (!file) throw new HttpError(404, 'Cover not found');
  res.set('Content-Type', contentTypeOf(file));
  res.set('Cache-Control', 'public, max-age=60');
  getBucket().openDownloadStream(file._id).pipe(res);
}

// POST /api/books for admin to add a new book (with cover image upload)
export async function createBook(req, res) {
  const { title, author, description, category, availableCopies } = req.body;
  const formats = parseFormats(req.body.formats);
  if (!req.file) throw new HttpError(400, 'Cover image file is required (field name: cover)');

  const coverImage = await uploadBuffer(req.file.buffer, req.file.originalname, req.file.mimetype);
  try {
    const book = await Book.create({ title, author, description, category, formats, availableCopies, coverImage });
    res.status(201).json(book);
  } catch (err) {
    await deleteFile(coverImage); 
    throw err;
  }
}


export async function updateBook(req, res) {
  const book = await Book.findById(req.params.id);
  if (!book) throw new HttpError(404, 'Book not found');

  for (const key of ['title', 'author', 'description', 'category', 'availableCopies']) {
    if (req.body[key] !== undefined) book[key] = req.body[key];
  }
  const formats = parseFormats(req.body.formats);
  if (formats) book.formats = formats;

  let oldCover;
  if (req.file) {
    oldCover = book.coverImage;
    book.coverImage = await uploadBuffer(req.file.buffer, req.file.originalname, req.file.mimetype);
  }
  await book.save();
  await deleteFile(oldCover);
  res.json(book);
}

export async function deleteBook(req, res) {
  const book = await Book.findByIdAndDelete(req.params.id);
  if (!book) throw new HttpError(404, 'Book not found');
  await deleteFile(book.coverImage);
  res.json({ message: 'Book deleted' });
}
