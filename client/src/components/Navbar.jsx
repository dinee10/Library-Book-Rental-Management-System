import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useCart } from '../context/CartContext.jsx';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { count } = useCart();
  const navigate = useNavigate();
  const isAdmin = user?.role === 'admin';

  return (
    <nav>
      <Link to="/" className="brand">Library Rental</Link>
      <Link to="/">Catalog</Link>
      {!isAdmin && <Link to="/cart">Cart ({count})</Link>}
      {user && !isAdmin && <Link to="/orders">My Rentals</Link>}
      {isAdmin && <Link to="/admin/books">Add Book</Link>}
      <span className="spacer" />
      {user ? (
        <>
          <span className="who">{user.name}{isAdmin && ' (admin)'}</span>
          <button
            onClick={() => {
              logout();
              navigate('/');
            }}
          >
            Logout
          </button>
        </>
      ) : (
        <>
          <Link to="/login">Login</Link>
          <Link to="/register">Register</Link>
        </>
      )}
    </nav>
  );
}
