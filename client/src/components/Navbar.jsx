import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { useAuth } from '../context/AuthContext';
import { useNotifications } from '../context/NotificationContext';
import {
  Menu, X, Bell, MessageSquare, User as UserIcon,
  LogOut, Shield, ChevronDown, Check, Settings, Users, Megaphone
} from 'lucide-react';
import BrandLogo from './BrandLogo';
import { resolveNotificationLink } from '../utils/notificationHelper';
import UserAvatar from './UserAvatar';
import { AnimatedDropdown, APPLE_EASE, SPRING_SNAPPY } from './motion/MotionSystem';

const Navbar = () => {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const { unreadCount, notifications, markAllAsRead, markAsRead } = useNotifications();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const [notifDropdownOpen, setNotifDropdownOpen] = useState(false);

  const navigate = useNavigate();
  const location = useLocation();

  const userMenuRef = useRef(null);
  const notifMenuRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target)) {
        setUserDropdownOpen(false);
      }
      if (notifMenuRef.current && !notifMenuRef.current.contains(e.target)) {
        setNotifDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    setMobileMenuOpen(false);
    setUserDropdownOpen(false);
    setNotifDropdownOpen(false);
  }, [location.pathname]);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  // Primary campus modules in Top Navbar
  const navLinks = [
    ...(isAuthenticated ? [{ label: 'Home', path: '/dashboard', matchPrefix: '/dashboard' }] : []),
    { label: 'Feed', path: '/feed', matchPrefix: ['/feed', '/posts'] },
    { label: 'Explore', path: '/explore', matchPrefix: '/explore' },
    { label: 'Discussions', path: '/discussions', matchPrefix: '/discussions' },
    { label: 'Projects', path: '/projects', matchPrefix: '/projects' },
    { label: 'Opportunities', path: '/opportunities', matchPrefix: '/opportunities' },
    { label: 'Events', path: '/events', matchPrefix: '/events' }
  ];

  const isLinkActive = (link) => {
    if (Array.isArray(link.matchPrefix)) {
      return link.matchPrefix.some((p) => location.pathname.startsWith(p));
    }
    return location.pathname.startsWith(link.matchPrefix);
  };

  // Mobile drawer provides complete navigation across all primary & secondary routes
  const mobileExtendedLinks = [
    { label: 'Home', path: '/dashboard' },
    { label: 'Community Feed', path: '/feed' },
    { label: 'Explore Students', path: '/explore' },
    { label: 'Discussions', path: '/discussions' },
    { label: 'Projects', path: '/projects' },
    { label: 'Opportunities', path: '/opportunities' },
    { label: 'Events', path: '/events' },
    { label: 'My Network', path: '/connections' },
    { label: 'Messages', path: '/messages' },
    { label: 'Notifications', path: '/notifications' },
    { label: 'Announcements', path: '/announcements' },
    { label: 'My Profile', path: '/profile' },
    { label: 'Settings', path: '/settings' }
  ];

  return (
    <header className="navbar-wrapper">
      <div className="navbar-container">
        {/* Brand Logo & Name */}
        <Link to={isAuthenticated ? '/dashboard' : '/'} className="navbar-brand" aria-label="Campus Adda Home">
          <BrandLogo size="md" showTagline />
        </Link>

        {/* Desktop Primary Navigation Links with sliding active indicator */}
        <nav className="desktop-nav" aria-label="Primary Navigation">
          {navLinks.map((link) => {
            const active = isLinkActive(link);
            return (
              <Link
                key={link.path}
                to={link.path}
                className={`nav-link ${active ? 'active' : ''}`}
              >
                <span>{link.label}</span>
                {active && (
                  <motion.span
                    layoutId="navbar-active-underline"
                    className="nav-active-underline"
                    transition={SPRING_SNAPPY}
                  />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Right Action Items */}
        <div className="nav-actions">
          {isAuthenticated ? (
            <>
              {/* Messages Shortcut */}
              <motion.div whileHover={{ scale: 1.06 }} whileTap={{ scale: 0.94 }}>
                <Link
                  to="/messages"
                  className={`icon-btn ${location.pathname.startsWith('/messages') ? 'active' : ''}`}
                  title="Messages"
                >
                  <MessageSquare size={20} />
                </Link>
              </motion.div>

              {/* Notifications Dropdown */}
              <div className="dropdown-wrapper" ref={notifMenuRef}>
                <motion.button
                  type="button"
                  className={`icon-btn ${notifDropdownOpen ? 'active' : ''}`}
                  onClick={() => setNotifDropdownOpen((prev) => !prev)}
                  whileHover={{ scale: 1.06 }}
                  whileTap={{ scale: 0.94 }}
                  title="Notifications"
                >
                  <Bell size={20} />
                  {unreadCount > 0 && (
                    <motion.span
                      key={unreadCount}
                      initial={{ scale: 0.6, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={SPRING_SNAPPY}
                      className="notif-badge"
                    >
                      {unreadCount > 9 ? '9+' : unreadCount}
                    </motion.span>
                  )}
                </motion.button>

                <AnimatedDropdown isOpen={notifDropdownOpen} className="notif-dropdown">
                  <div className="notif-header">
                    <span>Notifications ({unreadCount} new)</span>
                    {unreadCount > 0 && (
                      <button type="button" className="mark-read-btn" onClick={markAllAsRead}>
                        <Check size={14} /> Mark all read
                      </button>
                    )}
                  </div>
                  <div className="notif-list">
                    {notifications.length === 0 ? (
                      <div className="notif-empty">No notifications yet</div>
                    ) : (
                      notifications.slice(0, 5).map((n) => (
                        <div
                          key={n._id}
                          className={`notif-item ${!n.read ? 'unread' : ''}`}
                          onClick={() => {
                            markAsRead(n._id);
                            const target = resolveNotificationLink(n);
                            navigate(target);
                            setNotifDropdownOpen(false);
                          }}
                        >
                          <p className="notif-msg">{n.message}</p>
                          <span className="notif-time">
                            {new Date(n.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>
                      ))
                    )}
                  </div>
                  <Link
                    to="/notifications"
                    className="notif-footer-link"
                    onClick={() => setNotifDropdownOpen(false)}
                  >
                    View all notifications
                  </Link>
                </AnimatedDropdown>
              </div>

              {/* User Profile Dropdown */}
              <div className="dropdown-wrapper" ref={userMenuRef}>
                <motion.button
                  type="button"
                  className="user-btn"
                  onClick={() => setUserDropdownOpen((prev) => !prev)}
                  whileTap={{ scale: 0.97 }}
                >
                  <UserAvatar
                    src={user.profilePicture}
                    name={user.fullName}
                    size={32}
                  />
                  <span className="user-name">{user.fullName.split(' ')[0]}</span>
                  <ChevronDown
                    size={15}
                    style={{
                      transform: userDropdownOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                      transition: 'transform 0.2s ease'
                    }}
                  />
                </motion.button>

                <AnimatedDropdown isOpen={userDropdownOpen} className="user-dropdown">
                  <div className="user-dropdown-info">
                    <strong>{user.fullName}</strong>
                    <span className="user-subtext">{user.usn || user.email}</span>
                    <span className="user-dept">{user.department}</span>
                  </div>
                  <div className="dropdown-divider" />
                  <Link to="/profile" className="dropdown-link">
                    <UserIcon size={15} /> My Profile
                  </Link>
                  <Link to="/connections" className="dropdown-link">
                    <Users size={15} /> My Network
                  </Link>
                  <Link to="/announcements" className="dropdown-link">
                    <Megaphone size={15} /> Announcements
                  </Link>
                  {isAdmin && (
                    <Link to="/admin" className="dropdown-link admin-link">
                      <Shield size={15} /> Admin Portal
                    </Link>
                  )}
                  <Link to="/settings" className="dropdown-link">
                    <Settings size={15} /> Settings
                  </Link>
                  <div className="dropdown-divider" />
                  <button type="button" onClick={handleLogout} className="dropdown-link logout-btn">
                    <LogOut size={15} /> Sign Out
                  </button>
                </AnimatedDropdown>
              </div>
            </>
          ) : (
            <div className="auth-btns">
              <Link to="/login" className="btn btn-outline-primary btn-sm">
                Log In
              </Link>
              <Link to="/register" className="btn btn-primary btn-sm">
                Join Campus Adda
              </Link>
            </div>
          )}

          {/* Mobile Hamburger Toggle */}
          <motion.button
            type="button"
            className="mobile-toggle"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            whileTap={{ scale: 0.92 }}
            aria-label="Toggle Menu"
          >
            {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </motion.button>
        </div>
      </div>

      {/* Animated Mobile Drawer Menu (only secondary/additional items not in bottom bar) */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            className="mobile-drawer"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.22, ease: APPLE_EASE }}
            style={{ overflow: 'hidden' }}
          >
            <nav className="mobile-nav">
              {isAuthenticated ? (
                <>
                  {mobileExtendedLinks.map((link) => (
                    <Link
                      key={link.path}
                      to={link.path}
                      className={`mobile-nav-link ${location.pathname.startsWith(link.path) ? 'active' : ''}`}
                    >
                      {link.label}
                    </Link>
                  ))}
                  {isAdmin && (
                    <Link to="/admin" className="mobile-nav-link admin-link">
                      <Shield size={16} /> Admin Portal
                    </Link>
                  )}
                  <button type="button" onClick={handleLogout} className="mobile-nav-link logout-btn">
                    <LogOut size={16} /> Sign Out
                  </button>
                </>
              ) : (
                <>
                  <Link to="/feed" className="mobile-nav-link">Feed</Link>
                  <Link to="/explore" className="mobile-nav-link">Explore Students</Link>
                  <Link to="/discussions" className="mobile-nav-link">Discussions</Link>
                  <Link to="/projects" className="mobile-nav-link">Projects</Link>
                  <Link to="/opportunities" className="mobile-nav-link">Opportunities</Link>
                  <Link to="/events" className="mobile-nav-link">Events</Link>
                  <div className="mobile-auth-btns">
                    <Link to="/login" className="btn btn-outline-primary">Log In</Link>
                    <Link to="/register" className="btn btn-primary">Join Campus Adda</Link>
                  </div>
                </>
              )}
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};

export default Navbar;
