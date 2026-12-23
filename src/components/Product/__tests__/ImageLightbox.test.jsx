import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import '@/i18n/index';
import ImageLightbox from '@/components/Product/ImageLightbox';

const IMAGES = ['https://cdn.example/1.webp', 'https://cdn.example/2.webp', 'https://cdn.example/3.webp'];
const shown = () => screen.getByTestId('product-image-lightbox-image').getAttribute('src');
const counter = () => screen.getByTestId('product-image-lightbox-counter').textContent;

describe('ImageLightbox', () => {
  it('opens on the tapped photo and steps with the arrow buttons', () => {
    render(<ImageLightbox images={IMAGES} startIndex={1} onClose={vi.fn()} />);
    expect(shown()).toBe(IMAGES[1]);
    expect(counter()).toBe('2 / 3');

    fireEvent.click(screen.getByTestId('product-image-lightbox-next'));
    expect(shown()).toBe(IMAGES[2]);
    // No "next" on the last photo.
    expect(screen.queryByTestId('product-image-lightbox-next')).not.toBeInTheDocument();

    fireEvent.click(screen.getByTestId('product-image-lightbox-prev'));
    fireEvent.click(screen.getByTestId('product-image-lightbox-prev'));
    expect(shown()).toBe(IMAGES[0]);
    expect(screen.queryByTestId('product-image-lightbox-prev')).not.toBeInTheDocument();
  });

  it('swipes left for the next photo and right for the previous one', () => {
    render(<ImageLightbox images={IMAGES} startIndex={0} onClose={vi.fn()} />);
    const dialog = screen.getByTestId('product-image-lightbox');

    fireEvent.touchStart(dialog, { touches: [{ clientX: 300 }] });
    fireEvent.touchEnd(dialog, { changedTouches: [{ clientX: 150 }] });
    expect(shown()).toBe(IMAGES[1]);

    fireEvent.touchStart(dialog, { touches: [{ clientX: 100 }] });
    fireEvent.touchEnd(dialog, { changedTouches: [{ clientX: 260 }] });
    expect(shown()).toBe(IMAGES[0]);

    // A tiny movement is a tap, not a swipe.
    fireEvent.touchStart(dialog, { touches: [{ clientX: 100 }] });
    fireEvent.touchEnd(dialog, { changedTouches: [{ clientX: 80 }] });
    expect(shown()).toBe(IMAGES[0]);
  });

  it('supports the keyboard and reports the last photo on close', () => {
    const onClose = vi.fn();
    render(<ImageLightbox images={IMAGES} startIndex={0} onClose={onClose} />);

    fireEvent.keyDown(document, { key: 'ArrowRight' });
    expect(shown()).toBe(IMAGES[1]);
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(onClose).toHaveBeenCalledWith(1);
  });

  it('locks page scrolling while open and restores it on close', () => {
    const { unmount } = render(<ImageLightbox images={IMAGES} onClose={vi.fn()} />);
    expect(document.body.style.overflow).toBe('hidden');
    unmount();
    expect(document.body.style.overflow).toBe('');
  });

  it('closes with the close button', () => {
    const onClose = vi.fn();
    render(<ImageLightbox images={IMAGES} startIndex={2} onClose={onClose} />);
    fireEvent.click(screen.getByTestId('product-image-lightbox-close'));
    expect(onClose).toHaveBeenCalledWith(2);
  });
});
