import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api, { errMsg } from '../api.js';
import { useCart } from '../context/CartContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';

export default function BookDetail() {
  const { id } = useParams();
  const { addItem } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [book, setBook] = useState(null);
  const [format, setFormat] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [msg, setMsg] = useState({ text: '', ok: true });

  useEffect(() => {
    api
      .get(`/books/${id}`)
      .then((res) => {
        setBook(res.data);
        setFormat(res.data.formats[0]);
      })
      .catch((e) => setMsg({ text: errMsg(e), ok: false }));
  }, [id]);

  if (!book) return <p className={msg.ok ? '' : 'error'}>{msg.text || 'Loading...'}</p>;

  const add = async () => {
    try {
      await addItem(book, format, Number(quantity));
      setMsg({ text: 'Added to rental cart', ok: true });
    } catch (e) {
      setMsg({ text: errMsg(e), ok: false });
    }
  };

  const remove = async () => {
    if (!window.confirm(`Delete "${book.title}"?`)) return;
    try {
      await api.delete(`/books/${book._id}`);
      navigate('/');
    } catch (e) {
      setMsg({ text: errMsg(e), ok: false });
    }
  };

  return (
    <div className="row">
      <img src={book.coverUrl} alt={book.title} />
      <div className="detail">
        <h2>{book.title}</h2>
        <p><b>Author:</b> {book.author}</p>
        <p><b>Category:</b> {book.category}</p>
        <p>{book.description}</p>
        <p className={book.availableCopies > 0 ? 'success' : 'error'}>
          {book.availableCopies > 0 ? `${book.availableCopies} copies available` : 'Currently not available'}
        </p>

        {user?.role === 'admin' ? (
          <div className="actions">
            <span className="muted">Admin accounts manage the catalogue and cannot rent books.</span>
            <button onClick={remove}>Delete book</button>
          </div>
        ) : (
          <div className="actions">
            <label>Format{' '}
              <select value={format} onChange={(e) => setFormat(e.target.value)}>
                {book.formats.map((f) => <option key={f}>{f}</option>)}
              </select>
            </label>
            <label>Qty{' '}
              <input type="number" min="1" max={book.availableCopies} value={quantity} onChange={(e) => setQuantity(e.target.value)} style={{ width: 70 }} />
            </label>
            <button disabled={book.availableCopies < 1} onClick={add}>Add to cart</button>
          </div>
        )}
        {msg.text && <p className={msg.ok ? 'success' : 'error'}>{msg.text}</p>}
      </div>
    </div>
  );
}