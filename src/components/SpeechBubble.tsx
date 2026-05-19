import React from 'react';
import { motion } from 'motion/react';

interface SpeechBubbleProps {
  message: string;
  position?: 'left' | 'right' | 'top' | 'bottom';
  isHorizontal?: boolean;
}

export const SpeechBubble: React.FC<SpeechBubbleProps> = ({ 
  message, 
  position = 'right',
  isHorizontal = false
}) => {
  const getPositionClasses = () => {
    switch (position) {
      case 'left': return 'right-full mr-1 top-0 -translate-y-1/2';
      case 'right': return 'left-full ml-2 top-0 -translate-y-1/2';
      case 'top': return 'bottom-full mb-2 left-1/2 -translate-x-1/2';
      case 'bottom': return 'top-full mt-2 left-1/2 -translate-x-1/2';
      default: return 'left-full ml-2 top-1/2 -translate-y-1/2';
    }
  };

  const getArrowClasses = () => {
    switch (position) {
      case 'left': return 'right-0 top-1/4 -translate-y-1/2 translate-x-full border-l-pink-300 border-t-transparent border-b-transparent border-r-transparent';
      case 'right': return 'left-0 top-1/4 -translate-y-1/2 -translate-x-full border-r-pink-300 border-t-transparent border-b-transparent border-l-transparent';
      case 'top': return 'bottom-0 left-1/2 -translate-x-1/2 translate-y-full border-t-pink-300 border-l-transparent border-r-transparent border-b-transparent';
      case 'bottom': return 'top-0 left-1/2 -translate-x-1/2 -translate-y-full border-b-pink-300 border-l-transparent border-r-transparent border-t-transparent';
      default: return 'left-0 top-1/2 -translate-y-1/2 -translate-x-full border-r-pink-300 border-t-transparent border-b-transparent border-l-transparent';
    }
  };

  const containerClasses = `relative bg-gradient-to-b from-white to-pink-50 border-2 border-pink-200 rounded-2xl px-6 py-4 shadow-[0_10px_25px_-5px_rgba(244,114,182,0.3)] flex items-center justify-center ${isHorizontal ? 'w-64 h-20' : 'w-48 h-48'}`;
  
  return (
    <div className={`absolute ${getPositionClasses()} z-50 pointer-events-none`}>
      <motion.div 
        initial={{ scale: 0.8, opacity: 0, y: 10 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        className={containerClasses}
      >
        <p className="text-base font-bold text-pink-600 whitespace-normal text-center leading-relaxed">
          {message}
        </p>
        <div className={`absolute w-0 h-0 border-8 ${getArrowClasses()}`} />
        {/* Soft inner glow */}
        <div className="absolute inset-2 border-2 border-white/50 rounded-xl pointer-events-none" />
      </motion.div>
    </div>
  );
};
