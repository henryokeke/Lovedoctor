import React from 'react';
import { Heart } from 'lucide-react';

interface BrandWordmarkProps {
  className?: string;
  heartClassName?: string;
}

export const BrandWordmark: React.FC<BrandWordmarkProps> = ({
  className = 'text-xl md:text-2xl',
  heartClassName = 'w-4 h-4 md:w-[18px] md:h-[18px]',
}) => {
  return (
    <span
      className={`inline-flex items-center gap-1.5 font-serif font-semibold tracking-[0.14em] uppercase whitespace-nowrap shrink-0 ${className}`}
    >
      <span>LOVE</span>
      <Heart
        aria-hidden="true"
        className={`text-[#C81E2B] fill-[#C81E2B] shrink-0 -translate-y-[0.5px] ${heartClassName}`}
      />
      <span>CLINIC</span>
    </span>
  );
};
