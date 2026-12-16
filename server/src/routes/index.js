import { Router } from 'express';
import { protect, adminOnly, customerOnly } from '../middleware/auth.js';
import { uploadCover } from '../middleware/upload.js';
import * as auth from '../controllers/authController.js';
import * as books from '../controllers/bookController.js';
import * as cart from '../controllers/cartController.js';
import * as orders from '../controllers/orderController.js';

const router = Router();

// Auth
router.post('/auth/register', auth.register);
router.post('/auth/login', auth.login);
router.get('/auth/me', protect, auth.me);

// Books
router.get('/books', books.listBooks);
router.get('/books/:id', books.getBook);
router.get('/books/:id/cover', books.getCover);
router.post('/books', protect, adminOnly, uploadCover, books.createBook);
router.put('/books/:id', protect, adminOnly, uploadCover, books.updateBook);
router.delete('/books/:id', protect, adminOnly, books.deleteBook);

// Cart (per user)
router.get('/cart', protect, customerOnly, cart.getCart);
router.post('/cart/items', protect, customerOnly, cart.addItem);
router.post('/cart/merge', protect, customerOnly, cart.mergeCart);
router.put('/cart/items/:itemId', protect, customerOnly, cart.updateItem);
router.delete('/cart/items/:itemId', protect, customerOnly, cart.removeItem);
router.delete('/cart', protect, customerOnly, cart.clearCart);

// Orders
router.get('/orders/config', orders.getConfig);
router.post('/orders/checkout', protect, customerOnly, orders.checkout);
router.get('/orders', protect, orders.myOrders);
router.get('/orders/:id', protect, orders.getOrder);

export default router;
