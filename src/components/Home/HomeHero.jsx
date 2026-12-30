// src/components/Home/HomeHero.jsx — Landing hero with rotating photo background
//
// Real text (translatable, editable from admin Site Content via getText)
// over a cross-fading slideshow of truck photos. Photos come from the
// admin "Content → Banners" upload (GET /api/homepage/banners); until any
// are uploaded — or if that request fails — the three bundled photos in
// /public/banners are shown, so the hero never renders empty.
import React from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import Icon from '@/components/Shared/Icon';
import { useSiteContent } from '@/hooks/useSiteContent';
import { useHeroBanners } from '@/hooks/useHeroBanners';

// eslint-disable-next-line react-refresh/only-export-components -- shared with its test
export const DEFAULT_HERO_SLIDES = [
  { id: 'hero-1', imageUrl: '/banners/hero-1.webp' },
  { id: 'hero-2', imageUrl: '/banners/hero-2.webp' },
  { id: 'hero-3', imageUrl: '/banners/hero-3.webp' },
];

export const HERO_SLIDE_INTERVAL_MS = 3000;

const FEATURES = [
  { icon: 'lightbulb', key: 'featureLights', fallback: 'Premium Truck Lights' },
  { icon: 'campaign', key: 'featureHorns', fallback: 'Powerful Horns' },
  { icon: 'airline_seat_recline_normal', key: 'featureSeatCovers', fallback: 'Seat Covers' },
  { icon: 'settings', key: 'featureWiring', fallback: 'Wiring & Accessories' },
];

export default function HomeHero() {
  const { t, i18n } = useTranslation();
  const { getText } = useSiteContent();
  const { banners, current, setCurrent, pauseHandlers } = useHeroBanners({
    fallback: DEFAULT_HERO_SLIDES,
    intervalMs: HERO_SLIDE_INTERVAL_MS,
  });
  // Slanted (faux-italic) Devanagari looks wrong — Hindi/Marathi stay upright.
  const isDevanagari = i18n.language === 'hi' || i18n.language === 'mr';
  const text = (contentKey, i18nKey, fallback) => getText(contentKey, i18n.language, t(i18nKey, fallback));

  return (
    <section
      className="relative isolate flex min-h-[640px] flex-col overflow-hidden bg-[#0d0d0d] px-4 pb-14 pt-[34px]"
      aria-roledescription="carousel"
      aria-label={text('hero.eyebrow', 'advika.landing.eyebrow', 'Truck lights & accessories')}
      data-testid="landing-hero"
      {...pauseHandlers}
    >
      {/* Background photos — stacked, cross-fading via opacity. */}
      <div className="absolute inset-0 -z-20" aria-hidden="true">
        {banners.map((banner, idx) => (
          <img
            key={banner.id || banner.imageUrl}
            src={banner.imageUrl}
            alt=""
            className={`absolute inset-0 h-full w-full object-cover object-[62%_center] transition-opacity duration-[1200ms] ease-in-out motion-reduce:transition-none ${
              idx === current ? 'opacity-100' : 'opacity-0'
            }`}
            loading={idx === 0 ? 'eager' : 'lazy'}
            fetchPriority={idx === 0 ? 'high' : undefined}
            decoding="async"
            data-testid="landing-hero-slide"
            data-active={idx === current ? 'true' : 'false'}
          />
        ))}
      </div>
      {/* Shade so white text stays readable over bright sunsets. */}
      <div
        className="absolute inset-0 -z-10"
        aria-hidden="true"
        style={{
          backgroundImage:
            'linear-gradient(90deg, rgba(10,10,10,.88) 0%, rgba(10,10,10,.62) 42%, rgba(10,10,10,.12) 78%), linear-gradient(180deg, rgba(10,10,10,.55) 0%, rgba(10,10,10,0) 38%, rgba(10,10,10,0) 70%, #0d0d0d 100%)',
        }}
      />

      <div className="relative flex flex-col gap-[16px]">
        <div className="flex items-center gap-3">
          <span className="aa-label whitespace-nowrap text-[10.5px] text-advika-orange" data-testid="landing-hero-eyebrow">
            {text('hero.eyebrow', 'advika.landing.eyebrow', 'TRUCK LIGHTS & ACCESSORIES')}
          </span>
          <span className="h-px flex-1 bg-gradient-to-r from-advika-orange to-transparent" aria-hidden="true" />
        </div>

        {/* English: shrink to fit narrow phones ("EVERYTHING" is ~7.2× the
            font size wide), 50px max. Hindi/Marathi keep .aa-hero's own size. */}
        <h1
          className={`aa-hero text-white [text-shadow:0_2px_18px_rgba(0,0,0,.55)] ${isDevanagari ? '' : 'italic'}`}
          style={isDevanagari ? undefined : { fontSize: 'clamp(32px, calc((100vw - 40px) / 7.4), 50px)' }}
          data-testid="landing-hero-headline"
        >
          {text('hero.headlineLine1', 'advika.landing.headlineLine1', 'EVERYTHING')}
          <br />
          <span className="text-advika-orange">{text('hero.headlineLine2', 'advika.landing.headlineLine2', 'YOUR TRUCK')}</span>
          <br />
          {text('hero.headlineLine3', 'advika.landing.headlineLine3', 'NEEDS')}
        </h1>

        <p className="max-w-[260px] text-[14.5px] leading-[1.45] text-[#e5e5e5] [text-shadow:0_1px_8px_rgba(0,0,0,.7)]" data-testid="landing-hero-subhead">
          {text('hero.subhead', 'advika.landing.subhead')}
        </p>

        <ul className="flex flex-col gap-[11px] pt-1" data-testid="landing-hero-features">
          {FEATURES.map((f) => (
            <li key={f.key} className="flex items-center gap-3">
              <span className="flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-full border-2 border-advika-orange bg-black/30">
                <Icon name={f.icon} size={21} className="text-advika-orange" />
              </span>
              <span className="max-w-[150px] text-[14px] font-medium leading-[1.2] text-white [text-shadow:0_1px_8px_rgba(0,0,0,.7)]">
                {text(`hero.${f.key}`, `advika.landing.${f.key}`, f.fallback)}
              </span>
            </li>
          ))}
        </ul>

        <Link
          to="/products"
          className="mt-2 inline-flex h-[50px] w-fit items-center justify-center gap-[9px] rounded-md bg-advika-orange px-7 text-[15px] font-bold text-white shadow-[0_6px_20px_rgba(249,115,22,.35)]"
          data-testid="landing-hero-cta"
        >
          {t('advika.landing.cta', 'SHOP NOW')} <span aria-hidden="true">→</span>
        </Link>
      </div>

      {banners.length > 1 && (
        <div className="absolute inset-x-0 bottom-5 flex justify-center gap-2" data-testid="landing-hero-dots">
          {banners.map((banner, idx) => (
            <button
              key={banner.id || banner.imageUrl}
              type="button"
              onClick={() => setCurrent(idx)}
              aria-label={t('advika.landing.heroSlide', 'Show photo {{n}}', { n: idx + 1 })}
              aria-current={idx === current ? 'true' : undefined}
              className={`h-2 rounded-full transition-all ${idx === current ? 'w-6 bg-advika-orange' : 'w-2 bg-white/50'}`}
            />
          ))}
        </div>
      )}
    </section>
  );
}
