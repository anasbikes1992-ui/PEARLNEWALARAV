interface AvatarProps {
  src?: string | null;
  name?: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const sizeMap = { sm: 'h-8 w-8 text-xs', md: 'h-10 w-10 text-sm', lg: 'h-14 w-14 text-lg' };

function initials(name?: string) {
  if (!name) return '?';
  return name.split(' ').slice(0, 2).map((w) => w[0]).join('').toUpperCase();
}

export function Avatar({ src, name, size = 'md', className = '' }: AvatarProps) {
  return src ? (
    <img
      src={src}
      alt={name ?? ''}
      className={`${sizeMap[size]} rounded-full object-cover ${className}`}
    />
  ) : (
    <div
      className={`${sizeMap[size]} flex items-center justify-center rounded-full bg-[var(--color-primary)] font-medium text-white ${className}`}
    >
      {initials(name)}
    </div>
  );
}
