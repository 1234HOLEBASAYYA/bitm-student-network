import React from 'react';
import { NavLink, Link, useNavigate, useLocation } from 'react-router-dom';
import { motion } from 'motion/react';
import { useAuth } from '../context/AuthContext';
import { useNotifications } from '../context/NotificationContext';
import {
  User, Users, MessageSquare, Bell, Megaphone, Settings, LogOut, Shield
} from 'lucide-react';
import UserAvatar from './UserAvatar';
import BrandLogo from './BrandLogo';
import { SPRING_SNAPPY, APPLE_EASE } from './motion/MotionSystem';
import '../styles/sidebar.css';

const Sidebar = () => {
  const { user, isAdmin, logout } = useAuth();
  const { unreadCount } = useNotifications();
  const navigate = useNavigate();
  const location = useLocation();

  if (!user) return null;

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  // Secondary personal & workspace links (does not duplicate Top Navbar primary modules)
  const workspaceItems = [
    { label: 'My Profile', path: '/profile', icon: <User size={18} /> },
    { label: 'My Network', path: '/connections', icon: <Users size={18} /> },
    { label: 'Messages', path: '/messages', icon: <MessageSquare size={18} /> },
    {
      label: 'Notifications',
      path: '/notifications',
      icon: <Bell size={18} />,
      badge: unreadCount > 0 ? unreadCount : null
    },
    { label: 'Announcements', path: '/announcements', icon: <Megaphone size={18} /> },
    { label: 'Settings', path: '/settings', icon: <Settings size={18} /> }
  ];

  const completion = user.profileCompletion || 60;

  return (
    <aside className="sidebar-wrapper card">
      {/* Campus Adda Identity Strip */}
      <div style={{ display: 'flex', justifyContent: 'center', paddingBottom: '12px', marginBottom: '12px', borderBottom: '1px solid var(--border-light)' }}>
        <Link to="/dashboard" aria-label="Campus Adda">
          <BrandLogo size="sm" showTagline />
        </Link>
      </div>

      {/* Student Profile Overview Card */}
      <div className="sidebar-profile-card">
        <Link to="/profile" className="sidebar-avatar-wrapper" title="View My Profile">
          <UserAvatar
            src={user.profilePicture}
            name={user.fullName}
            size={72}
            className="sidebar-avatar"
          />
        </Link>
        <h4 className="sidebar-name">{user.fullName}</h4>
        <span className="sidebar-usn">{user.usn || user.email}</span>
        <span className="sidebar-dept">{user.department}</span>

        {/* Animated Profile Completion Indicator */}
        <div className="sidebar-completion-box">
          <div className="completion-header">
            <span>Profile Completion</span>
            <span className="completion-pct">{completion}%</span>
          </div>
          <div className="progress-bar-bg">
            <motion.div
              className="progress-bar-fill"
              initial={{ width: 0 }}
              animate={{ width: `${completion}%` }}
              transition={{ duration: 0.9, ease: APPLE_EASE }}
            />
          </div>
        </div>
      </div>

      <div className="sidebar-divider" />

      <div className="sidebar-section-label">Personal Workspace</div>

      {/* Personal & Secondary Navigation (no duplicate top-nav items) */}
      <nav className="sidebar-nav" aria-label="Personal Workspace">
        {workspaceItems.map((item) => {
          const active =
            item.path === '/profile'
              ? location.pathname === '/profile'
              : location.pathname.startsWith(item.path);

          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={`sidebar-link ${active ? 'active' : ''}`}
            >
              {active && (
                <motion.span
                  layoutId="sidebar-active-pill"
                  className="sidebar-active-bar"
                  transition={SPRING_SNAPPY}
                />
              )}
              <span className="sidebar-link-icon">{item.icon}</span>
              <span className="sidebar-link-text">{item.label}</span>
              {item.badge && (
                <span className="sidebar-badge">{item.badge}</span>
              )}
            </NavLink>
          );
        })}

        {isAdmin && (
          <NavLink
            to="/admin"
            className={({ isActive }) => `sidebar-link admin-nav-link ${isActive ? 'active' : ''}`}
          >
            <span className="sidebar-link-icon"><Shield size={18} /></span>
            <span className="sidebar-link-text">Admin Portal</span>
          </NavLink>
        )}

        <motion.button
          type="button"
          onClick={handleLogout}
          className="sidebar-link sidebar-logout-btn"
          whileTap={{ scale: 0.98 }}
        >
          <span className="sidebar-link-icon"><LogOut size={18} /></span>
          <span className="sidebar-link-text">Sign Out</span>
        </motion.button>
      </nav>
    </aside>
  );
};

export default Sidebar;
