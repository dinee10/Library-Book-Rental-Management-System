import { createContext, useContext, useEffect, useState } from 'react';
import api from '../api.js';
import { useAuth } from './AuthContext.jsx';

const CartContext = createContext(null);
export const useCart = () => useContext(CartContext);

const GUEST_KEY = 'guest_cart';
const readGuest = () => JSON.parse(localStorage.getItem(GUEST_KEY) || '[]');
const writeGuest = (items) => localStorage.setItem(GUEST_KEY, JSON.stringify(items));

// server cart item -> flat item used by the UI
const fromServer = (items) =>
  items.map((i) => ({
    key: i._id,
    bookId: i.book._id,
    title: i.book.title,
    author: i.book.author,
    format: i.format,
    quantity: i.quantity,
    max: i.book.availableCopies,
  }));

export function CartProvider({ children }) {
  const { user, loading } = useAuth();
  const [items, setItems] = useState([]);

  // Guests: cart lives in localStorage. Logged-in users: cart lives in MongoDB.
  // On login, the guest cart is merged into the user's saved cart.
  useEffect(() => {
    if (loading) return;
    if (!user) return setItems(readGuest());
    if (user.role === 'admin') return setItems([]); // admins don't rent

    (async () => {
      const guest = readGuest();
      if (guest.length) {
        await api.post('/cart/merge', {
          items: guest.map((g) => ({ bookId: g.bookId, format: g.format, quantity: g.quantity })),
        });
        localStorage.removeItem(GUEST_KEY);
      }
      const { data } = await api.get('/cart');
      setItems(fromServer(data.items));
    })().catch(console.error);
  }, [user, loading]);

  const addItem = async (book, format, quantity = 1) => {
    if (user) {
      const { data } = await api.post('/cart/items', { bookId: book._id, format, quantity });
      return setItems(fromServer(data.items));
    }
    if (book.availableCopies < 1) throw new Error('No copies available');
    const guest = readGuest();
    const existing = guest.find((i) => i.bookId === book._id && i.format === format);
    if (existing) existing.quantity = Math.min(existing.quantity + quantity, book.availableCopies);
    else
      guest.push({
        key: `${book._id}-${format}`,
        bookId: book._id,
        title: book.title,
        author: book.author,
        format,
        quantity: Math.min(quantity, book.availableCopies),
        max: book.availableCopies,
      });
    writeGuest(guest);
    setItems(guest);
  };

  const updateQty = async (key, quantity) => {
    if (user) {
      const { data } = await api.put(`/cart/items/${key}`, { quantity });
      return setItems(fromServer(data.items));
    }
    const guest = readGuest().map((i) => (i.key === key ? { ...i, quantity: Math.min(quantity, i.max) } : i));
    writeGuest(guest);
    setItems(guest);
  };

  const removeItem = async (key) => {
    if (user) {
      const { data } = await api.delete(`/cart/items/${key}`);
      return setItems(fromServer(data.items));
    }
    const guest = readGuest().filter((i) => i.key !== key);
    writeGuest(guest);
    setItems(guest);
  };

  const reload = async () => {
    if (!user) return setItems(readGuest());
    const { data } = await api.get('/cart');
    setItems(fromServer(data.items));
  };

  const count = items.reduce((n, i) => n + i.quantity, 0);

  return (
    <CartContext.Provider value={{ items, count, addItem, updateQty, removeItem, reload }}>{children}</CartContext.Provider>
  );
}
