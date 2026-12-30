import React, { useState } from 'react';
import { BookOpen, Heart, Image as ImageIcon, Radio, UserRound } from 'lucide-react';
import { BrandWordmark } from './BrandWordmark';

interface SafeImageProps {
  src?: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
  fallbackSubtitle?: string;
  fallbackVariant?: 'editorial' | 'portrait' | 'event' | 'radio' | 'connect';
  theme?: 'light' | 'dark';
}

export const SafeImage: React.FC<SafeImageProps> = ({
  src,
  alt,
  className = 'w-full h-full object-cover',
  fallbackTitle,
  fallbackSubtitle,
  fallbackVariant = 'editorial',
  theme = 'light',
}) => {
  const [failed, setFailed] = useState(false);

  const isRemovedGeneratedAsset = Boolean(src && src.startsWith('/src/assets/images/'));

  if (!src || isRemovedGeneratedAsset || failed) {
    const Icon =
      fallbackVariant === 'portrait'
        ? UserRound
        : fallbackVariant === 'event'
          ? ImageIcon
          : fallbackVariant === 'radio'
            ? Radio
            : fallbackVariant === 'connect'
              ? Heart
              : BookOpen;

    const isDark = theme === 'dark';

    return (
      <div
        className={`w-full h-full flex flex-col items-center justify-center p-6 text-center select-none ${
          isDark
            ? 'bg-gradient-to-br from-[#23191A] via-[#1B1415] to-[#2B1518] text-white'
            : 'bg-gradient-to-br from-[#FDF5F6] via-white to-[#FAECEE] text-[#171414]'
        }`}
        role="img"
        aria-label={alt}
      >
        <Icon
          className={`w-7 h-7 mb-3 ${isDark ? 'text-[#C81E2B]' : 'text-[#C81E2B]/55'}`}
          strokeWidth={1.35}
        />
        {fallbackTitle && (
          <p
            className={`font-serif text-lg max-w-[260px] leading-snug ${
              isDark ? 'text-white/90' : 'text-[#5C5454]'
            }`}
          >
            {fallbackTitle}
          </p>
        )}
        {fallbackSubtitle && (
          <p
            className={`mt-1.5 text-xs max-w-[240px] leading-relaxed ${
              isDark ? 'text-white/55' : 'text-[#8A8080]'
            }`}
          >
            {fallbackSubtitle}
          </p>
        )}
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

interface FounderPortraitProps {
  photoUrl?: string;
  fullName: string;
  aspectClassName?: string;
  onEditHintClick?: () => void;
}

export const FounderPortrait: React.FC<FounderPortraitProps> = ({
  photoUrl,
  fullName,
  aspectClassName = 'aspect-square',
  onEditHintClick,
}) => {
  const [failed, setFailed] = useState(false);
  const showPlaceholder = !photoUrl || failed;

  const isDefaultName =
    !fullName ||
    fullName.toLowerCase().includes('placeholder') ||
    fullName.trim().length === 0;

  const initials = isDefaultName
    ? 'PO'
    : fullName
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase() ?? '')
        .join('');

  return (
    <figure className="w-full">
      <div
        className={`relative w-full ${aspectClassName} bg-[#FDF5F6] border border-[#EDE4E5] overflow-hidden`}
      >
        {showPlaceholder ? (
          <div className="w-full h-full flex flex-col items-center justify-between p-7 text-center bg-gradient-to-b from-[#FDF5F6] via-white to-[#FAECEE]">
            <div className="w-full flex items-center justify-between text-[11px] tracking-[0.16em] uppercase text-[#8A8080]">
              <span>Founder Portrait</span>
              <BrandWordmark className="text-[11px] tracking-[0.12em]" heartClassName="w-2.5 h-2.5" />
            </div>

            <div className="flex flex-col items-center my-auto py-4">
              <div className="w-24 h-24 rounded-full border border-[#C81E2B]/30 bg-white flex items-center justify-center mb-5">
                <span className="font-serif text-3xl tracking-wider text-[#C81E2B]">
                  {initials}
                </span>
              </div>
              <p className="font-serif text-xl text-[#171414] mb-1.5">
                Portrait ready for upload
              </p>
              <p className="text-xs text-[#5C5454] max-w-[240px] leading-relaxed">
                Upload a photograph in the Admin Dashboard anytime.
              </p>
            </div>

            <div className="w-full border-t border-[#EDE4E5] pt-4">
              {onEditHintClick ? (
                <button
                  type="button"
                  onClick={onEditHintClick}
                  className="text-xs font-medium text-[#C81E2B] hover:text-[#A61621] underline underline-offset-4 transition-colors cursor-pointer"
                >
                  Upload portrait in Admin
                </button>
              ) : (
                <span className="text-[11px] text-[#8A8080]">
                  Studio portrait frame
                </span>
              )}
            </div>
          </div>
        ) : (
          <img
            src={photoUrl}
            alt={isDefaultName ? 'Founder Portrait' : fullName}
            referrerPolicy="no-referrer"
            onError={() => setFailed(true)}
            className="w-full h-full object-cover object-top"
          />
        )}
      </div>
      <figcaption className="mt-2.5 flex items-center justify-between gap-2 text-xs font-serif italic text-[#5C5454]">
        <span>
          {isDefaultName
            ? 'Founder, LOVE CLINIC.'
            : `${fullName} · Founder`}
        </span>
        {!showPlaceholder && onEditHintClick && (
          <button
            type="button"
            onClick={onEditHintClick}
            className="font-sans not-italic text-[11px] text-[#C81E2B] hover:text-[#A61621] underline underline-offset-4 shrink-0 cursor-pointer"
          >
            Change photo
          </button>
        )}
      </figcaption>
    </figure>
  );
};
