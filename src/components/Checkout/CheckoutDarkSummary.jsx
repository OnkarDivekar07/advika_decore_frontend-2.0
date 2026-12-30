// src/components/Checkout/CheckoutDarkSummary.jsx
//
// The dark order-summary card at the foot of Checkout steps 1-3 — see
// design_handoff_advika_auto/README.md, screen 6. Same data contract as
// OrderSummaryCard (a draft or confirmed order response — everything
// here comes straight off `order`, never recomputed) just restyled;
// kept as its own component rather than editing OrderSummaryCard in
// place since that one's still used verbatim elsewhere.
import React from 'react';
import { useTranslation } from 'react-i18next';
import { formatPrice } from '@/utils/productUtils';
import { usePricing } from '@/contexts/PricingContext';
import { FREE_DELIVERY_ENABLED } from '@/config/pricing';

// `codFee` (optional): previews the flat COD charge on a draft order while
// Cash on Delivery is selected. A placed COD order already carries its own
// `order.codFee`, included in `order.total` by the backend — that always wins.
export default function CheckoutDarkSummary({ order, codFee: previewCodFee = 0 }) {
  const { t } = useTranslation();
  const { freeDeliveryThreshold } = usePricing();
  if (!order) return null;
  const items = order.orderItems ?? [];
  const subtotal = order.subtotal ?? 0;
  const deliveryCharge = order.deliveryCharge ?? 0;
  const placedCodFee = order.codFee ?? 0;
  const codFee = placedCodFee > 0 ? placedCodFee : Math.max(0, previewCodFee || 0);
  const total = (order.total ?? 0) + (placedCodFee > 0 ? 0 : codFee);

  return (
    <div className="flex flex-col gap-[14px] rounded bg-advika-near-black p-[18px]">
      <h2 className="font-archivoBlack text-[17px] text-white">{t('checkout.orderSummary', 'Order Summary')}</h2>
      <div className="flex flex-col gap-[11px]">
        {items.map((item) => (
          <div key={item.id} className="flex items-baseline justify-between gap-3 text-[12.5px] leading-[1.4] text-advika-grey400">
            <span className="truncate">
              {item.product?.name ?? t('checkout.itemFallback', 'Item')} <span className="text-advika-grey700">×{item.quantity}</span>
            </span>
            <span className="aa-mono shrink-0 whitespace-nowrap text-white">₹{formatPrice(item.price * item.quantity)}</span>
          </div>
        ))}
      </div>
      <div className="flex flex-col gap-[9px] border-t border-advika-border-dark pt-3">
        <div className="flex items-baseline justify-between text-[12.5px] text-advika-grey600">
          <span>{t('checkout.subtotal', 'Subtotal')}</span>
          <span className="aa-mono text-[13px] text-advika-grey400">₹{formatPrice(subtotal)}</span>
        </div>
        <div className="flex items-baseline justify-between">
          {deliveryCharge > 0 ? (
            <>
              <span className="text-[12.5px] text-advika-grey600">{t('advika.cartPage.shipping')}</span>
              <span className="aa-mono text-[13px] text-advika-grey400">₹{formatPrice(deliveryCharge)}</span>
            </>
          ) : (
            <>
              <span className="text-[12.5px] font-semibold text-advika-success-bright">{t('advika.cartPage.shipping')}</span>
              <span className="aa-label text-[11.5px] font-semibold text-advika-success-bright">{t('advika.cartPage.free', 'FREE')}</span>
            </>
          )}
        </div>
        {deliveryCharge > 0 && !FREE_DELIVERY_ENABLED && (
          <p className="-mt-[5px] text-[11px] text-advika-grey600" data-testid="checkout-summary-speed-post">
            {t('advika.checkout.speedPostNote', 'India Post Speed Post · by weight · GST included')}
          </p>
        )}
        {FREE_DELIVERY_ENABLED && deliveryCharge > 0 && freeDeliveryThreshold > subtotal && (
          <p className="text-[12px] font-semibold text-advika-orange">
            {t('advika.cartPage.freeDeliveryNudge', 'Add ₹{{amount}} more for free delivery', { amount: formatPrice(freeDeliveryThreshold - subtotal) })}
          </p>
        )}
        {codFee > 0 && (
          <div className="flex items-baseline justify-between" data-testid="checkout-summary-cod-charge">
            <span className="text-[12.5px] text-advika-grey600">{t('advika.checkout.codCharge', 'COD charge')}</span>
            <span className="aa-mono text-[13px] text-advika-grey400">₹{formatPrice(codFee)}</span>
          </div>
        )}
      </div>
      <div className="flex items-center justify-between border-t border-advika-border-dark pt-[11px]">
        <span className="text-[15px] font-bold text-white">{t('checkout.total', 'Total')}</span>
        <span className="aa-mono text-[19px] font-semibold text-advika-orange">₹{formatPrice(total)}</span>
      </div>
    </div>
  );
}
