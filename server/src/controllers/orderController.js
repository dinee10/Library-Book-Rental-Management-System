import Cart from '../models/Cart.js';
import Book from '../models/Book.js';
import Order from '../models/Order.js';
import { HttpError } from '../middleware/error.js';
import { sendRentalConfirmation } from '../utils/mailer.js';

const feePerBook = () => Number(process.env.RENTAL_FEE_PER_BOOK) || 200;
const rentalDays = () => Number(process.env.RENTAL_DAYS) || 14;

export function getConfig(req, res) {
  res.json({ feePerBook: feePerBook(), rentalDays: rentalDays(), currency: process.env.CURRENCY || 'LKR' });
}

export async function checkout(req, res) {
  const cart = await Cart.findOne({ user: req.user._id });
  if (!cart || cart.items.length === 0) throw new HttpError(400, 'Your rental cart is empty');
 
  const wanted = new Map();
  for (const i of cart.items) wanted.set(String(i.book), (wanted.get(String(i.book)) || 0) + i.quantity);

  const books = await Book.find({ _id: { $in: [...wanted.keys()] } });
  const bookMap = new Map(books.map((b) => [String(b._id), b]));
  for (const id of wanted.keys()) {
    if (!bookMap.has(id)) throw new HttpError(409, 'A book in your cart no longer exists. Please remove it and try again.');
  }
 
  const reserved = [];
  try {
    for (const [id, qty] of wanted) {
      const updated = await Book.findOneAndUpdate(
        { _id: id, availableCopies: { $gte: qty } },
        { $inc: { availableCopies: -qty } }
      );
      if (!updated) throw new HttpError(409, `Not enough copies of "${bookMap.get(id).title}" available`);
      reserved.push([id, qty]);
    }

    const fee = feePerBook();
    const items = cart.items.map((i) => {
      const b = bookMap.get(String(i.book));
      return { book: b._id, title: b.title, author: b.author, format: i.format, quantity: i.quantity, feePerBook: fee };
    });
    const totalFee = items.reduce((sum, i) => sum + i.feePerBook * i.quantity, 0);
    const orderDate = new Date();
    const dueDate = new Date(orderDate.getTime() + rentalDays() * 24 * 60 * 60 * 1000);

    const order = await Order.create({ user: req.user._id, items, orderDate, dueDate, totalFee });

    cart.items = [];
    await cart.save();

    
    let emailSent = false;
    try {
      await sendRentalConfirmation(req.user, order);
      emailSent = true;
    } catch (err) {
      console.error('Rental email failed:', err.message);
    }
    res.status(201).json({ order, emailSent, });
  } catch (err) {
    
    await Promise.all(reserved.map(([id, qty]) => Book.updateOne({ _id: id }, { $inc: { availableCopies: qty } })));
    throw err;
  }
}

export async function myOrders(req, res) {
  const orders = await Order.find({ user: req.user._id }).sort({ orderDate: -1 });
  res.json(orders);
}

export async function getOrder(req, res) {
  const order = await Order.findOne({ _id: req.params.id, user: req.user._id });
  if (!order) throw new HttpError(404, 'Order not found');
  res.json(order);
}
