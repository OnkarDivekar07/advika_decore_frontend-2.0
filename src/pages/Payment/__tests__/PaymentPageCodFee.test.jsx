import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import '@/i18n/index';
import i18n from '@/i18n/index';
import CheckoutDarkSummary from '@/components/Checkout/CheckoutDarkSummary';

let mockMethod = 'online';
let mockCodFee = 40;
const draftOrder = {
  id: 'o1',
  subtotal: 9,
  deliveryCharge: 49,
  total: 58,
  orderItems: [{ id: 'i1', quantity: 1, price: 9, product: { name: 'Capsule Light' } }],
};

// COD is switched off on the live storefront (COD_ENABLED in
// src/config/pricing.js) but its code is kept — these tests run with it
// switched back on so that code stays covered. See PaymentPagePrepaidOnly.test.jsx
// for the switched-off behaviour.
vi.mock('@/config/pricing', async (importOriginal) => ({
  ...(await importOriginal()),
  COD_ENABLED: true,
}));
vi.mock('@/contexts/AuthContext', () => ({ useAuth: () => ({ user: { phone: '9999999999' } }) }));
vi.mock('@/contexts/PricingContext', () => ({
  usePricing: () => ({ codFee: mockCodFee, freeDeliveryThreshold: 499 }),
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
    setPaymentMethod: vi.fn(),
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
  mockCodFee = 40;
  await i18n.changeLanguage('en');
});

describe('Payment step — flat COD charge', () => {
  it('shows "Save ₹40" on Pay Online and "+₹40 COD charge" on Cash on Delivery', () => {
    renderPage();
    expect(screen.getByText('Pay Online (UPI / Card)')).toBeInTheDocument();
    expect(screen.getByText('No extra charge · Save ₹40')).toBeInTheDocument();
    expect(screen.getByText('+₹40 COD charge')).toBeInTheDocument();
  });

  it('online selected: no COD line, total stays the draft total', () => {
    renderPage();
    expect(screen.queryByTestId('checkout-summary-cod-charge')).not.toBeInTheDocument();
    expect(screen.getAllByText('₹58').length).toBeGreaterThan(0);
  });

  it('COD selected: adds a COD charge line and the cash note asks for the COD total', () => {
    mockMethod = 'cod';
    renderPage();
    const line = screen.getByTestId('checkout-summary-cod-charge');
    expect(within(line).getByText('₹40')).toBeInTheDocument();
    expect(screen.getByText('₹98')).toBeInTheDocument(); // 9 + 49 + 40
    expect(screen.getByText(/Keep ₹98 ready in cash/)).toBeInTheDocument();
  });

  it('falls back to the old wording when the backend charges no COD fee', () => {
    mockCodFee = 0;
    mockMethod = 'cod';
    renderPage();
    expect(screen.getByText('Pay when delivered')).toBeInTheDocument();
    expect(screen.queryByTestId('checkout-summary-cod-charge')).not.toBeInTheDocument();
  });
});

describe('CheckoutDarkSummary — placed COD order', () => {
  it('uses the order\'s own codFee (already in total) and never adds it twice', () => {
    render(<CheckoutDarkSummary order={{ ...draftOrder, codFee: 40, total: 98 }} codFee={40} />);
    expect(within(screen.getByTestId('checkout-summary-cod-charge')).getByText('₹40')).toBeInTheDocument();
    expect(screen.getByText('₹98')).toBeInTheDocument();
    expect(screen.queryByText('₹138')).not.toBeInTheDocument();
  });
});
