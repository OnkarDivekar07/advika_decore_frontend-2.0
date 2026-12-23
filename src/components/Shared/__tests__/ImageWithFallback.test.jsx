import React from 'react';
import { describe, it, expect, afterEach, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import ImageWithFallback, { DEFAULT_PLACEHOLDER } from '@/components/Shared/ImageWithFallback';

const img = () => screen.getByRole('img');
const isPulsing = () => img().className.includes('animate-pulse');

afterEach(() => {
  vi.restoreAllMocks();
});

describe('ImageWithFallback', () => {
  it('pulses while loading and stops once the image loads', () => {
    render(<ImageWithFallback src="https://cdn.example/a.webp" alt="a" />);
    expect(isPulsing()).toBe(true);

    fireEvent.load(img());
    expect(isPulsing()).toBe(false);
  });

  it('never pulses an image the browser already has (cached) — the dim/brighten bug', () => {
    vi.spyOn(HTMLImageElement.prototype, 'complete', 'get').mockReturnValue(true);
    vi.spyOn(HTMLImageElement.prototype, 'naturalWidth', 'get').mockReturnValue(400);

    render(<ImageWithFallback src="https://cdn.example/cached.webp" alt="c" />);

    expect(isPulsing()).toBe(false);
  });

  it('stays settled after load even when the parent re-renders with the same src', () => {
    const { rerender } = render(<ImageWithFallback src="https://cdn.example/a.webp" alt="a" />);
    fireEvent.load(img());

    rerender(<ImageWithFallback src="https://cdn.example/a.webp" alt="a" />);

    expect(isPulsing()).toBe(false);
  });

  it('pulses again for a new src until that one loads', () => {
    const { rerender } = render(<ImageWithFallback src="https://cdn.example/a.webp" alt="a" />);
    fireEvent.load(img());

    rerender(<ImageWithFallback src="https://cdn.example/b.webp" alt="a" />);
    expect(img()).toHaveAttribute('src', 'https://cdn.example/b.webp');
    expect(isPulsing()).toBe(true);

    fireEvent.load(img());
    expect(isPulsing()).toBe(false);
  });

  it('falls back to the placeholder on error, without pulsing', () => {
    render(<ImageWithFallback src="https://cdn.example/broken.webp" alt="b" />);

    fireEvent.error(img());

    expect(img()).toHaveAttribute('src', DEFAULT_PLACEHOLDER);
    expect(isPulsing()).toBe(false);
  });

  it('shows the placeholder straight away when there is no src', () => {
    render(<ImageWithFallback src="" alt="none" />);
    expect(img()).toHaveAttribute('src', DEFAULT_PLACEHOLDER);
    expect(isPulsing()).toBe(false);
  });
});
