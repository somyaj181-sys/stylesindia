import React, { useMemo, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import {
  AppView,
  CustomerProfile,
  Product,
  ProductCategory,
} from '../types';
import { STUDIO_IMAGES } from '../data/seedProducts';
import { ProductCard } from '../components/ProductCard';
import { ResilientImage } from '../components/ResilientImage';
import { getPersonalizedRecommendations } from '../lib/recommendations';

interface HomeViewProps {
  products: Product[];
  profile: CustomerProfile | null;
  wishlistIds: string[];
  onSelectProduct: (product: Product) => void;
  onToggleWishlist: (productId: string) => void;
  onNavigate: (view: AppView) => void;
  onSelectCategory: (category: ProductCategory | 'All' | 'New Arrivals' | 'Best Sellers') => void;
}

type ShowcaseTab = 'new' | 'trending' | 'bestsellers';

const FEATURED_COLLECTIONS: {
  title: string;
  subtitle: string;
  category: ProductCategory;
  image: string;
}[] = [
  {
    title: 'Suits & Dress Materials',
    subtitle: 'Hand-embroidered Chanderi and resham ensembles',
    category: 'Suits and Dress Materials',
    image: STUDIO_IMAGES.chanderiSuit,
  },
  {
    title: 'Heritage Silk Sarees',
    subtitle: 'Pit-loom Banarasi Katan and pure mulberry drapes',
    category: 'Sarees',
    image: STUDIO_IMAGES.banarasiSaree,
  },
  {
    title: 'Artisan Kurtis',
    subtitle: 'Bagru block-printed Mulmul cotton for everyday ease',
    category: 'Kurtis',
    image: STUDIO_IMAGES.blockprintKurti,
  },
];

const TESTIMONIALS = [
  {
    quote:
      'I usually hesitate ordering Chanderi suits online because bust and waist sizing varies across weavers. Entering my optional garment measurements pointed me straight to size M with a pastel organza dupatta that matched the embroidery exactly.',
    author: 'Ananya Deshmukh',
    context: 'Architect, Pune · Ordered Zoya Chanderi Suit & Gulab Dupatta',
  },
  {
    quote:
      'Before StylesIndia, I returned nearly half of my festive outfits due to tight sleeves or unavailable sizes. Seeing only in-stock options tailored to my regular-fit preference saved hours of browsing.',
    author: 'Meera Nair',
    context: 'Product Manager, Bengaluru · Ordered Aaradhya Sage Suit Set',
  },
  {
    quote:
      'Every listing clearly states fabric weave, care instructions, and actual garment inches rather than vague labels. The Banarasi Katan drape arrived with the exact antique zari tone shown in the studio lookbook.',
    author: 'Ritika Malhotra',
    context: 'Educator, New Delhi · Ordered Kashi Crimson Banarasi Saree',
  },
];

export const HomeView: React.FC<HomeViewProps> = ({
  products,
  profile,
  wishlistIds,
  onSelectProduct,
  onToggleWishlist,
  onNavigate,
  onSelectCategory,
}) => {
  const [activeTab, setActiveTab] = useState<ShowcaseTab>('new');

  const showcasedProducts = useMemo(() => {
    const published = products.filter((p) => p.isPublished);
    if (activeTab === 'new') {
      return published.filter((p) => p.isNewArrival).slice(0, 6);
    }
    if (activeTab === 'trending') {
      return published.filter((p) => p.isTrending).slice(0, 6);
    }
    return published.filter((p) => p.isBestSeller).slice(0, 6);
  }, [products, activeTab]);

  const hasSavedPreferences = Boolean(
    profile &&
      (profile.preferredSize ||
        profile.favouriteColours.length > 0 ||
        profile.preferredOccasions.length > 0 ||
        profile.bustInches > 0)
  );

  const personalizedPreview = useMemo(() => {
    if (!hasSavedPreferences) return [];
    return getPersonalizedRecommendations(products, profile, null, 3).all;
  }, [products, profile, hasSavedPreferences]);

  return (
    <div className="space-y-24">
      {/* Section 1: Storefront Hero Campaign */}
      <section className="max-w-[1360px] mx-auto px-5 sm:px-8 pt-6 sm:pt-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch bg-white border border-[#E6E2DC]">
          <div className="lg:col-span-5 p-8 sm:p-12 lg:p-14 flex flex-col justify-between gap-8">
            <div className="space-y-5">
              <p className="text-xs tracking-[0.16em] text-[#68625A]">
                Autumn & Festive Edit · Jaipur & Varanasi Looms
              </p>
              <h1
                className="font-editorial text-[clamp(2.35rem,3.8vw,3.65rem)] font-medium leading-[1.08] text-[#1A1816]"
                style={{ textWrap: 'balance' }}
              >
                Indian couture tailored to your natural proportions.
              </h1>
              <p className="text-[15px] text-[#68625A] leading-relaxed max-w-md">
                Explore hand-embroidered Chanderi suits, Banarasi silks, and artisan block-printed kurtis. Share optional garment measurements to surface in-stock styles and matching dupattas crafted for your fit.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                type="button"
                onClick={() => onSelectCategory('All')}
                className="inline-flex items-center gap-2.5 px-6 py-3.5 text-sm font-medium bg-[#7A1F2B] text-white hover:bg-[#5E1620] transition-colors whitespace-nowrap"
              >
                Explore Collection
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('personalize')}
                className="px-5 py-3.5 text-sm font-medium text-[#1A1816] border border-[#E6E2DC] bg-[#FAF9F7] hover:border-[#1A1816] transition-colors whitespace-nowrap"
              >
                {hasSavedPreferences ? 'Edit Fit Profile' : 'Personalize Your Fit'}
              </button>
            </div>
          </div>

          <div className="lg:col-span-7 relative min-h-[340px] lg:min-h-[540px] bg-[#F2EFEA]">
            <ResilientImage
              src={STUDIO_IMAGES.heroCampaign}
              alt="Model wearing hand-embroidered pastel blush Chanderi silk suit in a sunlit sandstone courtyard"
              fallbackLabel="StylesIndia Festive Campaign"
              className="w-full h-full object-cover object-center lg:absolute lg:inset-0"
            />
          </div>
        </div>
      </section>

      {/* Section 2: Curated Arrivals, Trending & Best Sellers */}
      <section className="max-w-[1360px] mx-auto px-5 sm:px-8 space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-[#E6E2DC] pb-6">
          <div className="space-y-2">
            <p className="text-xs tracking-[0.14em] text-[#68625A]">Curated Catalogue</p>
            <h2 className="font-editorial text-3xl sm:text-4xl font-medium text-[#1A1816]">
              Seasonal Highlights
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <div
              role="tablist"
              aria-label="Product highlights"
              className="inline-flex items-center bg-[#F2EFEA] p-1 border border-[#E6E2DC]"
            >
              {(
                [
                  { id: 'new', label: 'New Arrivals' },
                  { id: 'trending', label: 'Trending' },
                  { id: 'bestsellers', label: 'Best Sellers' },
                ] as { id: ShowcaseTab; label: string }[]
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={activeTab === tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-4 py-2 text-xs font-medium transition-colors whitespace-nowrap ${
                    activeTab === tab.id
                      ? 'bg-white text-[#1A1816] shadow-xs'
                      : 'text-[#68625A] hover:text-[#1A1816]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => onSelectCategory('All')}
              className="text-sm font-medium text-[#1A1816] underline underline-offset-4 hover:text-[#7A1F2B] whitespace-nowrap"
            >
              View All ({products.filter((p) => p.isPublished).length})
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
          {showcasedProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              isWishlisted={wishlistIds.includes(product.id)}
              onSelect={onSelectProduct}
              onToggleWishlist={onToggleWishlist}
            />
          ))}
        </div>
      </section>

      {/* Section 3: Featured Collections */}
      <section className="max-w-[1360px] mx-auto px-5 sm:px-8 space-y-8">
        <div className="flex items-end justify-between gap-4 border-b border-[#E6E2DC] pb-5">
          <div className="space-y-1.5">
            <p className="text-xs tracking-[0.14em] text-[#68625A]">Shop by Craft</p>
            <h2 className="font-editorial text-3xl sm:text-4xl font-medium text-[#1A1816]">
              Featured Collections
            </h2>
          </div>
          <div className="hidden sm:flex items-center gap-6 text-sm text-[#68625A]">
            <button
              type="button"
              onClick={() => onSelectCategory('Dresses')}
              className="hover:text-[#1A1816] underline-offset-4 hover:underline"
            >
              Dresses
            </button>
            <button
              type="button"
              onClick={() => onSelectCategory('Dupattas')}
              className="hover:text-[#1A1816] underline-offset-4 hover:underline"
            >
              Dupattas
            </button>
            <button
              type="button"
              onClick={() => onSelectCategory("Women's Ethnic Wear")}
              className="hover:text-[#1A1816] underline-offset-4 hover:underline"
            >
              Ethnic Ensembles
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
          {FEATURED_COLLECTIONS.map((col) => (
            <button
              key={col.category}
              type="button"
              onClick={() => onSelectCategory(col.category)}
              className="group relative aspect-[3/4] overflow-hidden bg-[#F2EFEA] text-left focus-visible:outline-2 focus-visible:outline-[#7A1F2B]"
            >
              <ResilientImage
                src={col.image}
                alt={col.title}
                fallbackLabel={col.title}
                className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-6 sm:p-7 text-white space-y-1.5">
                <h3 className="font-editorial text-2xl sm:text-[26px] font-medium leading-tight">
                  {col.title}
                </h3>
                <p className="text-xs sm:text-sm text-white/85 leading-relaxed">
                  {col.subtitle}
                </p>
                <span className="inline-flex items-center gap-1.5 pt-2 text-xs font-medium tracking-wide underline underline-offset-4">
                  Browse Category
                  <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Section 4: Personalized Shopping Introduction + Attributable Testimonials */}
      <section className="max-w-[1360px] mx-auto px-5 sm:px-8 space-y-14">
        <div className="bg-[#F2EFEA] border border-[#E6E2DC] p-8 sm:p-12 lg:p-14 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-5">
            <p className="text-xs tracking-[0.14em] text-[#68625A]">
              Consent-Based Personalization
            </p>
            <h2
              className="font-editorial text-3xl sm:text-4xl font-medium text-[#1A1816] leading-tight"
              style={{ textWrap: 'balance' }}
            >
              Recommendations built from garment dimensions and real stock, never guesswork.
            </h2>
            <p className="text-[15px] text-[#68625A] leading-relaxed max-w-2xl">
              Optional bust, waist, hip, preferred fit, and favourite colour shades help StylesIndia pair embroidered suits with matching dupattas and filter out unavailable sizes before you fall in love with a piece. Height and weight alone never dictate your size—your actual garment ease and preferences always come first.
            </p>
            <div className="flex flex-wrap items-center gap-6 pt-2 text-xs text-[#68625A]">
              <span>100% optional fields</span>
              <span aria-hidden="true">·</span>
              <span>Edit or delete anytime</span>
              <span aria-hidden="true">·</span>
              <span>Only in-stock sizes recommended</span>
            </div>
          </div>

          <div className="lg:col-span-5 flex flex-col sm:flex-row lg:flex-col items-start lg:items-end justify-center gap-4">
            <button
              type="button"
              onClick={() => onNavigate('personalize')}
              className="px-6 py-3.5 text-sm font-medium bg-[#7A1F2B] text-white hover:bg-[#5E1620] transition-colors whitespace-nowrap"
            >
              {hasSavedPreferences
                ? 'View Your Personalized Matches'
                : 'Start Your Fit & Style Profile'}
            </button>
            <p className="text-xs text-[#68625A] lg:text-right max-w-xs">
              Takes under two minutes. Skip any measurement you prefer not to share.
            </p>
          </div>
        </div>

        {/* Personalized Picks if profile already configured */}
        {personalizedPreview.length > 0 && (
          <div className="space-y-6">
            <div className="flex items-end justify-between border-b border-[#E6E2DC] pb-4">
              <div>
                <p className="text-xs tracking-[0.14em] text-[#7A1F2B]">
                  Matched to Your Saved Profile
                </p>
                <h3 className="font-editorial text-2xl sm:text-3xl font-medium text-[#1A1816] mt-1">
                  Recommended in Your Size & Palette
                </h3>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('personalize')}
                className="text-xs font-medium text-[#1A1816] underline underline-offset-4 hover:text-[#7A1F2B]"
              >
                Refine Preferences
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {personalizedPreview.map((rec) => (
                <ProductCard
                  key={rec.product.id}
                  product={rec.product}
                  isWishlisted={wishlistIds.includes(rec.product.id)}
                  onSelect={onSelectProduct}
                  onToggleWishlist={onToggleWishlist}
                  matchReason={rec.reasons.join(' · ')}
                />
              ))}
            </div>
          </div>
        )}

        {/* Attributable Customer Testimonials adjacent to the personalization claim */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pt-2">
          {TESTIMONIALS.map((item) => (
            <blockquote
              key={item.author}
              className="bg-white border border-[#E6E2DC] p-7 flex flex-col justify-between gap-6"
            >
              <p className="text-sm text-[#1A1816] leading-relaxed">
                “{item.quote}”
              </p>
              <footer className="border-t border-[#E6E2DC] pt-4">
                <p className="text-sm font-semibold text-[#1A1816]">{item.author}</p>
                <p className="text-xs text-[#68625A] mt-0.5">{item.context}</p>
              </footer>
            </blockquote>
          ))}
        </div>
      </section>
    </div>
  );
};
