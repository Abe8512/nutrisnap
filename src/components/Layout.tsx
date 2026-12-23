
import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import Header from './Header';
import Footer from './Footer';

interface LayoutProps {
  children: React.ReactNode;
  className?: string;
  withHeader?: boolean;
  withFooter?: boolean;
  withPadding?: boolean;
}

const Layout: React.FC<LayoutProps> = ({
  children,
  className,
  withHeader = true,
  withFooter = true,
  withPadding = true,
}) => {
  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-background to-secondary/40">
      <main
        className={cn(
          "flex-1 flex flex-col",
          withPadding && "px-4 pt-6 pb-24", // Added padding at the bottom for the navigation
          className
        )}
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={window.location.pathname}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.3, ease: "easeInOut" }}
            className="w-full max-w-screen-md mx-auto flex-1"
          >
            {children}
          </motion.div>
        </AnimatePresence>
      </main>

      {withHeader && <Header />}
      {withFooter && <Footer />}
    </div>
  );
};

export default Layout;
