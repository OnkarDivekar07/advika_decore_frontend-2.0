// src/components/Home/BestSellersSlideshow.jsx — photo slideshow shown
// under the "Best Sellers" title on the home page, above the product cards.
//
// To add a slide: drop a .webp into /public/banners and add a line to
// BEST_SELLER_SLIDES below. Order here = order on screen. One slide shows
// as a still photo (no dots, no timer).
import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

// eslint-disable-next-line react-refresh/only-export-components -- shared with its test
export const BEST_SELLER_SLIDES = [
  { id: 'bestsellers-1', imageUrl: '/banners/bestsellers-1.webp' },
  { id: 'bestsellers-2', imageUrl: '/banners/bestsellers-2.webp' },
  // Landscape photo — shown whole (fit) so the sides of the lights are not cut off.
  { id: 'bestsellers-3', imageUrl: '/banners/bestsellers-3.webp', fit: 'contain' },
  { id: 'bestsellers-4', imageUrl: '/banners/bestsellers-4.webp', fit: 'contain' },
  { id: 'bestsellers-5', imageUrl: '/banners/bestsellers-5.webp', fit: 'contain' },
  { id: 'bestsellers-6', imageUrl: '/banners/bestsellers-6.webp', fit: 'contain' },
  { id: 'bestsellers-7', imageUrl: '/banners/bestsellers-7.webp', fit: 'contain' },
];

export const BEST_SELLER_SLIDE_INTERVAL_MS = 3000;

function prefersReducedMotion() {
  return typeof window !== 'undefined' && window.matchMedia
    ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
    : false;
}

export default function BestSellersSlideshow({ slides = BEST_SELLER_SLIDES }) {
  const { t } = useTranslation();
  const [current, setCurrent] = useState(0);

  // Keeps changing every 3 s — hovering or tapping does NOT pause it.
  // Restarts on every slide change, so after a dot tap the chosen slide
  // still gets its full 3 seconds.
  useEffect(() => {
    if (slides.length < 2 || prefersReducedMotion()) return undefined;
    const timer = setTimeout(() => setCurrent((prev) => (prev + 1) % slides.length), BEST_SELLER_SLIDE_INTERVAL_MS);
    return () => clearTimeout(timer);
  }, [current, slides.length]);

  if (slides.length === 0) return null;

  return (
    <div
      className="relative mb-4 aspect-square w-full overflow-hidden bg-advika-off-white"
      aria-roledescription="carousel"
      aria-label={t('advika.landing.bestSellers', 'Best sellers')}
      data-testid="landing-best-sellers-slideshow"
    >
      {slides.map((slide, idx) => (
        <img
          key={slide.id}
          src={slide.imageUrl}
          alt=""
          className={`absolute inset-0 h-full w-full ${slide.fit === 'contain' ? 'bg-white object-contain' : 'object-cover'} transition-opacity duration-[1200ms] ease-in-out motion-reduce:transition-none ${
            idx === current ? 'opacity-100' : 'opacity-0'
          }`}
          loading="lazy"
          decoding="async"
          data-testid="landing-best-sellers-slide"
          data-active={idx === current ? 'true' : 'false'}
        />
      ))}

      {slides.length > 1 && (
        <div className="absolute inset-x-0 bottom-3 flex justify-center gap-2">
          {slides.map((slide, idx) => (
            <button
              key={slide.id}
              type="button"
              onClick={() => setCurrent(idx)}
              aria-label={t('advika.landing.heroSlide', 'Show photo {{n}}', { n: idx + 1 })}
              aria-current={idx === current ? 'true' : undefined}
              className={`h-2 rounded-full shadow transition-all ${idx === current ? 'w-6 bg-advika-orange' : 'w-2 bg-white/80'}`}
            />
          ))}
        </div>
      )}
    </div>
  );
}
