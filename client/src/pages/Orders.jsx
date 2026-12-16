import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { errMsg } from '../api.js';

const fmt = (d) => new Date(d).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });

export default function Orders() {
  const [orders, setOrders] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/orders').then((r) => setOrders(r.data)).catch((e) => setError(errMsg(e)));
  }, []);

  if (error) return <p className="error">{error}</p>;
  if (!orders) return <p>Loading...</p>;
  if (orders.length === 0) return <div><h2>My Rentals</h2><p>You have not rented any books yet.</p></div>;

  return (
    <div>
      <h2>My Rentals</h2>
      <table>
        <thead><tr><th>Order</th><th>Rented on</th><th>Due</th><th>Books</th><th>Total</th></tr></thead>
        <tbody>
          {orders.map((o) => (
            <tr key={o._id}>
              <td><Link to={`/orders/${o._id}`}>{o._id}</Link></td>
              <td>{fmt(o.orderDate)}</td>
              <td>{fmt(o.dueDate)}</td>
              <td>{o.items.reduce((n, i) => n + i.quantity, 0)}</td>
              <td>{o.totalFee.toFixed(2)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
