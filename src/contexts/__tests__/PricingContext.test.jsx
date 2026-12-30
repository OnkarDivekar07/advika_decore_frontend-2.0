import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';

// What the backend's GET /api/shipping/delivery-config now returns: Speed
// Post priced at checkout, no flat charge, no free-delivery threshold.
vi.mock('@/services/shippingService', () => ({
  getDeliveryConfig: vi.fn().mockResolvedValue({
    deliveryMethod: 'speed_post',
    deliveryChargedAtCheckout: true,
    gstIncludedInDelivery: true,
    freeDeliveryThreshold: null,
    deliveryCharge: null,
    codEnabled: false,
    codFee: 40,
  }),
}));

import { PricingProvider, usePricing } from '@/contexts/PricingContext';

describe('PricingContext — delivery priced at checkout', () => {
  it('never prices delivery in a cart preview (the backend adds Speed Post at checkout)', async () => {
    const { result } = renderHook(() => usePricing(), {
      wrapper: ({ children }) => <PricingProvider>{children}</PricingProvider>,
    });
    await waitFor(() => expect(result.current.isLoaded).toBe(true));
    expect(result.current.calculateDeliveryCharge(100)).toBe(0);
    expect(result.current.calculateDeliveryCharge(5000)).toBe(0);
  });
});
