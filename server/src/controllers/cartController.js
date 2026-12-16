import Cart from '../models/Cart.js';
import Book from '../models/Book.js';
import { HttpError } from '../middleware/error.js';

async function loadCart(userId) {
  const cart = (await Cart.findOne({ user: userId })) || (await Cart.create({ user: userId, items: [] }));
  return cart;
}

async function respond(res, userId) {
  const cart = await Cart.findOne({ user: userId }).populate('items.book', 'title author availableCopies formats coverImage');
  // drop items whose book was deleted
  const items = (cart?.items || []).filter((i) => i.book);
  res.json({ items });
}


async function addToCart(cart, { bookId, format, quantity }, { strict }) {
  const qty = Number.parseInt(quantity ?? 1);
  if (!bookId || !format || !Number.isInteger(qty) || qty < 1) throw new HttpError(400, 'bookId, format and a positive quantity are required');

  const book = await Book.findById(bookId);
  if (!book) throw new HttpError(404, 'Book not found');
  if (!book.formats.includes(format)) throw new HttpError(400, `Format not available. Choose: ${book.formats.join(', ')}`);
  if (book.availableCopies < 1) throw new HttpError(409, `"${book.title}" has no copies available`);

  const existing = cart.items.find((i) => i.book.equals(book._id) && i.format === format);
  const wanted = (existing?.quantity || 0) + qty;
  if (wanted > book.availableCopies) {
    if (strict) throw new HttpError(409, `Only ${book.availableCopies} copies of "${book.title}" available`);
  }
  const finalQty = Math.min(wanted, book.availableCopies);

  if (existing) existing.quantity = finalQty;
  else cart.items.push({ book: book._id, format, quantity: finalQty });
}

export async function getCart(req, res) {
  await loadCart(req.user._id);
  await respond(res, req.user._id);
}

export async function addItem(req, res) {
  const cart = await loadCart(req.user._id);
  await addToCart(cart, req.body, { strict: true });
  await cart.save();
  await respond(res, req.user._id);
}

export async function updateItem(req, res) {
  const qty = Number.parseInt(req.body.quantity);
  if (!Number.isInteger(qty) || qty < 1) throw new HttpError(400, 'Quantity must be a positive integer');

  const cart = await loadCart(req.user._id);
  const item = cart.items.id(req.params.itemId);
  if (!item) throw new HttpError(404, 'Cart item not found');

  const book = await Book.findById(item.book);
  if (!book) throw new HttpError(404, 'Book no longer exists');
  if (qty > book.availableCopies) throw new HttpError(409, `Only ${book.availableCopies} copies of "${book.title}" available`);

  item.quantity = qty;
  await cart.save();
  await respond(res, req.user._id);
}

export async function removeItem(req, res) {
  const cart = await loadCart(req.user._id);
  const item = cart.items.id(req.params.itemId);
  if (!item) throw new HttpError(404, 'Cart item not found');
  cart.items.pull(item._id);
  await cart.save();
  await respond(res, req.user._id);
}

export async function clearCart(req, res) {
  const cart = await loadCart(req.user._id);
  cart.items = [];
  await cart.save();
  await respond(res, req.user._id);
}

//  used after login to keep the guest cart
export async function mergeCart(req, res) {
  const incoming = Array.isArray(req.body.items) ? req.body.items : [];
  const cart = await loadCart(req.user._id);
  for (const entry of incoming) {
    try {
      await addToCart(cart, entry, { strict: false });
    } catch {
     
    }
  }
  await cart.save();
  await respond(res, req.user._id);
}
