import React from 'react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, act, fireEvent } from '@testing-library/react';
import '@/i18n/index';

import BestSellersSlideshow, {
  BEST_SELLER_SLIDES,
  BEST_SELLER_SLIDE_INTERVAL_MS,
} from '@/components/Home/BestSellersSlideshow';

const activeSrc = () =>
  screen.getAllByTestId('landing-best-sellers-slide').find((img) => img.dataset.active === 'true').getAttribute('src');

const THREE = [
  { id: 'a', imageUrl: '/a.webp' },
  { id: 'b', imageUrl: '/b.webp' },
  { id: 'c', imageUrl: '/c.webp' },
];

afterEach(() => vi.useRealTimers());

describe('BestSellersSlideshow', () => {
  it('shows the capsule banner first by default', () => {
    render(<BestSellersSlideshow />);
    expect(BEST_SELLER_SLIDES[0].imageUrl).toBe('/banners/bestsellers-1.webp');
    expect(activeSrc()).toBe('/banners/bestsellers-1.webp');
  });

  it('a single slide is a still photo — no dots', () => {
    render(<BestSellersSlideshow slides={[THREE[0]]} />);
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('advances every 3 seconds and wraps around', () => {
    vi.useFakeTimers();
    render(<BestSellersSlideshow slides={THREE} />);
    expect(BEST_SELLER_SLIDE_INTERVAL_MS).toBe(3000);
    expect(activeSrc()).toBe('/a.webp');
    act(() => vi.advanceTimersByTime(3000));
    expect(activeSrc()).toBe('/b.webp');
    act(() => vi.advanceTimersByTime(3000));
    expect(activeSrc()).toBe('/c.webp');
    act(() => vi.advanceTimersByTime(3000));
    expect(activeSrc()).toBe('/a.webp');
  });

  it('keeps changing every 3 seconds even while hovered or clicked', () => {
    vi.useFakeTimers();
    render(<BestSellersSlideshow slides={THREE} />);
    const box = screen.getByTestId('landing-best-sellers-slideshow');
    fireEvent.mouseEnter(box);
    fireEvent.click(box);
    fireEvent.focus(box);
    act(() => vi.advanceTimersByTime(3000));
    expect(activeSrc()).toBe('/b.webp');
  });

  it('a dot jumps to that slide, then it carries on after 3 seconds', () => {
    vi.useFakeTimers();
    render(<BestSellersSlideshow slides={THREE} />);
    act(() => vi.advanceTimersByTime(2000));
    fireEvent.click(screen.getByRole('button', { name: 'Show photo 3' }));
    expect(activeSrc()).toBe('/c.webp');
    act(() => vi.advanceTimersByTime(2999));
    expect(activeSrc()).toBe('/c.webp');
    act(() => vi.advanceTimersByTime(1));
    expect(activeSrc()).toBe('/a.webp');
  });
});
