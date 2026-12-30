import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import i18n from '@/i18n/index';

// Uses the REAL src/config/pricing.js — COD_ENABLED is false, so the store
// is prepaid only and delivery is the Speed Post charge from the backend.
let mockMethod = 'online';
const mockSetMethod = vi.fn();
const draftOrder = {
  id: 'o1',
  subtotal: 1000,
  deliveryCharge: 810, // 5 kg to another state, GST included (backend)
  total: 1810,
  orderItems: [{ id: 'i1', quantity: 2, price: 500, product: { name: 'Seat Cover' } }],
};

vi.mock('@/contexts/AuthContext', () => ({ useAuth: () => ({ user: { phone: '9999999999' } }) }));
vi.mock('@/contexts/PricingContext', () => ({
  usePricing: () => ({ codFee: 40, freeDeliveryThreshold: 499 }),
}));
vi.mock('@/contexts/CheckoutContext', () => ({
  useCheckout: () => ({
    addresses: [],
    selectedAddressId: 'a1',
    draftOrder,
    isPlacingOrder: false,
    placeCODOrder: vi.fn(),
    payOnline: vi.fn(),
    canProceedToReview: true,
    canProceedToPayment: true,
    canPay: true,
    conflicts: null,
    refreshDraftOrder: vi.fn(),
    isRestoring: false,
    goToStep: vi.fn(),
    paymentMethod: mockMethod,
    setPaymentMethod: mockSetMethod,
  }),
}));

import PaymentPage from '@/pages/Payment/PaymentPage';

const renderPage = () =>
  render(
    <MemoryRouter>
      <PaymentPage />
    </MemoryRouter>
  );

beforeEach(async () => {
  mockMethod = 'online';
  mockSetMethod.mockReset();
  await i18n.changeLanguage('en');
});

describe('Payment step — prepaid only, Speed Post delivery', () => {
  it('offers only Pay Online — no Cash on Delivery option or COD fee text', () => {
    renderPage();
    expect(screen.getByTestId('payment-method-online')).toBeInTheDocument();
    expect(screen.queryByTestId('payment-method-cod')).not.toBeInTheDocument();
    expect(screen.queryByText(/Cash on Delivery/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/COD/)).not.toBeInTheDocument();
    expect(screen.queryByText(/Save ₹40/)).not.toBeInTheDocument();
  });

  it('shows the backend Speed Post delivery charge inside the total, with no free-delivery nudge', () => {
    renderPage();
    expect(screen.getByText('₹810')).toBeInTheDocument();
    expect(screen.getByTestId('checkout-summary-speed-post')).toHaveTextContent('India Post Speed Post · by weight · GST included');
    expect(screen.getAllByText('₹1,810').length).toBeGreaterThan(0);
    expect(screen.queryByText(/free delivery/i)).not.toBeInTheDocument();
  });

  it('switches a COD choice restored from an earlier session back to online', () => {
    mockMethod = 'cod';
    renderPage();
    expect(mockSetMethod).toHaveBeenCalledWith('online');
  });
});
