import { useState } from 'react';
import api, { errMsg } from '../api.js';

const CATEGORIES = ['Fiction', 'Non-Fiction', 'Academic', 'Comics'];
const FORMATS = ['Hardcover', 'Paperback', 'E-Book'];

export default function AddBook() {
  const empty = { title: '', author: '', description: '', category: 'Fiction', availableCopies: 1 };
  const [form, setForm] = useState(empty);
  const [formats, setFormats] = useState(['Paperback']);
  const [cover, setCover] = useState(null);
  const [msg, setMsg] = useState({ text: '', ok: true });

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  const toggle = (f) => setFormats(formats.includes(f) ? formats.filter((x) => x !== f) : [...formats, f]);

  const submit = async (e) => {
    e.preventDefault();
    const body = new FormData();
    Object.entries(form).forEach(([k, v]) => body.append(k, v));
    body.append('formats', formats.join(','));
    if (cover) body.append('cover', cover);
    try {
      await api.post('/books', body); // multipart; cover is stored in GridFS by the server
      setMsg({ text: 'Book added', ok: true });
      setForm(empty);
      setCover(null);
      e.target.reset();
    } catch (err) {
      setMsg({ text: errMsg(err), ok: false });
    }
  };

  return (
    <form className="stack" onSubmit={submit}>
      <h2>Add Book (admin)</h2>
      <input placeholder="Title" value={form.title} onChange={set('title')} required />
      <input placeholder="Author" value={form.author} onChange={set('author')} required />
      <textarea placeholder="Description" value={form.description} onChange={set('description')} required rows={4} />
      <select value={form.category} onChange={set('category')}>
        {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
      </select>
      <div>
        {FORMATS.map((f) => (
          <label key={f} style={{ marginRight: 12 }}>
            <input type="checkbox" checked={formats.includes(f)} onChange={() => toggle(f)} /> {f}
          </label>
        ))}
      </div>
      <input type="number" min="0" placeholder="Available copies" value={form.availableCopies} onChange={set('availableCopies')} required />
      <input type="file" accept="image/*" onChange={(e) => setCover(e.target.files[0])} required />
      {msg.text && <span className={msg.ok ? 'success' : 'error'}>{msg.text}</span>}
      <button type="submit">Add book</button>
    </form>
  );
}
