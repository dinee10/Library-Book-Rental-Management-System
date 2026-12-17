import 'dotenv/config';
import mongoose from 'mongoose';
import { connectDB, getBucket } from './config/db.js';
import Book from './models/Book.js';
import User from './models/User.js';
import Cart from './models/Cart.js';
import Order from './models/Order.js';
import { uploadBuffer } from './utils/gridfs.js';
import books from './data/books.js';


const COLORS = ['#1d3557', '#6d597a', '#2a6f4e', '#9c3d54', '#b5651d', '#264653', '#5c4033', '#3d405b'];

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function wrap(text, max) {
  const lines = [];
  let line = '';
  for (const word of text.split(' ')) {
    if ((line + ' ' + word).trim().length > max) {
      lines.push(line);
      line = word;
    } else line = (line + ' ' + word).trim();
  }
  if (line) lines.push(line);
  return lines.slice(0, 6);
}


// Simple generated cover (SVG) so the seeded books have real images stored in GridFS
function makeCover(book, index) {
  const color = COLORS[index % COLORS.length];
  const titleLines = wrap(book.title, 16)
    .map((l, i) => `<text x="150" y="${150 + i * 32}" font-size="26" font-weight="bold" fill="#fff" text-anchor="middle">${esc(l)}</text>`)
    .join('');
  const author = esc(book.author.split(',')[0]);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="300" height="450" viewBox="0 0 300 450" font-family="Georgia, serif">
  <rect width="300" height="450" fill="${color}"/>
  <rect x="14" y="14" width="272" height="422" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="2"/>
  ${titleLines}
  <text x="150" y="400" font-size="16" fill="#fff" fill-opacity=".9" text-anchor="middle">${author}</text>
  <text x="150" y="60" font-size="13" fill="#fff" fill-opacity=".7" text-anchor="middle">${esc(book.category)}</text>
</svg>`;
  return Buffer.from(svg);
}

async function run() {
  await connectDB();

  await Promise.all([Book.deleteMany({}), Cart.deleteMany({}), Order.deleteMany({})]);
  await getBucket().drop().catch(() => {});

  for (const [i, b] of books.entries()) {
    const coverImage = await uploadBuffer(makeCover(b, i), `${b.title}.svg`, 'image/svg+xml');
    await Book.create({ ...b, coverImage });
  }
  console.log(`Seeded ${books.length} books with covers stored in GridFS`);

  const accounts = [
    { name: 'Admin', email: 'admin@library.com', password: 'Admin@123', role: 'admin' },
    { name: 'Demo User', email: 'user@library.com', password: 'User@123', role: 'user' },
  ];
  for (const a of accounts) {
    if (!(await User.findOne({ email: a.email }))) await User.create(a);
  }
  console.log('Accounts ready: admin@library.com / Admin@123  |  user@library.com / User@123');

  await mongoose.disconnect();
}

run().catch((e) => {
  console.error(e);
  process.exit(1);
});
