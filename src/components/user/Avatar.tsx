interface AvatarProps {
  src?: string | null;
  alt: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
  hasStory?: boolean;
}

const sizeMap = {
  xs: 'w-6 h-6 text-xs',
  sm: 'w-8 h-8 text-sm',
  md: 'w-10 h-10 text-base',
  lg: 'w-14 h-14 text-xl',
  xl: 'w-20 h-20 text-2xl',
};

const ringMap = {
  xs: 'ring-1',
  sm: 'ring-2',
  md: 'ring-2',
  lg: 'ring-2',
  xl: 'ring-2',
};

export function Avatar({ src, alt, size = 'md', className = '', hasStory = false }: AvatarProps) {
  const initials = alt
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  const baseClasses = `${sizeMap[size]} rounded-full object-cover shrink-0`;
  const storyRing = hasStory
    ? `${ringMap[size]} ring-offset-1 ring-pink-500`
    : '';

  if (src) {
    return (
      <img
        src={src.startsWith('/') ? `http://localhost:3001${src}` : src}
        alt={alt}
        className={`${baseClasses} ${storyRing} ${className}`}
      />
    );
  }

  return (
    <div
      className={`${baseClasses} ${storyRing} bg-gradient-to-br from-purple-400 to-pink-400 flex items-center justify-center text-white font-semibold ${className}`}
      aria-label={alt}
    >
      {initials}
    </div>
  );
}
