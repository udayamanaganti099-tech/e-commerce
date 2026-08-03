import React from 'react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

export const Navbar = ({ onOpenAuth, onOpenCart, onOpenOrders }) => {
  const { user, isAuthenticated, logout } = useAuth();
  const { totalCount } = useCart();

  return (
    <nav className="navbar">
      <div className="logo">Nex<span>Store</span></div>
      <div className="nav-links">
        <a href="#products">Products</a>
        <a href="#categories">Categories</a>
        
        {isAuthenticated && (
          <button className="nav-btn" onClick={onOpenOrders}>
            My Orders
          </button>
        )}

        <button className="cart-btn" onClick={onOpenCart}>
          Cart <span className="badge">{totalCount}</span>
        </button>

        {isAuthenticated ? (
          <div className="user-profile">
            <span className="user-badge">👤 {user}</span>
            <button className="btn-logout" onClick={logout}>Sign Out</button>
          </div>
        ) : (
          <button className="btn-secondary" onClick={onOpenAuth}>
            Login / Register
          </button>
        )}
      </div>
    </nav>
  );
};
