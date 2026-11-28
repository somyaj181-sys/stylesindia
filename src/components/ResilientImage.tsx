import React, { useState } from 'react';

interface ResilientImageProps {
  src?: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
}

export const ResilientImage: React.FC<ResilientImageProps> = ({
  src,
  alt,
  className = '',
  fallbackLabel,
}) => {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-[#F2EFEA] text-[#68625A] p-6 text-center select-none ${className}`}
        role="img"
        aria-label={alt}
      >
        <svg
          width="36"
          height="36"
          viewBox="0 0 36 36"
          fill="none"
          aria-hidden="true"
          className="mb-3 text-[#9B7A3E] opacity-75"
        >
          <path
            d="M18 4L30 18L18 32L6 18L18 4Z"
            stroke="currentColor"
            strokeWidth="1.25"
          />
          <circle cx="18" cy="18" r="4" stroke="currentColor" strokeWidth="1.25" />
        </svg>
        <span className="font-editorial text-lg text-[#1A1816] leading-snug">
          {fallbackLabel || alt}
        </span>
        <span className="text-xs text-[#68625A] mt-1">StylesIndia Atelier</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
};
