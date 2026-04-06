import React, { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Sidebar           from './components/layout/Sidebar';
import LoginPage         from './pages/LoginPage';
import SearchPage        from './pages/SearchPage';
import UserProfilePage   from './pages/UserProfilePage';
import VerifyPage        from './pages/VerifyPage';
import LeaderboardPage   from './pages/LeaderboardPage';
import CertificatesPage  from './pages/CertificatesPage';
import './index.css';

function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="loading-screen"><div className="spinner"/></div>;
  return user ? children : <Navigate to="/login" replace />;
}

function PublicRoute({ children }) {
  const { user } = useAuth();
  return user ? <Navigate to="/search" replace /> : children;
}

function AppShell({ children }) {
  const [collapsed,    setCollapsed]    = useState(false);
  const [mobileOpen,   setMobileOpen]   = useState(false);
  const { user } = useAuth();

  return (
    <div className="app-shell">
      {/* Mobile top bar */}
      <div className="mobile-topbar">
        <button
          className="mobile-hamburger"
          onClick={() => setMobileOpen(o => !o)}
          aria-label="Open menu"
        >
          ☰
        </button>
        <span className="mobile-topbar-brand">📖 PageMark</span>
        <span style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.8rem' }}>
          {user?.name}
        </span>
      </div>

      {/* Sidebar */}
      <Sidebar
        collapsed={collapsed}
        mobileOpen={mobileOpen}
        onToggle={() => {
          if (window.innerWidth <= 768) {
            setMobileOpen(o => !o);
          } else {
            setCollapsed(o => !o);
          }
        }}
        onMobileClose={() => setMobileOpen(false)}
      />

      {/* Main content offset */}
      <main
        className="app-main"
        style={{
          marginLeft: window.innerWidth > 768
            ? (collapsed ? 'var(--sidebar-collapsed-width)' : 'var(--sidebar-width)')
            : 0,
        }}
      >
        {children}
      </main>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/verify/:code"  element={<VerifyPage />} />
          <Route path="/login"         element={<PublicRoute><LoginPage /></PublicRoute>} />
          <Route path="/"              element={<ProtectedRoute><Navigate to="/search" replace /></ProtectedRoute>} />
          <Route path="/search"        element={<ProtectedRoute><AppShell><SearchPage /></AppShell></ProtectedRoute>} />
          <Route path="/user/:userId"  element={<ProtectedRoute><AppShell><UserProfilePage /></AppShell></ProtectedRoute>} />
          <Route path="/leaderboard"   element={<ProtectedRoute><AppShell><LeaderboardPage /></AppShell></ProtectedRoute>} />
          <Route path="/certificates"  element={<ProtectedRoute><AppShell><CertificatesPage /></AppShell></ProtectedRoute>} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
