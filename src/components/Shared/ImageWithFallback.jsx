// src/components/Shared/ImageWithFallback.jsx
//
// Drop-in replacement for a plain <img>: shows a subtle loading skeleton
// until the image decodes, and swaps to a local placeholder graphic if
// the source is missing or fails to load — so a dead product-image URL
// never shows the browser's broken-image icon.
//
// Loading state is tracked as "which src has finished loading" rather than
// a boolean reset in an effect. The old version reset isLoading to true in
// a mount effect, which runs AFTER a cached image has already fired its
// load event — so the flag stuck at true and the image pulsed (dimmed and
// brightened) forever. Nothing here ever flips a loaded image back to
// "loading" unless the src itself changes.
import React, { useEffect, useRef, useState } from 'react';

export const DEFAULT_PLACEHOLDER = '/images/placeholder.svg';

export default function ImageWithFallback({
  src,
  alt = '',
  className = '',
  placeholderSrc = DEFAULT_PLACEHOLDER,
  showSkeleton = true,
  onLoad,
  onError,
  ...rest
}) {
  const imgRef = useRef(null);
  const [currentSrc, setCurrentSrc] = useState(src || placeholderSrc);
  const [loadedSrc, setLoadedSrc] = useState(null);

  // Re-sync when the caller passes a new src (e.g. switching gallery
  // thumbnails, or navigating from one product to another). Adjusting
  // state during render (React's documented pattern) instead of in an
  // effect, so there's no window where a stale reset can land after load.
  const [prevSrc, setPrevSrc] = useState(src);
  if (src !== prevSrc) {
    setPrevSrc(src);
    setCurrentSrc(src || placeholderSrc);
  }

  // A cached image can be complete before React ever sees a load event —
  // pick that up so it never shows the skeleton at all. Only ever marks
  // an image loaded; never resets one to loading.
  useEffect(() => {
    const img = imgRef.current;
    if (img && img.complete && img.naturalWidth > 0) {
      setLoadedSrc(currentSrc);
    }
  }, [currentSrc]);

  const isLoading = Boolean(src) && currentSrc !== placeholderSrc && loadedSrc !== currentSrc;

  const handleError = (e) => {
    // Only fall back once — if the placeholder itself 404s, don't loop.
    if (currentSrc !== placeholderSrc) {
      setCurrentSrc(placeholderSrc);
    }
    onError?.(e);
  };

  const handleLoad = (e) => {
    setLoadedSrc(currentSrc);
    onLoad?.(e);
  };

  return (
    <img
      ref={imgRef}
      src={currentSrc}
      alt={alt}
      onError={handleError}
      onLoad={handleLoad}
      className={[className, showSkeleton && isLoading ? 'animate-pulse bg-gray-200' : ''].filter(Boolean).join(' ')}
      {...rest}
    />
  );
}
