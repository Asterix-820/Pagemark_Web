// ─── Navbar ────────────────────────────────────────────────────────────────────
import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { pathname }     = useLocation();

  return (
    <nav className="navbar">
      <Link to="/search" className="navbar-brand">
        📖 PageMark
      </Link>
      <div className="navbar-links">
        <Link
          to="/search"
          className={`navbar-link ${pathname === '/search' ? 'active' : ''}`}
        >
          🔍 Search
        </Link>
      </div>
      <div className="navbar-user">
        <span>👤 {user?.name}</span>
        <button className="logout-btn" onClick={logout}>Sign Out</button>
      </div>
    </nav>
  );
}
