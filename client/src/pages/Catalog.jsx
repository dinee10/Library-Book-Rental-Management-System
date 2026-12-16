import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { errMsg } from '../api.js';

const CATEGORIES = ['Fiction', 'Non-Fiction', 'Academic', 'Comics'];
const FORMATS = ['Hardcover', 'Paperback', 'E-Book'];
const LIMIT = 8;

export default function Catalog() {
  const [search, setSearch] = useState('');
  const [query, setQuery] = useState(''); // applied search text
  const [category, setCategory] = useState('');
  const [format, setFormat] = useState('');
  const [availability, setAvailability] = useState('all');
  const [page, setPage] = useState(1);
  const [data, setData] = useState({ books: [], total: 0, totalPages: 1 });
  const [error, setError] = useState('');

  useEffect(() => {
    const params = { page, limit: LIMIT, availability };
    if (query) params.search = query;
    if (category) params.category = category;
    if (format) params.format = format;
    api
      .get('/books', { params })
      .then((res) => {
        setData(res.data);
        setError('');
      })
      .catch((e) => setError(errMsg(e)));
  }, [query, category, format, availability, page]);

  const change = (setter) => (e) => {
    setter(e.target.value);
    setPage(1);
  };

  return (
    <div>
      <h2 className="page-title">Book Catalog</h2>

      <form
        className="filters"
        onSubmit={(e) => {
          e.preventDefault();
          setQuery(search.trim());
          setPage(1);
        }}
      >
        <input placeholder="Search title, author, description" value={search} onChange={(e) => setSearch(e.target.value)} size={32} />
        <button type="submit">Search</button>
        <select value={category} onChange={change(setCategory)}>
          <option value="">All categories</option>
          {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
        </select>
        <select value={format} onChange={change(setFormat)}>
          <option value="">All formats</option>
          {FORMATS.map((f) => <option key={f}>{f}</option>)}
        </select>
        <select value={availability} onChange={change(setAvailability)}>
          <option value="all">All books</option>
          <option value="available">Available only</option>
        </select>
      </form>

      {error && <p className="error">{error}</p>}
      <p className="muted">{data.total} book(s) found</p>

      <div className="grid">
        {data.books.map((b) => (
          <div className="card" key={b._id}>
            <Link to={`/books/${b._id}`}>
              <img src={b.coverUrl} alt={b.title} />
              <h4>{b.title}</h4>
            </Link>
            <div className="muted">{b.author}</div>
            <div className="muted">{b.category} | {b.formats.join(', ')}</div>
            <span className={`badge ${b.availableCopies > 0 ? 'ok' : 'out'}`}>
              {b.availableCopies > 0 ? `${b.availableCopies} available` : 'Not available'}
            </span>
          </div>
        ))}
      </div>

      <div className="pager">
        <button disabled={page <= 1} onClick={() => setPage(page - 1)}>Prev</button>
        <span>Page {page} of {data.totalPages}</span>
        <button disabled={page >= data.totalPages} onClick={() => setPage(page + 1)}>Next</button>
      </div>
    </div>
  );
}
