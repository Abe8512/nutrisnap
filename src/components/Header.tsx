
import React from 'react';
import { useLocation, Link } from 'react-router-dom';
import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';
import { GlassCard } from './ui/glass-card';
import { Home, Camera, MessageCircle, History, Settings } from 'lucide-react';

const Header: React.FC = () => {
  const location = useLocation();
  
  const navigationItems = [
    { path: '/', icon: <Home size={22} />, label: 'Home' },
    { path: '/scan', icon: <Camera size={22} />, label: 'Scan' },
    { path: '/chat', icon: <MessageCircle size={22} />, label: 'Chat' },
    { path: '/history', icon: <History size={22} />, label: 'History' },
    { path: '/settings', icon: <Settings size={22} />, label: 'Settings' },
  ];

  return (
    <header className="fixed bottom-4 left-0 right-0 z-50 px-4 w-full flex justify-center pointer-events-none">
      <GlassCard className="py-2 px-4 pointer-events-auto">
        <nav className="flex items-center justify-between space-x-1 sm:space-x-2">
          {navigationItems.map((item) => {
            const isActive = location.pathname === item.path;
            
            return (
              <Link
                key={item.path}
                to={item.path}
                className={cn(
                  "relative flex flex-col items-center justify-center p-2 rounded-lg transition-all duration-300 text-sm",
                  "hover:text-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/20",
                  isActive ? "text-primary" : "text-foreground/70"
                )}
              >
                {isActive && (
                  <motion.div
                    layoutId="navbar-indicator"
                    className="absolute inset-0 bg-primary/10 dark:bg-primary/20 rounded-lg"
                    initial={false}
                    transition={{ type: "spring", duration: 0.5 }}
                  />
                )}
                <span className="relative z-10">{item.icon}</span>
                <span className="relative z-10 text-[10px] mt-1 font-medium">
                  {item.label}
                </span>
              </Link>
            );
          })}
        </nav>
      </GlassCard>
    </header>
  );
};

export default Header;
