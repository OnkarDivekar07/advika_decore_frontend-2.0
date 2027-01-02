// src/pages/Home/HomePage.jsx — Advika Auto Landing
// See design_handoff_advika_auto/README.md, screen 1 "Landing".
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import Icon from '@/components/Shared/Icon';
import Seo from '@/components/Shared/Seo';
import AdvikaHeader from '@/components/Layout/AdvikaHeader';
import SlideMenu from '@/components/Layout/SlideMenu';
import AdvikaFooter from '@/components/Layout/AdvikaFooter';
import LanguageModal from '@/components/Layout/LanguageModal';
import { LandingStickyBar } from '@/components/Layout/StickyBar';
import HomeHero from '@/components/Home/HomeHero';
import BestSellersSlideshow from '@/components/Home/BestSellersSlideshow';
import AdvikaProductCard from '@/components/Product/AdvikaProductCard';
import { fetchProducts } from '@/services/productsService';
import { handleError } from '@/utils/errorHandler';
import { useSiteContent } from '@/hooks/useSiteContent';
import { useBrandPhone } from '@/hooks/useBrandPhone';
import { VEHICLE_CLASSES, CATEGORIES } from '@/config/advikaAuto';
import { SITE_DESCRIPTION } from '@/seo/siteConfig';

// `contentKey` is the admin-editable SiteContent row (backend
// 2.0/prisma/schema.prisma) this ticker item reads from; `i18nKey` is the
// existing static translation used as a fallback until that loads (or if
// it's never been set) — see useSiteContent.js.
const TICKER_ITEMS = [
  { i18nKey: 'advika.ticker.cod', contentKey: 'ticker.cod' },
  { i18nKey: 'advika.ticker.shipping', contentKey: 'ticker.shipping' },
  { i18nKey: 'advika.ticker.delivery', contentKey: 'ticker.delivery' },
];

