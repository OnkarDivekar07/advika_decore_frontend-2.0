import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import '@/i18n/index';

const mockGetProductById = vi.fn();
vi.mock('@/services/productsService', () => ({
  getProductById: (...args) => mockGetProductById(...args),
  getRelatedProducts: vi.fn().mockResolvedValue([]),
}));
vi.mock('@/contexts/CartContext', () => ({
  useCart: () => ({ addItem: vi.fn(), setBuyNow: vi.fn(), items: [] }),
}));
vi.mock('@/contexts/WishlistContext', () => ({
  useWishlist: () => ({ isWishlisted: () => false, toggle: vi.fn() }),
}));
vi.mock('@/contexts/AuthGateContext', () => ({
  useAuthGate: () => ({ requireAuth: (fn) => fn?.() }),
}));
vi.mock('@/features/shipping/hooks/useServiceabilityCheck', () => ({
  useServiceabilityCheck: () => ({ status: 'idle', data: null, retry: vi.fn() }),
}));
vi.mock('@/hooks/useBrandPhone', () => ({
  useBrandPhone: () => ({ tel: '+910000000000', display: '00000 00000' }),
}));
vi.mock('@/components/Layout/AdvikaHeader', () => ({ default: () => null }));
vi.mock('@/components/Layout/AdvikaFooter', () => ({ default: () => null }));
vi.mock('@/components/Shared/PromiseStrip', () => ({ default: () => null }));

import ProductDetailPage from '@/pages/ProductDetail/ProductDetailPage';

const photos = (n) => Array.from({ length: n }, (_, i) => `https://cdn.example/p${i + 1}.webp`);
const product = (images) => ({
  id: 'p1',
  name: 'Capsule Light',
  price: 249,
  stock: 10,
  brand: 'Advika',
  category: ['lights'],
  description: 'desc',
  images,
});

const renderPage = () =>
  render(
    <HelmetProvider>
      <MemoryRouter initialEntries={['/product/p1']}>
        <Routes>
          <Route path="/product/:id" element={<ProductDetailPage />} />
        </Routes>
      </MemoryRouter>
    </HelmetProvider>
  );

beforeEach(() => {
  mockGetProductById.mockReset();
});

describe('product page gallery', () => {
  it.each([3, 4, 5])('shows exactly %i tiles when %i photos are uploaded', async (n) => {
    mockGetProductById.mockResolvedValue(product(photos(n)));
    renderPage();

    await screen.findByTestId('product-detail-main-image');
    expect(screen.getAllByTestId(/^product-detail-photo-\d+$/)).toHaveLength(n);
    expect(screen.getByTestId('product-detail-photo-counter')).toHaveTextContent(`1 / ${n}`);
    expect(screen.queryByText('Video')).not.toBeInTheDocument();
  });

  it('shows no tile row for a single photo', async () => {
    mockGetProductById.mockResolvedValue(product(photos(1)));
    renderPage();

    await screen.findByTestId('product-detail-main-image');
    expect(screen.queryAllByTestId(/^product-detail-photo-\d+$/)).toHaveLength(0);
  });

  it('switches the big photo from a tile and opens it full screen on tap', async () => {
    mockGetProductById.mockResolvedValue(product(photos(4)));
    renderPage();

    await screen.findByTestId('product-detail-main-image');
    fireEvent.click(screen.getByTestId('product-detail-photo-2'));
    expect(screen.getByTestId('product-detail-photo-counter')).toHaveTextContent('3 / 4');

    fireEvent.click(screen.getByTestId('product-detail-main-image'));
    expect(screen.getByTestId('product-image-lightbox-image')).toHaveAttribute('src', photos(4)[2]);
    expect(screen.getByTestId('product-image-lightbox-counter')).toHaveTextContent('3 / 4');
  });
});
