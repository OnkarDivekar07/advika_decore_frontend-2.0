// src/pages/Checkout/CheckoutLayout.jsx — Advika Auto Checkout shell
// See design_handoff_advika_auto/README.md, screen 6 "Checkout". Steps
// are real routes (/checkout, /checkout/review, /checkout/payment), not
// internal state, per the handoff's own build note. All draft-order /
// BuyNowFold logic below is unchanged from before the reskin — only the
// header/stepper markup is new.
import React, { useEffect, useMemo } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import Icon from '@/components/Shared/Icon';
import Seo from '@/components/Shared/Seo';
import { LanguageContext } from '@/contexts/LanguageContext';
import { useAuth } from '@/contexts/AuthContext';
import { useCart } from '@/contexts/CartContext';
import { CheckoutProvider } from '@/contexts/CheckoutContext';
import Spinner from '@/components/Shared/Spinner';

const STEPS = ['address', 'review', 'payment'];

function StepIndicator() {
  const { t } = useTranslation();
  const { pathname } = useLocation();
  const activeIndex = pathname.startsWith('/checkout/payment') ? 2 : pathname.startsWith('/checkout/review') ? 1 : 0;

  return (
    <div className="flex items-center gap-[6px] px-4 pb-[18px]">
      {STEPS.map((step, index) => {
        const isDone = index < activeIndex;
        const isActive = index === activeIndex;
        return (
          <React.Fragment key={step}>
            <div className="flex items-center gap-[6px]">
              <span
                className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold ${
                  isDone ? 'bg-advika-success text-white' : isActive ? 'bg-advika-orange text-white' : 'bg-[#2e2e2e] text-[#8b8681]'
                }`}
              >
                {isDone ? <Icon name="check" size={15} /> : index + 1}
              </span>
              <span className={`text-[12px] font-semibold ${isDone ? 'text-advika-success-bright' : isActive ? 'text-white' : 'text-advika-grey700'}`}>
                {t(`checkout.step.${step}`, step[0].toUpperCase() + step.slice(1))}
              </span>
            </div>
            {index < STEPS.length - 1 && <span className="h-px min-w-2 flex-1 bg-[#333]" />}
          </React.Fragment>
        );
      })}
    </div>
  );
}

export default function CheckoutLayout() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { isAuthenticated, isRestoring } = useAuth();
  const { items: cartItems, isSyncing, isBackend, loadError, retryLoadCart, buyNowItem } = useCart();
  // Separate, Flipkart-style Buy Now: set by the product page's Buy Now
  // button (and cleared by the cart page's "Proceed to checkout" and once
  // the order is placed). While set, checkout is for just this product —
  // the backend builds the order without the cart and leaves the cart
  // untouched after payment.
  const buyNowProductId = buyNowItem?.id;
  const buyNowQuantity = buyNowItem?.quantity;
  const buyNow = useMemo(
    () => (buyNowProductId ? { productId: buyNowProductId, quantity: buyNowQuantity } : null),
    [buyNowProductId, buyNowQuantity]
  );

  useEffect(() => {
    if (!isRestoring && !isAuthenticated) {
      navigate('/cart', { replace: true });
    }
  }, [isRestoring, isAuthenticated, navigate]);

  if (isRestoring || !isAuthenticated) return null;

  return (
    <div className="aa-shell aa-page-checkout min-h-screen bg-advika-warm-white">
      <Seo title={t('checkout.title', 'Checkout')} noindex />

      <div className="flex flex-col gap-4 bg-advika-near-black px-4 pb-4 pt-[22px]">
        <div className="flex items-center justify-between">
          <h1 className="aa-title-md text-white">{t('checkout.title', 'CHECKOUT')}</h1>
          <div className="flex items-center gap-[7px]">
            <LanguageContext.Consumer>
              {({ language, changeLanguage }) => (
                <div className="flex overflow-hidden rounded border border-advika-border-dark4">
                  {['en', 'hi', 'mr'].map((code) => (
                    <button
                      key={code}
                      type="button"
                      onClick={() => changeLanguage(code)}
                      className={`aa-mono flex h-8 min-w-[30px] items-center justify-center px-1 text-[10px] font-semibold ${
                        language === code ? 'bg-advika-orange text-white' : 'text-advika-grey600'
                      }`}
                    >
                      {t(`advika.header.lang${code === 'en' ? 'En' : code === 'hi' ? 'Hi' : 'Mr'}`)}
                    </button>
                  ))}
                </div>
              )}
            </LanguageContext.Consumer>
            {/* README's nav map: "the header home icon is present on all
                ten screens, including login" — Checkout.dc.html shows a
                compact home + close pair beside the language switcher. */}
            <Link to="/" aria-label={t('common.home', 'Home')} className="flex h-[34px] w-[34px] items-center justify-center text-[#e5e5e5]">
              <Icon name="home" size={20} />
            </Link>
            <Link to="/cart" aria-label={t('common.close', 'Close')} className="flex h-[34px] w-[34px] items-center justify-center text-[#e5e5e5]">
              <Icon name="close" size={21} />
            </Link>
          </div>
        </div>
      </div>
      <div className="bg-advika-near-black">
        <StepIndicator />
      </div>

      {/* Checkout bills the ACCOUNT cart on the backend, so nothing below may
          run until the guest cart has actually been merged into it — while
          signed in but still in guest mode (the merge is about to start /
          running) we wait, and if the merge failed we stop here instead of
          billing a different cart from the one the customer was looking at. */}
      {loadError && !buyNow ? (
        <div className="flex flex-col items-center gap-4 px-6 py-16 text-center" data-testid="checkout-cart-sync-error">
          <p className="text-advika-grey700">{t('checkout.cartSyncFailed', "We couldn't update your cart. Please check your cart before checking out.")}</p>
          <div className="flex gap-3">
            <button type="button" onClick={() => retryLoadCart()} className="h-11 border border-advika-grey400 px-5 text-[13px] font-semibold text-advika-chrome">
              {t('buttons.retry', 'Retry')}
            </button>
            <button type="button" onClick={() => navigate('/cart')} className="h-11 bg-advika-orange px-6 text-[13px] font-bold text-white">
              {t('cart.title', 'Your Cart')}
            </button>
          </div>
        </div>
      ) : isSyncing || (!isBackend && !loadError) ? (
        <div className="flex justify-center py-24" data-testid="checkout-cart-syncing">
          <Spinner size={40} />
        </div>
      ) : (
      <CheckoutProvider buyNow={buyNow}>
          {!buyNow && cartItems.length === 0 ? (
            <div className="flex flex-col items-center gap-4 px-6 py-16 text-center">
              <p className="text-advika-grey700">{t('checkout.emptyCart', "Your cart is empty — there's nothing to check out.")}</p>
              <button type="button" onClick={() => navigate('/cart')} className="h-11 bg-advika-orange px-6 text-[13px] font-bold text-white">
                {t('cart.title', 'Your Cart')}
              </button>
            </div>
          ) : (
            <div className="px-4 py-4">
              <Outlet />
            </div>
          )}
      </CheckoutProvider>
      )}
    </div>
  );
}