export default function HomePage() {
  const { t, i18n } = useTranslation();
  const { getText } = useSiteContent();
  const { tel: BRAND_PHONE_TEL } = useBrandPhone();
  const [menuOpen, setMenuOpen] = useState(false);
  const [langModalOpen, setLangModalOpen] = useState(false);
  const [bestSellers, setBestSellers] = useState([]);
  const [loadingProducts, setLoadingProducts] = useState(true);

  useEffect(() => {
    if (!localStorage.getItem('preferredLanguage')) {
      const timer = setTimeout(() => setLangModalOpen(true), 800);
      return () => clearTimeout(timer);
    }
    return undefined;
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const { items } = await fetchProducts({
          limit: 8,
          isBestSeller: true,
          sort: 'createdAt',
          order: 'desc',
        });
        if (!cancelled) setBestSellers(items);
      } catch (err) {
        if (!cancelled) handleError(err, "Couldn't load best sellers.");
      } finally {
        if (!cancelled) setLoadingProducts(false);
      }
    })();
    return () => { cancelled = true; };
  }, []);

  const isDevanagari = ['hi', 'mr'].includes(i18n.language);
  const bestSellersWords = t('advika.landing.bestSellers', 'Best sellers')
    .split(' ')
    .map((w, i) => (isDevanagari || i === 0 ? w : w.charAt(0).toUpperCase() + w.slice(1)));
  const featureCategory = CATEGORIES.find((c) => c.feature);
  const gridCategories = CATEGORIES.filter((c) => !c.feature);

  return (
    <div className="aa-shell min-h-screen bg-white">
      <Seo canonicalPath="/" description={SITE_DESCRIPTION} />

      {/* Announcement ticker */}
      <div className="overflow-hidden border-b border-advika-border-dark bg-[#0d0d0d] py-[9px]">
        <div className="aa-ticker-track inline-flex whitespace-nowrap" style={{ gap: 16 }}>
          {[...TICKER_ITEMS, ...TICKER_ITEMS].map((item, idx) => (
            <span key={idx} className="aa-label inline-flex items-center gap-4 text-[10.5px] text-[#e5e5e5]" data-testid="landing-ticker-item">
              {getText(item.contentKey, i18n.language, t(item.i18nKey))}
              <span className="text-advika-orange">◆</span>
            </span>
          ))}
        </div>
      </div>

      <AdvikaHeader variant="hamburger" menuOpen={menuOpen} onToggleMenu={() => setMenuOpen((v) => !v)} />
      <SlideMenu open={menuOpen} onClose={() => setMenuOpen(false)} />

      <main id="main-content" tabIndex={-1}>
        {/* Hero — rotating truck photos behind real text (see HomeHero.jsx) */}
        <HomeHero />

        {/* Best sellers — right under the hero. Title styled as a heavy
            italic "// Best Sellers": last word orange, two slashes in front,
            two-colour underline, black "See all" pill. */}
        <section className="bg-white px-4 pb-[22px] pt-[26px]" data-testid="landing-best-sellers">
          <div className="mb-5 flex items-center justify-between gap-3">
            <div className="flex flex-col gap-[6px]">
              <h2
                className={`flex items-center gap-[10px] font-archivoBlack text-[30px] leading-none tracking-[-0.01em] text-[#171717] ${isDevanagari ? '' : 'italic'}`}
                data-testid="landing-best-sellers-title"
              >
                <span className="flex shrink-0 gap-[3px]" aria-hidden="true">
                  <span className="h-[30px] w-[6px] -skew-x-[22deg] bg-advika-orange" />
                  <span className="h-[30px] w-[6px] -skew-x-[22deg] bg-[#171717]" />
                </span>
                <span>
                  {bestSellersWords.slice(0, -1).join(' ')}
                  {bestSellersWords.length > 1 ? ' ' : ''}
                  <span className="text-advika-orange">{bestSellersWords[bestSellersWords.length - 1]}</span>
                </span>
              </h2>
              <span className="ml-[22px] flex h-[3px] w-[150px]" aria-hidden="true">
                <span className="h-full w-1/2 bg-advika-orange" />
                <span className="h-full w-1/2 bg-[#171717]" />
              </span>
            </div>
            <Link
              to="/products"
              className="shrink-0 rounded-full bg-[#171717] px-4 py-2 text-[12px] font-semibold text-white"
              data-testid="landing-best-sellers-see-all"
            >
              {t('advika.landing.seeAll', 'See all')} →
            </Link>
          </div>
          <BestSellersSlideshow />
          <div className="grid grid-cols-2 gap-3" aria-busy={loadingProducts}>
            {loadingProducts
              ? Array.from({ length: 4 }).map((_, i) => <div key={i} className="skeleton aspect-[3/4]" />)
              : bestSellers.length > 0
                ? bestSellers.map((p) => <AdvikaProductCard key={p.id} product={p} />)
                : (
                  <p className="col-span-full py-8 text-center text-sm text-advika-grey700">
                    {t('homepage.noProducts', 'No products in this category.')}
                  </p>
                )}
          </div>
        </section>

        {/* Shop by category */}
        <section className="flex flex-col gap-4 bg-advika-warm-white px-4 pb-[34px] pt-[30px]">
          <div className="flex items-end justify-between gap-3">
            <h2 className="aa-section-title text-advika-chrome">{t('advika.landing.categoryTitle', 'Shop by category')}</h2>
            <Link to="/products" className="text-[11px] font-semibold text-advika-orange-dark">
              {t('advika.landing.seeAll', 'See all')} →
            </Link>
          </div>

          {featureCategory && (
            <Link
              to={`/products?category=${encodeURIComponent(featureCategory.label)}`}
              className="relative flex min-h-[240px] flex-col justify-end overflow-hidden"
              data-testid={`landing-category-${featureCategory.id}`}
              style={{
                backgroundImage:
                  'linear-gradient(180deg,#1f4e73 0%,#4b7fa3 55%,#2b2b2b 100%), repeating-linear-gradient(120deg, rgba(255,255,255,.05) 0 10px, rgba(0,0,0,.05) 10px 20px)',
              }}
            >
              <div
                className="absolute inset-0"
                style={{ backgroundImage: 'linear-gradient(180deg, rgba(0,0,0,0) 26%, rgba(0,0,0,.82) 100%)' }}
              />
              {/* [ LIT TRUCK PHOTO ] placeholder */}
              <div className="relative z-10 flex flex-col gap-[9px] p-4">
                <span className="h-[3px] w-[34px] bg-advika-orange" />
                <span className="font-archivoBlack text-[24px] leading-none text-white">
                  {getText(`category.${featureCategory.id}.label`, i18n.language, t('advika.landing.lightsTitle', 'LIGHTS'))}
                </span>
                <p className="text-[13px] leading-[1.5] text-[#e5e5e5]">
                  {getText(`category.${featureCategory.id}.examples`, i18n.language, t('advika.landing.lightsDesc'))}
                </p>
                <div className="mt-1 flex items-center justify-between gap-3">
                  <span className="aa-mono text-[11.5px] text-advika-orange">
                    {getText(`category.${featureCategory.id}.count`, i18n.language, t('advika.landing.lightsCount', '640+ products'))}
                  </span>
                  <span className="aa-label rounded-none bg-advika-orange px-[17px] py-3 text-[12px] font-bold text-white">
                    {t('advika.landing.shopNow', 'SHOP NOW')}
                  </span>
                </div>
              </div>
            </Link>
          )}

          <div className="grid grid-cols-2 gap-[10px]">
            {gridCategories.map((cat) => {
              const examples = getText(`category.${cat.id}.examples`, i18n.language, '');
              return (
                <Link
                  key={cat.id}
                  to={`/products?category=${encodeURIComponent(cat.label)}`}
                  className="flex flex-col gap-[7px] border border-advika-border-light bg-white px-[13px] py-[14px]"
                  data-testid={`landing-category-${cat.id}`}
                >
                  <Icon name={cat.icon} size={26} className="text-advika-orange" />
                  <span className="text-[13.5px] font-bold leading-[1.25] text-advika-chrome">
                    {getText(`category.${cat.id}.label`, i18n.language, t(`advika.category.${cat.id}`))}
                  </span>
                  {/* Parentheses are presentational only — added here, not
                      part of the admin-edited text — so an admin never has
                      to type them, and nothing renders "()" empty during
                      the brief window before the content fetch resolves. */}
                  {examples && (
                    <span className="text-[10.5px] leading-[1.35] text-advika-grey550">({examples})</span>
                  )}
                  <span className="aa-mono text-[10px] text-advika-grey700">
                    {getText(`category.${cat.id}.count`, i18n.language, t(`advika.category.count.${cat.id}`))}
                  </span>
                </Link>
              );
            })}
          </div>
        </section>

        {/* Vehicle picker */}
        <section className="bg-white px-4 pb-7 pt-[26px]">
          {/* 22px — the one section header on this page that isn't the
              usual 26px (README: Landing.dc.html's vehicleTitle). */}
          <h2 className="aa-section-title mb-[15px] text-advika-chrome" style={{ fontSize: 22, lineHeight: 1.1 }} data-testid="landing-vehicle-picker-title">
            {getText('vehiclePicker.title', i18n.language, t('advika.landing.vehiclePickerTitle', 'What do you drive?'))}
          </h2>
          <div className="grid grid-cols-2 gap-[10px]">
            {VEHICLE_CLASSES.map((cls) => (
              <Link
                key={cls.id}
                to={`/vehicle/${cls.id}`}
                className="flex min-h-[104px] flex-col items-center justify-center gap-[7px] border border-advika-border-light bg-advika-off-white px-[13px] py-[14px] text-center"
                data-testid={`landing-vehicle-class-${cls.id}`}
              >
                <Icon name={cls.icon} size={cls.iconSize} className="text-advika-orange" />
                <span className="text-[15px] font-bold leading-[1.2] text-advika-chrome">
                  {getText(`vehicleClass.${cls.id}.label`, i18n.language, t(`advika.vehicleClass.${cls.id}`))}
                </span>
                <span className="text-[10.5px] leading-[1.4] text-advika-grey700">
                  {getText(`vehicleClass.${cls.id}.examples`, i18n.language, t(`advika.vehicleClass.examples.${cls.id}`))}
                </span>
              </Link>
            ))}
          </div>
        </section>

        <AdvikaFooter />
      </main>

      <LandingStickyBar />
      <LanguageModal isOpen={langModalOpen} onClose={() => setLangModalOpen(false)} />
      {/* Kept for a11y/SEO parity with any crawler expecting a tel: escape hatch even before JS interaction. */}
      <a href={BRAND_PHONE_TEL} className="sr-only">{t('advika.footer.contactUs', 'Contact us')}</a>
    </div>
  );
}
