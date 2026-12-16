import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api, { errMsg } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useCart } from '../context/CartContext.jsx';

export default function Cart() {
  const { user } = useAuth();
  const { items, updateQty, removeItem, reload } = useCart();
  const navigate = useNavigate();
  const [config, setConfig] = useState({ feePerBook: 0, rentalDays: 14, currency: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api.get('/orders/config').then((res) => setConfig(res.data)).catch(() => {});
  }, []);

  const totalBooks = items.reduce((n, i) => n + i.quantity, 0);
  const total = totalBooks * config.feePerBook;

  const run = (fn) => async (...args) => {
    setError('');
    try {
      await fn(...args);
    } catch (e) {
      setError(errMsg(e));
    }
  };

  const checkout = async () => {
    if (!user) return navigate('/login', { state: { from: '/cart' } });
    setBusy(true);
    setError('');
    try {
      const { data } = await api.post('/orders/checkout', {});
      await reload();
      navigate(`/orders/${data.order._id}`, { state: { emailSent: data.emailSent, emailPreviewUrl: data.emailPreviewUrl } });
    } catch (e) {
      setError(errMsg(e));
      reload();
    } finally {
      setBusy(false);
    }
  };

  if (user?.role === 'admin') return <div><h2>Rental Cart</h2><p>Admin accounts manage the catalogue and do not have a rental cart.</p></div>;

  if (items.length === 0) return <div><h2>Rental Cart</h2><p>Your cart is empty.</p></div>;

  return (
    <div>
      <h2>Rental Cart</h2>
      <table>
        <thead>
          <tr><th>Title</th><th>Format</th><th>Qty</th><th>Fee</th><th></th></tr>
        </thead>
        <tbody>
          {items.map((i) => (
            <tr key={i.key}>
              <td>{i.title}<div className="muted">{i.author}</div></td>
              <td>{i.format}</td>
              <td>
                <input
                  type="number" min="1" max={i.max} value={i.quantity} style={{ width: 60 }}
                  onChange={(e) => Number(e.target.value) >= 1 && run(updateQty)(i.key, Number(e.target.value))}
                />
              </td>
              <td>{config.currency} {(i.quantity * config.feePerBook).toFixed(2)}</td>
              <td><button onClick={() => run(removeItem)(i.key)}>Remove</button></td>
            </tr>
          ))}
        </tbody>
      </table>

      <p>
        <b>Total rental fee: {config.currency} {total.toFixed(2)}</b>
        <br />
        <span className="muted">Flat fee of {config.currency} {config.feePerBook} per book, due back in {config.rentalDays} days. Mock checkout, no real payment.</span>
      </p>
      {error && <p className="error">{error}</p>}
      <button disabled={busy} onClick={checkout}>{user ? (busy ? 'Processing...' : 'Checkout') : 'Login to checkout'}</button>
    </div>
  );
}
