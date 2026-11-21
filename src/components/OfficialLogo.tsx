import React from 'react';

interface OfficialLogoProps {
  className?: string;
  size?: number;
  showShadow?: boolean;
}

export const OfficialLogo: React.FC<OfficialLogoProps> = ({
  className,
  size,
  showShadow = true
}) => {
  const sizeClass = className || (size && size <= 28 ? 'w-7 h-7' : 'w-12 h-12');

  return (
    <img
      src="/assets/aistudio/logo_2df543a2.png"
      alt="Bangladesh Legal & Human Rights Services Foundation Official Logo"
      referrerPolicy="no-referrer"
      className={`${sizeClass} object-contain rounded-full bg-white p-0.5 select-none ${showShadow ? 'drop-shadow-sm' : ''}`}
    />
  );
};
