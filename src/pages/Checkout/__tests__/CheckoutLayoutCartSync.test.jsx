import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import i18n from '@/i18n/index';

// Checkout bills the ACCOUNT cart on the backend, so it must not start
// (no CheckoutProvider → no draft order) until the guest cart has really
// been merged into it, and must stop if that merge failed.
let mockCart;
const mockAddItem = vi.fn();
const mockClearBuyNow = vi.fn();
const mockRetry = vi.fn();

vi.mock('@/contexts/AuthContext', () => ({
  useAuth: () => ({ isAuthenticated: true, isRestoring: false }),
}));
vi.mock('@/contexts/CartContext', () => ({ useCart: () => mockCart }));
let mockProviderBuyNow;
vi.mock('@/contexts/CheckoutContext', () => ({
  CheckoutProvider: ({ children, buyNow }) => {
    mockProviderBuyNow = buyNow;
    return <div data-testid="checkout-provider">{children}</div>;
  },
}));

import CheckoutLayout from '@/pages/Checkout/CheckoutLayout';
import { LanguageContext } from '@/contexts/LanguageContext';

const capsule = { id: 'cap', name: 'capsule light red', price: 9, quantity: 37, stock: 80 };

const renderAt = (url) =>
  render(
    <LanguageContext.Provider value={{ language: 'en', changeLanguage: () => {} }}>
    <MemoryRouter initialEntries={[url]}>
      <Routes>
        <Route path="/checkout" element={<CheckoutLayout />}>
          <Route index element={<div data-testid="address-step" />} />
        </Route>
        <Route path="/cart" element={<div data-testid="cart-page" />} />
      </Routes>
    </MemoryRouter>
    </LanguageContext.Provider>
  );

beforeEach(async () => {
  await i18n.changeLanguage('en');
  mockAddItem.mockReset().mockResolvedValue(undefined);
  mockClearBuyNow.mockReset();
  mockRetry.mockReset();
  mockCart = {
    items: [capsule],
    isSyncing: false,
    isBackend: true,
    loadError: false,
    retryLoadCart: mockRetry,
    buyNowItem: null,
    clearBuyNow: mockClearBuyNow,
    addItem: mockAddItem,
  };
});

describe('Checkout waits for the login cart merge', () => {
  it('stops with a message (and never starts checkout) when the cart merge failed', () => {
    mockCart = { ...mockCart, loadError: true };
    renderAt('/checkout');
    expect(screen.getByTestId('checkout-cart-sync-error')).toHaveTextContent(
      "We couldn't update your cart. Please check your cart before checking out."
    );
    expect(screen.queryByTestId('checkout-provider')).not.toBeInTheDocument();
    screen.getByText('Retry').click();
    expect(mockRetry).toHaveBeenCalled();
  });

  it('waits (spinner, no checkout yet) while signed in but the guest cart is not merged yet', () => {
    mockCart = { ...mockCart, isBackend: false };
    renderAt('/checkout');
    expect(screen.getByTestId('checkout-cart-syncing')).toBeInTheDocument();
    expect(screen.queryByTestId('checkout-provider')).not.toBeInTheDocument();
  });

  it('starts checkout once the account cart is ready', () => {
    renderAt('/checkout');
    expect(screen.getByTestId('checkout-provider')).toBeInTheDocument();
    expect(screen.getByTestId('address-step')).toBeInTheDocument();
  });
});

describe('Separate Buy Now (Flipkart-style)', () => {
  const buyNowItem = { id: 'cap', name: 'capsule light red', price: 9, image: '', quantity: 10 };

  it('starts a checkout for just the Buy Now product and never touches the cart', () => {
    mockCart = { ...mockCart, buyNowItem };
    renderAt('/checkout?mode=buyNow');
    expect(screen.getByTestId('address-step')).toBeInTheDocument();
    expect(mockProviderBuyNow).toEqual({ productId: 'cap', quantity: 10 });
    expect(mockAddItem).not.toHaveBeenCalled();
    expect(mockClearBuyNow).not.toHaveBeenCalled();
  });

  it('works with an empty cart', () => {
    mockCart = { ...mockCart, items: [], buyNowItem };
    renderAt('/checkout?mode=buyNow');
    expect(screen.getByTestId('address-step')).toBeInTheDocument();
  });

  it('is not blocked by a failed cart merge (it does not use the cart)', () => {
    mockCart = { ...mockCart, loadError: true, isBackend: false, buyNowItem };
    renderAt('/checkout?mode=buyNow');
    expect(screen.queryByTestId('checkout-cart-sync-error')).not.toBeInTheDocument();
    expect(mockProviderBuyNow).toEqual({ productId: 'cap', quantity: 10 });
  });

  it('a normal cart checkout passes no Buy Now item', () => {
    renderAt('/checkout');
    expect(mockProviderBuyNow).toBeNull();
  });
});
