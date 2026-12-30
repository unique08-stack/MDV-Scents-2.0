import { useState } from 'react';
import { Sparkles, Footprints } from 'lucide-react';

interface ResilientImageProps {
  src: string;
  alt: string;
  className?: string;
  category?: 'fragrance' | 'footwear';
  darkFallback?: boolean;
  loading?: 'lazy' | 'eager';
}

export function ResilientImage({
  src,
  alt,
  className = 'w-full h-full object-cover',
  category = 'fragrance',
  darkFallback = false,
  loading = 'lazy',
}: ResilientImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center p-6 text-center select-none ${
          darkFallback
            ? 'bg-gradient-to-br from-[#231f1a] to-[#141210] text-[#B7AFA2]'
            : 'bg-gradient-to-br from-[#E6DFD4] to-[#D8CFC1] text-[#5A5248]'
        } ${className}`}
        role="img"
        aria-label={alt}
      >
        {category === 'footwear' ? (
          <Footprints className="w-7 h-7 stroke-[1.2] mb-2 opacity-60" aria-hidden="true" />
        ) : (
          <Sparkles className="w-7 h-7 stroke-[1.2] mb-2 opacity-60" aria-hidden="true" />
        )}
        <span className="font-serif text-base tracking-wide">{alt}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={loading}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
