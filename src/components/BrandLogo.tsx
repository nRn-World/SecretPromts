import React from 'react';

interface BrandLogoProps {
  subtitle?: string;
  compact?: boolean;
  centered?: boolean;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({ subtitle, compact = false, centered = false }) => {
  return (
    <div className={`group/logo inline-flex flex-col min-w-0 select-none leading-none ${centered ? 'md:items-center md:text-center' : ''}`}>
      <div
        className={`flex items-baseline gap-0.5 uppercase tracking-[0.11em] sm:tracking-[0.16em] truncate ${
          compact ? 'text-xs' : 'text-xs sm:text-base'
        }`}
      >
        <span className="font-black text-white">Secret</span>
        <span className="font-light text-zinc-400 group-hover/logo:text-zinc-200 transition-colors">
          Prompts
        </span>
      </div>
      {subtitle && !compact && (
        <p className="hidden sm:block mt-1 text-[9px] font-semibold uppercase tracking-[0.2em] text-zinc-500 truncate">
          {subtitle}
        </p>
      )}
    </div>
  );
};
