
import React from 'react';
import { cn } from '@/lib/utils';

interface FooterProps {
  className?: string;
}

const Footer: React.FC<FooterProps> = ({ className }) => {
  return (
    <footer className={cn("py-4 px-6 text-center text-xs text-foreground/60", className)}>
      <p>NutriSnap · Estimates, not medical advice</p>
    </footer>
  );
};

export default Footer;
