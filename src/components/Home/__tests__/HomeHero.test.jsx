import React from 'react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, act, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import '@/i18n/index';
import i18n from '@/i18n/index';

const mockFetchHeroBanners = vi.fn();
vi.mock('@/services/bannerService', () => ({
  fetchHeroBanners: (...args) => mockFetchHeroBanners(...args),
}));
vi.mock('@/hooks/useSiteContent', () => ({
  useSiteContent: () => ({ getText: (_key, _lang, fallback) => fallback }),
}));

import HomeHero, { DEFAULT_HERO_SLIDES, HERO_SLIDE_INTERVAL_MS } from '@/components/Home/HomeHero';

const renderHero = () =>
  render(
    <MemoryRouter>
      <HomeHero />
    </MemoryRouter>
  );

const activeSrc = () =>
  screen.getAllByTestId('landing-hero-slide').find((img) => img.dataset.active === 'true').getAttribute('src');

beforeEach(async () => {
  mockFetchHeroBanners.mockReset();
  await i18n.changeLanguage('en');
});
afterEach(() => vi.useRealTimers());

describe('HomeHero', () => {
  it('shows the headline, subhead, 4 features and a Shop Now link', async () => {
    mockFetchHeroBanners.mockResolvedValue([]);
    renderHero();
    await act(async () => {});
    expect(screen.getByTestId('landing-hero-headline')).toHaveTextContent('EVERYTHINGYOUR TRUCKNEEDS');
    expect(screen.getByText('Premium Truck Lights')).toBeInTheDocument();
    expect(screen.getByText('Powerful Horns')).toBeInTheDocument();
    expect(screen.getByText('Seat Covers')).toBeInTheDocument();
    expect(screen.getByText('Wiring & Accessories')).toBeInTheDocument();
    expect(screen.getByTestId('landing-hero-cta')).toHaveAttribute('href', '/products');
  });

  it('uses the bundled photos when no admin banners exist, rotating every 3 seconds', async () => {
    vi.useFakeTimers();
    mockFetchHeroBanners.mockResolvedValue([]);
    renderHero();
    await act(async () => {});
    expect(screen.getAllByTestId('landing-hero-slide')).toHaveLength(DEFAULT_HERO_SLIDES.length);
    expect(DEFAULT_HERO_SLIDES.map((s) => s.imageUrl)).toEqual(['/banners/hero-1.webp', '/banners/hero-2.webp', '/banners/hero-3.webp']);
    expect(activeSrc()).toBe(DEFAULT_HERO_SLIDES[0].imageUrl);
    act(() => vi.advanceTimersByTime(HERO_SLIDE_INTERVAL_MS - 10));
    expect(activeSrc()).toBe(DEFAULT_HERO_SLIDES[0].imageUrl);
    act(() => vi.advanceTimersByTime(20));
    expect(activeSrc()).toBe(DEFAULT_HERO_SLIDES[1].imageUrl);
  });

  it('switches photo when a dot is pressed', async () => {
    mockFetchHeroBanners.mockResolvedValue([]);
    renderHero();
    await act(async () => {});
    fireEvent.click(screen.getByRole('button', { name: 'Show photo 3' }));
    expect(activeSrc()).toBe(DEFAULT_HERO_SLIDES[2].imageUrl);
  });

  it('admin-uploaded banners replace the bundled photos', async () => {
    mockFetchHeroBanners.mockResolvedValue([
      { id: 'a', imageUrl: 'https://cdn.example/a.webp' },
      { id: 'b', imageUrl: 'https://cdn.example/b.webp' },
    ]);
    renderHero();
    await act(async () => {});
    const srcs = screen.getAllByTestId('landing-hero-slide').map((i) => i.getAttribute('src'));
    expect(srcs).toEqual(['https://cdn.example/a.webp', 'https://cdn.example/b.webp']);
  });

  it('does not rotate while hovered', async () => {
    vi.useFakeTimers();
    mockFetchHeroBanners.mockResolvedValue([]);
    renderHero();
    await act(async () => {});
    fireEvent.mouseEnter(screen.getByTestId('landing-hero'));
    act(() => vi.advanceTimersByTime(HERO_SLIDE_INTERVAL_MS * 2));
    expect(activeSrc()).toBe(DEFAULT_HERO_SLIDES[0].imageUrl);
  });
});
