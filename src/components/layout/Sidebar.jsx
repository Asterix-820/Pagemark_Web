import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import './Sidebar.css';

const NAV_SECTIONS = [
  {
    label: 'Discover',
    items: [
      { to: '/search?tab=Users', icon: '👥', label: 'Search Users' },
      { to: '/search?tab=Books', icon: '📖', label: 'Search Books' },
      { to: '/leaderboard',      icon: '🏆', label: 'Leaderboard'  },
    ],
  },
  {
    label: 'My Space',
    items: [
      { to: '/user/me',      icon: '👤', label: 'My Profile'      },
      { to: '/certificates', icon: '📜', label: 'My Certificates'  },
    ],
  },
];

export default function Sidebar({ collapsed, mobileOpen, onToggle, onMobileClose }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleNavClick = () => {
    if (window.innerWidth <= 768) onMobileClose?.();
  };

  return (
    <>
      {/* Overlay (mobile) */}
      {mobileOpen && <div className="sidebar-overlay" onClick={onMobileClose} />}

      <aside className={`sidebar ${collapsed ? 'sidebar--collapsed' : ''} ${mobileOpen ? 'mobile-open' : ''}`}>
        {/* Brand */}
        <div className="sidebar-brand">
          <span className="sidebar-brand-icon">📖</span>
          {!collapsed && <span className="sidebar-brand-text">PageMark</span>}
          <button className="sidebar-toggle-btn" onClick={onToggle} title="Toggle sidebar">
            {collapsed ? '›' : '‹'}
          </button>
        </div>

        {/* Navigation */}
        <nav className="sidebar-nav">
          {NAV_SECTIONS.map(section => (
            <div key={section.label} className="sidebar-section">
              {!collapsed && (
                <span className="sidebar-section-label">{section.label}</span>
              )}
              {section.items.map(item => (
                <SidebarLink
                  key={item.to}
                  to={item.to}
                  icon={item.icon}
                  label={item.label}
                  collapsed={collapsed}
                  onClick={handleNavClick}
                />
              ))}
            </div>
          ))}
        </nav>

        {/* User footer */}
        <div className="sidebar-footer">
          {!collapsed && user && (
            <div className="sidebar-user-info">
              <div className="sidebar-user-avatar">
                {user.name?.charAt(0).toUpperCase() || '?'}
              </div>
              <div className="sidebar-user-meta">
                <span className="sidebar-user-name">{user.name}</span>
                <span className="sidebar-user-email">{user.email}</span>
              </div>
            </div>
          )}
          <button
            className={`sidebar-logout-btn ${collapsed ? 'sidebar-logout-btn--icon' : ''}`}
            onClick={handleLogout}
            title="Sign Out"
          >
            <span className="sidebar-item-icon">🚪</span>
            {!collapsed && <span>Sign Out</span>}
          </button>
        </div>
      </aside>
    </>
  );
}

function SidebarLink({ to, icon, label, collapsed, onClick }) {
  return (
    <NavLink
      to={to}
      title={collapsed ? label : undefined}
      onClick={onClick}
      className={({ isActive }) =>
        `sidebar-item ${isActive ? 'sidebar-item--active' : ''}`
      }
    >
      <span className="sidebar-item-icon">{icon}</span>
      {!collapsed && <span className="sidebar-item-label">{label}</span>}
    </NavLink>
  );
}
