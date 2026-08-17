import React, { useState } from 'react';

interface CountryFlagProps {
  countryCode?: string;
  country?: string;
  flagEmoji?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl';
  className?: string;
  rounded?: 'sm' | 'md' | 'lg' | 'xl' | '2xl' | 'full';
  showShadow?: boolean;
}

export const CountryFlag: React.FC<CountryFlagProps> = ({
  countryCode = '',
  country = '',
  flagEmoji = '',
  size = 'md',
  className = '',
  rounded = 'lg',
  showShadow = true,
}) => {
  const [hasImgError, setHasImgError] = useState<boolean>(false);

  const cleanCode = (countryCode || '').toLowerCase().trim();

  // Normalize special/custom codes
  const normalizedCode = cleanCode === 'un' || cleanCode === 'global' || cleanCode === 'shared' ? 'un' : cleanCode;

  // Size dimensions for flag image
  const sizeStyles: Record<string, { container: string; img: string; text: string }> = {
    xs: { container: 'w-4 h-3', img: 'w-4 h-3', text: 'text-xs' },
    sm: { container: 'w-5 h-3.5', img: 'w-5 h-3.5', text: 'text-sm' },
    md: { container: 'w-7 h-5', img: 'w-7 h-5', text: 'text-lg' },
    lg: { container: 'w-10 h-7', img: 'w-10 h-7', text: 'text-2xl' },
    xl: { container: 'w-14 h-10', img: 'w-14 h-10', text: 'text-3xl' },
    '2xl': { container: 'w-16 h-11', img: 'w-16 h-11', text: 'text-4xl' },
  };

  const currentSize = sizeStyles[size] || sizeStyles.md;

  const roundedClasses: Record<string, string> = {
    sm: 'rounded-xs',
    md: 'rounded-sm',
    lg: 'rounded-md',
    xl: 'rounded-lg',
    '2xl': 'rounded-xl',
    full: 'rounded-full',
  };

  const currentRounded = roundedClasses[rounded] || 'rounded-md';

  if (!cleanCode || cleanCode === 'un' || cleanCode === 'world' || hasImgError) {
    return (
      <span
        className={`inline-flex items-center justify-center select-none ${currentSize.text} ${className}`}
        role="img"
        aria-label={country || 'Country flag'}
      >
        {flagEmoji || '🌐'}
      </span>
    );
  }

  // URL for flagcdn (high-res SVG / PNG)
  const flagUrl = `https://flagcdn.com/w80/${normalizedCode}.png`;
  const flagSrcSet = `https://flagcdn.com/w80/${normalizedCode}.png 1x, https://flagcdn.com/w160/${normalizedCode}.png 2x`;

  return (
    <span
      className={`inline-flex items-center justify-center shrink-0 overflow-hidden select-none border border-slate-300/80 dark:border-slate-600/80 bg-slate-100 dark:bg-slate-800 ${
        showShadow ? 'shadow-xs' : ''
      } ${currentSize.container} ${currentRounded} ${className}`}
      title={country || cleanCode.toUpperCase()}
    >
      <img
        src={flagUrl}
        srcSet={flagSrcSet}
        alt={country ? `${country} Flag` : cleanCode.toUpperCase()}
        loading="lazy"
        onError={() => setHasImgError(true)}
        className={`w-full h-full object-cover ${currentRounded}`}
      />
    </span>
  );
};
