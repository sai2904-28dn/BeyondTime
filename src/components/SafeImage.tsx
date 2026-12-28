import {useState} from 'react';
import {Clock} from 'lucide-react';

interface SafeImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
}

export function SafeImage({
  src,
  alt,
  className = '',
  fallbackLabel = 'BeyondTime',
}: SafeImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center bg-[#111C2E] text-[#9AAAC0] ${className}`}
      >
        <Clock className="w-8 h-8 mb-2 text-[#56C8F5]" strokeWidth={1.5} />
        <span className="text-xs font-medium tracking-wide text-[#F5F8FC]">
          {fallbackLabel}
        </span>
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
}
