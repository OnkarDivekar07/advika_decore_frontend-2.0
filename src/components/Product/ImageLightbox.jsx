// src/components/Product/ImageLightbox.jsx
//
// Full-screen photo viewer for the product page: opened by tapping the big
// product photo. Swipe left/right (touch), arrow buttons, or the keyboard
// (← → to move, Esc to close) step through every uploaded photo.
import React, { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import Icon from '@/components/Shared/Icon';

// Minimum horizontal finger travel (px) that counts as a swipe rather than
// a tap or a slightly wobbly vertical scroll.
const SWIPE_THRESHOLD = 50;

export default function ImageLightbox({ images, startIndex = 0, onClose }) {
  const { t } = useTranslation();
  const [index, setIndex] = useState(startIndex);
  const touchStartX = useRef(null);
  const closeRef = useRef(null);
  const count = images.length;

  const goPrev = () => setIndex((i) => Math.max(0, i - 1));
  const goNext = () => setIndex((i) => Math.min(count - 1, i + 1));

  // Keyboard controls + stop the page behind from scrolling while open.
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose(index);
      else if (e.key === 'ArrowLeft') setIndex((i) => Math.max(0, i - 1));
      else if (e.key === 'ArrowRight') setIndex((i) => Math.min(count - 1, i + 1));
    };
    document.addEventListener('keydown', onKey);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = previousOverflow;
    };
  }, [count, index, onClose]);

  useEffect(() => {
    closeRef.current?.focus();
  }, []);

  const onTouchStart = (e) => {
    touchStartX.current = e.touches[0].clientX;
  };
  const onTouchEnd = (e) => {
    if (touchStartX.current == null) return;
    const dx = e.changedTouches[0].clientX - touchStartX.current;
    touchStartX.current = null;
    if (dx <= -SWIPE_THRESHOLD) goNext();
    else if (dx >= SWIPE_THRESHOLD) goPrev();
  };

  if (count === 0) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t('productDetail.photoViewer', 'Product photos')}
      data-testid="product-image-lightbox"
      className="fixed inset-0 z-[100] flex flex-col bg-black"
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
    >
      <div className="flex items-center justify-between px-4 py-3 text-white">
        <span className="aa-mono text-[13px]" data-testid="product-image-lightbox-counter">
          {index + 1} / {count}
        </span>
        <button
          ref={closeRef}
          type="button"
          onClick={() => onClose(index)}
          aria-label={t('common.close', 'Close')}
          data-testid="product-image-lightbox-close"
          className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10"
        >
          <Icon name="close" size={22} />
        </button>
      </div>

      <div className="relative flex flex-1 items-center justify-center overflow-hidden">
        <img
          src={images[index]}
          alt={t('productDetail.photoN', 'Photo {{n}}', { n: index + 1 })}
          className="max-h-full max-w-full select-none object-contain"
          draggable={false}
          data-testid="product-image-lightbox-image"
        />
        {index > 0 && (
          <button
            type="button"
            onClick={goPrev}
            aria-label={t('productDetail.previousPhoto', 'Previous photo')}
            data-testid="product-image-lightbox-prev"
            className="absolute left-2 flex h-11 w-11 items-center justify-center rounded-full bg-white/15 text-white"
          >
            <Icon name="chevron_left" size={28} />
          </button>
        )}
        {index < count - 1 && (
          <button
            type="button"
            onClick={goNext}
            aria-label={t('productDetail.nextPhoto', 'Next photo')}
            data-testid="product-image-lightbox-next"
            className="absolute right-2 flex h-11 w-11 items-center justify-center rounded-full bg-white/15 text-white"
          >
            <Icon name="chevron_right" size={28} />
          </button>
        )}
      </div>

      {count > 1 && (
        <div className="flex justify-center gap-2 py-4" aria-hidden="true">
          {images.map((src, i) => (
            <span
              key={`${i}-${src}`}
              className={`h-2 w-2 rounded-full ${i === index ? 'bg-advika-orange' : 'bg-white/30'}`}
            />
          ))}
        </div>
      )}
    </div>
  );
}
