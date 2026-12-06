import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  Home,
  Users,
  Flame,
  HelpCircle,
  FolderGit2,
  Briefcase,
  MessageSquare,
  User
} from 'lucide-react';
import { Dock, DockIcon, DockItem, DockLabel } from '@/components/core/dock';

export function AppleStyleDock() {
  const { isAuthenticated } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [isSmallScreen, setIsSmallScreen] = useState(
    typeof window !== 'undefined' ? window.innerWidth <= 520 : false
  );

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 520px)');
    const onChange = (e) => setIsSmallScreen(e.matches);
    setIsSmallScreen(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  if (!isAuthenticated) {
    return null;
  }

  // Hide only on auth pages
  const isAuthPage = ['/login', '/register', '/forgot-password'].includes(location.pathname);
  if (isAuthPage) return null;

  const currentPath = location.pathname;

  const data = [
    {
      title: 'Home',
      icon: <Home />,
      path: '/dashboard',
      isActive: currentPath === '/dashboard'
    },
    {
      title: 'Explore Students',
      icon: <Users />,
      path: '/explore',
      isActive: currentPath.startsWith('/explore')
    },
    {
      title: 'Community Feed',
      icon: <Flame />,
      path: '/feed',
      isActive: currentPath.startsWith('/feed') || currentPath.startsWith('/posts')
    },
    {
      title: 'Discussions',
      icon: <HelpCircle />,
      path: '/discussions',
      isActive: currentPath.startsWith('/discussions')
    },
    {
      title: 'Projects',
      icon: <FolderGit2 />,
      path: '/projects',
      isActive: currentPath.startsWith('/projects')
    },
    {
      title: 'Opportunities',
      icon: <Briefcase />,
      path: '/opportunities',
      isActive: currentPath.startsWith('/opportunities')
    },
    {
      title: 'Messages',
      icon: <MessageSquare />,
      path: '/messages',
      isActive: currentPath.startsWith('/messages')
    },
    {
      title: 'My Profile',
      icon: <User />,
      path: '/profile',
      isActive: currentPath === '/profile' || currentPath.startsWith('/profile/')
    }
  ];

  return (
    <div className="apple-dock-fixed-wrapper">
      <Dock
        magnification={isSmallScreen ? 46 : 64}
        distance={isSmallScreen ? 90 : 130}
        baseSize={isSmallScreen ? 36 : 44}
      >
        {data.map((item) => (
          <DockItem
            key={item.path}
            isActive={item.isActive}
            onClick={() => navigate(item.path)}
            ariaLabel={item.title}
          >
            <DockLabel>{item.title}</DockLabel>
            <DockIcon>{item.icon}</DockIcon>
          </DockItem>
        ))}
      </Dock>
    </div>
  );
}

export const FloatingDockNav = AppleStyleDock;
export default AppleStyleDock;
