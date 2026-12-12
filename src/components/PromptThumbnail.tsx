import React, { useState, useEffect, useRef } from 'react';
import { ImageOff } from 'lucide-react';

interface PromptThumbnailProps {
  images: string[];
  alt: string;
}

export const PromptThumbnail: React.FC<PromptThumbnailProps> = ({ images, alt }) => {
  const [visibleIdx, setVisibleIdx] = useState(0);
  const [loadedMap, setLoadedMap] = useState<Record<string, boolean>>({});
  const [errorMap, setErrorMap] = useState<Record<string, boolean>>({});
  const imgRefs = useRef<Record<number, HTMLImageElement | null>>({});

  const safeIdx = images.length > 0 ? visibleIdx % images.length : 0;
  const activeUrl = images[safeIdx] ?? '';
  const isActiveLoaded = Boolean(activeUrl && loadedMap[activeUrl]);
  const isActiveError = Boolean(activeUrl && errorMap[activeUrl]);

  // Immediately mark already-cached or synchronous data-URL images as loaded
  useEffect(() => {
    images.forEach((url, idx) => {
      const el = imgRefs.current[idx];
      if (el && el.complete && el.naturalWidth > 0) {
        setLoadedMap((prev) => (prev[url] ? prev : { ...prev, [url]: true }));
      }
    });
  }, [images]);

  // Gentle auto-cycle for multi-image prompts
  useEffect(() => {
    if (images.length <= 1) return;
    const timer = window.setInterval(() => {
      setVisibleIdx((prev) => (prev + 1) % images.length);
    }, 4200);
    return () => window.clearInterval(timer);
  }, [images.length]);

  useEffect(() => {
    setVisibleIdx(0);
  }, [images[0]]);

  if (images.length === 0 || isActiveError) {
    return (
      <div className="absolute inset-0 flex flex-col items-center justify-center bg-zinc-900/90 text-zinc-500 gap-2 p-4">
        <ImageOff className="w-7 h-7 opacity-60" />
        <span className="text-[11px] font-semibold text-zinc-500 text-center">No preview available</span>
      </div>
    );
  }

  return (
    <>
      {/* Loading placeholder sits BEHIND the image, never covering a loaded image */}
      {!isActiveLoaded && (
        <div
          aria-hidden="true"
          className="absolute inset-0 animate-shimmer-bg z-0"
        />
      )}

      {/* Subtle ambient blurred backdrop so any aspect ratio blends naturally */}
      {isActiveLoaded && (
        <img
          src={activeUrl}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 w-full h-full object-cover blur-2xl scale-110 opacity-30 pointer-events-none select-none z-0"
        />
      )}

      {images.map((url, idx) => {
        const isCurrent = idx === safeIdx;
        const isDataUri = url.startsWith('data:');
        return (
          <img
            key={`${idx}-${url.slice(0, 32)}`}
            ref={(el) => {
              imgRefs.current[idx] = el;
              if (el && el.complete && el.naturalWidth > 0 && !loadedMap[url]) {
                setLoadedMap((prev) => ({ ...prev, [url]: true }));
              }
            }}
            src={url}
            alt={alt}
            loading={isDataUri ? 'eager' : 'lazy'}
            decoding="async"
            onLoad={() => setLoadedMap((prev) => (prev[url] ? prev : { ...prev, [url]: true }))}
            onError={() => setErrorMap((prev) => (prev[url] ? prev : { ...prev, [url]: true }))}
            className={`absolute inset-0 w-full h-full object-cover object-top transition-opacity duration-500 z-[1] ${
              isCurrent ? 'opacity-100' : 'opacity-0 pointer-events-none'
            }`}
          />
        );
      })}

      {/* Multi-image indicator dots */}
      {images.length > 1 && (
        <div className="absolute bottom-11 left-1/2 -translate-x-1/2 flex gap-1.5 z-20 pointer-events-none">
          {images.map((_, i) => (
            <span
              key={i}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                i === safeIdx ? 'bg-white w-4' : 'bg-white/40 w-1.5'
              }`}
            />
          ))}
        </div>
      )}
    </>
  );
};
