import { useEffect, useState } from 'react';
import { useParams, useLocation } from 'react-router-dom';
import api, { errMsg } from '../api.js';

const fmt = (d) => new Date(d).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });

export default function OrderDetail() {
  const { id } = useParams();
  const { state } = useLocation(); // set right after checkout
  const [order, setOrder] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get(`/orders/${id}`).then((r) => setOrder(r.data)).catch((e) => setError(errMsg(e)));
  }, [id]);

  if (error) return <p className="error">{error}</p>;
  if (!order) return <p>Loading...</p>;

  return (
    <div>
      {state && (
        <p className={state.emailSent ? 'success' : 'error'}>
          {state.emailSent ? 'Rental confirmed. A confirmation email was sent.' : 'Rental confirmed, but the confirmation email could not be sent.'}{' '}
          {state.emailPreviewUrl && <a href={state.emailPreviewUrl} target="_blank" rel="noreferrer">Preview test email</a>}
        </p>
      )}
      <h2>Rental Order</h2>
      <p>
        <b>Order ID:</b> {order._id}<br />
        <b>Rental date:</b> {fmt(order.orderDate)}<br />
        <b>Due date:</b> {fmt(order.dueDate)}<br />
        <b>Status:</b> {order.status}
      </p>
      <table>
        <thead><tr><th>Title</th><th>Format</th><th>Qty</th><th>Fee</th></tr></thead>
        <tbody>
          {order.items.map((i, idx) => (
            <tr key={idx}><td>{i.title}</td><td>{i.format}</td><td>{i.quantity}</td><td>{(i.feePerBook * i.quantity).toFixed(2)}</td></tr>
          ))}
        </tbody>
      </table>
      <p><b>Total rental fee: {order.totalFee.toFixed(2)}</b></p>
    </div>
  );
}
