import React from 'react';

interface MentorAvatarProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

// TODO: Owner to supply a real headshot photo (e.g. /images/mohit-jain.webp) and update AVATAR_SRC below.
const AVATAR_SRC = '/images/mohit-jain-placeholder.svg';

const SIZE_MAP = {
  sm: { px: 64, cls: 'w-16 h-16' },
  md: { px: 80, cls: 'w-16 h-16 sm:w-20 sm:h-20' },
  lg: { px: 96, cls: 'w-20 h-20 sm:w-24 sm:h-24' },
};

export function MentorAvatar({ size = 'md', className = '' }: MentorAvatarProps) {
  const cfg = SIZE_MAP[size];

  return (
    <img
      src={AVATAR_SRC}
      alt="Mohit Jain, Founder and Chief Career Counsellor at CareerWithMohit (photo placeholder — TODO: replace with verified headshot)"
      width={cfg.px}
      height={cfg.px}
      loading="lazy"
      decoding="async"
      className={`${cfg.cls} object-cover rounded-2xl shrink-0 border border-white/20 shadow-md ${className}`}
    />
  );
}
