import React from 'react';
import { Zap } from 'lucide-react';

interface LogoProps {
  size?: 'sm' | 'md' | 'lg';
  showText?: boolean;
}

export const Logo: React.FC<LogoProps> = ({ size = 'md', showText = true }) => {
  const sizes = {
    sm: { icon: 20, text: 'text-lg' },
    md: { icon: 28, text: 'text-2xl' },
    lg: { icon: 40, text: 'text-4xl' },
  };

  return (
    <div className="flex items-center gap-2">
      <div className="relative">
        <div className="absolute inset-0 bg-primary/20 blur-xl rounded-full" />
        <div className="relative bg-gradient-to-br from-primary to-secondary p-2 rounded-lg">
          <Zap size={sizes[size].icon} className="text-background" fill="currentColor" />
        </div>
      </div>
      {showText && (
        <span className={`${sizes[size].text} tracking-tight bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent`}>
          PixelForge
        </span>
      )}
    </div>
  );
};
