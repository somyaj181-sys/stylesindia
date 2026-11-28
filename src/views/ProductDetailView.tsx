import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Check, Heart, Ruler } from 'lucide-react';
import {
  ALL_SIZES,
  CustomerProfile,
  Product,
  SizeCode,
  formatINR,
  getAvailableSizes,
  getDiscountPercent,
} from '../types';
import {
  getPersonalizedRecommendations,
  getSimilarProducts,
  suggestSizeForProduct,
} from '../lib/recommendations';
import { ProductCard } from '../components/ProductCard';
import { ResilientImage } from '../components/ResilientImage';

interface ProductDetailViewProps {
  product: Product;
  allProducts: Product[];
  profile: CustomerProfile | null;
  wishlistIds: string[];
  onBack: () => void;
  onSelectProduct: (product: Product) => void;
  onAddToCart: (product: Product, size: SizeCode, openDrawer?: boolean) => void;
  onBuyNow: (product: Product, size: SizeCode) => void;
  onToggleWishlist: (productId: string) => void;
  onOpenPersonalizeForProduct: (product: Product) => void;
}

export const ProductDetailView: React.FC<ProductDetailViewProps> = ({
  product,
  allProducts,
  profile,
  wishlistIds,
  onBack,
  onSelectProduct,
  onAddToCart,
  onBuyNow,
  onToggleWishlist,
  onOpenPersonalizeForProduct,
}) => {
  const availableSizes = useMemo(() => getAvailableSizes(product), [product]);
  const fitSuggestion = useMemo(
    () => suggestSizeForProduct(product, profile),
    [product, profile]
  );

  const [selectedImageIdx, setSelectedImageIdx] = useState(0);
  const [selectedSize, setSelectedSize] = useState<SizeCode | ''>('');
  const [sizeError, setSizeError] = useState('');
  const [addedFeedback, setAddedFeedback] = useState(false);
  const [showSizeChart, setShowSizeChart] = useState(false);

  useEffect(() => {
    setSelectedImageIdx(0);
    setSizeError('');
    setAddedFeedback(false);
    if (fitSuggestion.recommendedSize && availableSizes.includes(fitSuggestion.recommendedSize)) {
      setSelectedSize(fitSuggestion.recommendedSize);
    } else if (availableSizes.length > 0) {
      setSelectedSize(availableSizes[0]);
    } else {
      setSelectedSize('');
    }
  }, [product.id, fitSuggestion.recommendedSize, availableSizes]);

  const discount = getDiscountPercent(product.price, product.originalPrice);
  const isWishlisted = wishlistIds.includes(product.id);
  const isOutOfStock = availableSizes.length === 0;

  const recommendations = useMemo(
    () => getPersonalizedRecommendations(allProducts, profile, product, 6),
    [allProducts, profile, product]
  );

  const similarProducts = useMemo(
    () => getSimilarProducts(allProducts, product, 4),
    [allProducts, product]
  );

  const hasCustomerPrefs = Boolean(
    profile &&
      (profile.preferredSize ||
        profile.preferredFit ||
        profile.favouriteColours.length > 0 ||
        profile.bustInches > 0 ||
        profile.heightCm > 0)
  );

  const handleAdd = () => {
    if (!selectedSize) {
      setSizeError('Please select an available size before adding to bag.');
      return;
    }
    setSizeError('');
    onAddToCart(product, selectedSize, false);
    setAddedFeedback(true);
    window.setTimeout(() => setAddedFeedback(false), 2000);
  };

  const handleBuy = () => {
    if (!selectedSize) {
      setSizeError('Please select an available size to continue.');
      return;
    }
    setSizeError('');
    onBuyNow(product, selectedSize);
  };

  const garmentRows = useMemo(() => {
    if (!product.garmentMeasurements) return [];
    return ALL_SIZES.filter((s) => product.garmentMeasurements?.[s]).map((s) => ({
      size: s,
      ...product.garmentMeasurements![s]!,
    }));
  }, [product.garmentMeasurements]);

  return (
    <div className="max-w-[1360px] mx-auto px-5 sm:px-8 py-8 sm:py-12 space-y-20">
      {/* Breadcrumb & Back */}
      <div className="flex items-center justify-between gap-4 border-b border-[#E6E2DC] pb-4">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 text-xs font-medium text-[#68625A] hover:text-[#1A1816] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Collection
        </button>
        <div className="text-xs text-[#68625A] flex items-center gap-2 truncate">
          <span>{product.category}</span>
          <span aria-hidden="true">/</span>
          <span className="font-mono">{product.productCode}</span>
        </div>
      </div>

      {/* Main Contiguous Purchase Module */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
        {/* Sticky Gallery Left */}
        <div className="lg:col-span-6 lg:sticky lg:top-24 space-y-4">
          <div className="aspect-[3/4] bg-[#F2EFEA] border border-[#E6E2DC] overflow-hidden">
            <ResilientImage
              src={product.images[selectedImageIdx] || product.images[0]}
              alt={`${product.name} — view ${selectedImageIdx + 1}`}
              fallbackLabel={product.name}
              className="w-full h-full object-cover object-top"
            />
          </div>

          {product.images.length > 1 && (
            <div className="grid grid-cols-4 gap-3">
              {product.images.map((img, idx) => (
                <button
                  key={`${img}-${idx}`}
                  type="button"
                  onClick={() => setSelectedImageIdx(idx)}
                  className={`aspect-[3/4] bg-[#F2EFEA] overflow-hidden border transition-colors ${
                    selectedImageIdx === idx
                      ? 'border-[#7A1F2B] ring-1 ring-[#7A1F2B]'
                      : 'border-[#E6E2DC] hover:border-[#1A1816]'
                  }`}
                >
                  <ResilientImage
                    src={img}
                    alt={`${product.name} thumbnail ${idx + 1}`}
                    className="w-full h-full object-cover object-top"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Contiguous Purchase Column Right */}
        <div className="lg:col-span-6 space-y-7">
          <div className="space-y-3 border-b border-[#E6E2DC] pb-6">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#68625A]">
              <span>{product.category}</span>
              <span aria-hidden="true">·</span>
              <span>{product.fabric}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono">{product.productCode}</span>
            </div>

            <h1 className="font-editorial text-3xl sm:text-4xl font-medium text-[#1A1816] leading-tight">
              {product.name}
            </h1>

            <div className="flex items-baseline gap-3 tabular-nums pt-1">
              <span className="text-2xl font-semibold text-[#1A1816]">
                {formatINR(product.price)}
              </span>
              {discount > 0 && (
                <>
                  <span className="text-base text-[#68625A] line-through">
                    {formatINR(product.originalPrice)}
                  </span>
                  <span className="text-sm font-medium text-[#7A1F2B]">
                    Save {discount}%
                  </span>
                </>
              )}
            </div>
            <p className="text-xs text-[#68625A]">
              Inclusive of all taxes · Free delivery on orders ₹2,999 and above
            </p>
          </div>

          {/* Personalized Fit Guidance Callout */}
          <div className="bg-[#F2EFEA] border border-[#E6E2DC] p-5 space-y-2.5">
            <div className="flex items-center justify-between gap-4">
              <p className="text-xs font-semibold text-[#1A1816]">
                Fit & Recommendation Guidance
              </p>
              <button
                type="button"
                onClick={() => onOpenPersonalizeForProduct(product)}
                className="text-xs font-medium text-[#7A1F2B] underline underline-offset-4 hover:text-[#5E1620] whitespace-nowrap"
              >
                {hasCustomerPrefs ? 'Update Measurements' : 'Get Personalized Recommendations'}
              </button>
            </div>
            <p className="text-xs text-[#68625A] leading-relaxed">
              {fitSuggestion.explanation}
            </p>
          </div>

          {/* Size Selector */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[#1A1816]">
                Select Size {selectedSize ? `— ${selectedSize}` : ''}
              </span>
              {garmentRows.length > 0 && (
                <button
                  type="button"
                  onClick={() => setShowSizeChart((v) => !v)}
                  className="inline-flex items-center gap-1.5 text-xs text-[#68625A] hover:text-[#1A1816] underline underline-offset-4"
                >
                  <Ruler className="w-3.5 h-3.5" />
                  {showSizeChart ? 'Hide Garment Measurements' : 'Garment Size Chart'}
                </button>
              )}
            </div>

            <div className="flex flex-wrap gap-2">
              {ALL_SIZES.filter((s) => s in (product.sizeStock || {})).map((size) => {
                const stock = product.sizeStock?.[size] ?? 0;
                const disabled = stock <= 0;
                const active = selectedSize === size;
                const isSuggested = fitSuggestion.recommendedSize === size && hasCustomerPrefs;

                return (
                  <button
                    key={size}
                    type="button"
                    disabled={disabled}
                    onClick={() => {
                      setSelectedSize(size);
                      setSizeError('');
                    }}
                    className={`min-w-[56px] px-4 py-2.5 text-xs font-medium border transition-colors ${
                      disabled
                        ? 'bg-[#F2EFEA] text-[#A9A299] border-[#E6E2DC] line-through cursor-not-allowed'
                        : active
                        ? 'bg-[#1A1816] text-white border-[#1A1816]'
                        : 'bg-white text-[#1A1816] border-[#E6E2DC] hover:border-[#1A1816]'
                    }`}
                  >
                    {size}
                    {isSuggested && !disabled ? ' · Fit' : ''}
                  </button>
                );
              })}
            </div>

            {selectedSize && (product.sizeStock?.[selectedSize] ?? 0) > 0 && (
              <p className="text-xs text-[#68625A] tabular-nums">
                In stock: {product.sizeStock?.[selectedSize]} units available in {selectedSize}
              </p>
            )}
            {sizeError && <p className="text-xs text-[#7A1F2B] font-medium">{sizeError}</p>}

            {/* Optional Garment Measurement Chart */}
            {showSizeChart && garmentRows.length > 0 && (
              <div className="bg-white border border-[#E6E2DC] p-4 overflow-x-auto">
                <p className="text-xs font-medium text-[#1A1816] mb-3">
                  Actual Garment Measurements (in inches)
                </p>
                <table className="w-full text-xs text-left tabular-nums">
                  <thead className="border-b border-[#E6E2DC] text-[#68625A]">
                    <tr>
                      <th className="py-2 pr-4 font-medium">Size</th>
                      <th className="py-2 pr-4 font-medium">Bust</th>
                      <th className="py-2 pr-4 font-medium">Waist</th>
                      <th className="py-2 pr-4 font-medium">Hip</th>
                      <th className="py-2 font-medium">Length</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F2EFEA]">
                    {garmentRows.map((row) => (
                      <tr key={row.size}>
                        <td className="py-2 pr-4 font-medium text-[#1A1816]">{row.size}</td>
                        <td className="py-2 pr-4 text-[#68625A]">
                          {row.bust ? `${row.bust}"` : '—'}
                        </td>
                        <td className="py-2 pr-4 text-[#68625A]">
                          {row.waist ? `${row.waist}"` : '—'}
                        </td>
                        <td className="py-2 pr-4 text-[#68625A]">
                          {row.hip ? `${row.hip}"` : '—'}
                        </td>
                        <td className="py-2 text-[#68625A]">
                          {row.length ? `${row.length}"` : '—'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Primary Purchase Actions */}
          <div className="flex flex-col sm:flex-row gap-3 pt-1">
            <button
              type="button"
              disabled={isOutOfStock}
              onClick={handleAdd}
              className="flex-1 py-3.5 px-6 text-sm font-medium bg-[#7A1F2B] text-white hover:bg-[#5E1620] disabled:bg-[#B7B0A6] transition-colors inline-flex items-center justify-center gap-2 min-h-[48px]"
            >
              {addedFeedback ? (
                <>
                  <Check className="w-4 h-4" />
                  Added to Bag
                </>
              ) : isOutOfStock ? (
                'Out of Stock'
              ) : (
                'Add to Cart'
              )}
            </button>

            <button
              type="button"
              disabled={isOutOfStock}
              onClick={handleBuy}
              className="flex-1 py-3.5 px-6 text-sm font-medium bg-[#1A1816] text-white hover:bg-[#322E2A] disabled:bg-[#B7B0A6] transition-colors min-h-[48px]"
            >
              Buy Now
            </button>

            <button
              type="button"
              onClick={() => onToggleWishlist(product.id)}
              aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
              className={`px-4 py-3.5 border transition-colors inline-flex items-center justify-center gap-2 min-h-[48px] ${
                isWishlisted
                  ? 'border-[#7A1F2B] text-[#7A1F2B] bg-[#FAF9F7]'
                  : 'border-[#E6E2DC] text-[#1A1816] bg-white hover:border-[#1A1816]'
              }`}
            >
              <Heart
                className="w-4 h-4"
                fill={isWishlisted ? '#7A1F2B' : 'none'}
                stroke={isWishlisted ? '#7A1F2B' : 'currentColor'}
              />
              <span className="sm:hidden text-sm font-medium">
                {isWishlisted ? 'Saved to Wishlist' : 'Add to Wishlist'}
              </span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => onOpenPersonalizeForProduct(product)}
            className="w-full py-3 px-5 text-xs font-medium text-[#1A1816] border border-[#E6E2DC] bg-white hover:border-[#7A1F2B] hover:text-[#7A1F2B] transition-colors"
          >
            Get Personalized Recommendations for This Outfit
          </button>

          {/* Description & Complete Required PRD Specifications */}
          <div className="space-y-6 border-t border-[#E6E2DC] pt-6">
            <div className="space-y-2">
              <h2 className="font-sans text-xs font-semibold tracking-[0.12em] text-[#68625A]">
                Garment Description
              </h2>
              <p className="text-sm text-[#1A1816] leading-relaxed">{product.description}</p>
            </div>

            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-4 border-t border-[#E6E2DC] pt-5 text-sm">
              <div>
                <dt className="text-xs text-[#68625A]">Category</dt>
                <dd className="font-medium text-[#1A1816] mt-0.5">{product.category}</dd>
              </div>
              <div>
                <dt className="text-xs text-[#68625A]">Fabric</dt>
                <dd className="font-medium text-[#1A1816] mt-0.5">{product.fabric}</dd>
              </div>
              <div>
                <dt className="text-xs text-[#68625A]">Colour</dt>
                <dd className="font-medium text-[#1A1816] mt-0.5">
                  {product.colour} ({product.colourFamily})
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[#68625A]">Fit Type</dt>
                <dd className="font-medium text-[#1A1816] mt-0.5">{product.fitType}</dd>
              </div>
              <div>
                <dt className="text-xs text-[#68625A]">Occasion</dt>
                <dd className="font-medium text-[#1A1816] mt-0.5">{product.occasion}</dd>
              </div>
              <div>
                <dt className="text-xs text-[#68625A]">Product Code</dt>
                <dd className="font-mono text-xs font-medium text-[#1A1816] mt-1">
                  {product.productCode}
                </dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="text-xs text-[#68625A]">Care Instructions</dt>
                <dd className="font-medium text-[#1A1816] mt-0.5">{product.careInstructions}</dd>
              </div>
            </dl>
          </div>
        </div>
      </div>

      {/* Module E: Personalized Recommendations based on Selected Product + Customer Preferences + Stock */}
      <section className="space-y-8 border-t border-[#E6E2DC] pt-14">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-1.5">
            <p className="text-xs tracking-[0.14em] text-[#7A1F2B]">
              Personalized Recommendations
            </p>
            <h2 className="font-editorial text-3xl sm:text-4xl font-medium text-[#1A1816]">
              {hasCustomerPrefs
                ? 'Curated for Your Measurements & This Piece'
                : 'Pairings & Styled Alternatives in Stock'}
            </h2>
            <p className="text-sm text-[#68625A] max-w-2xl">
              {hasCustomerPrefs
                ? `Filtered for live inventory${
                    profile?.preferredSize ? ` in size ${profile.preferredSize}` : ''
                  }${
                    profile?.favouriteColours?.length
                      ? ` and your ${profile.favouriteColours.join(', ')} palette`
                      : ''
                  }. Unavailable sizes are automatically excluded.`
                : 'Showing in-stock complementary pairings and similar weaves. Add your optional fit preferences to tailor these matches further.'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onOpenPersonalizeForProduct(product)}
            className="text-xs font-medium text-[#1A1816] underline underline-offset-4 hover:text-[#7A1F2B] whitespace-nowrap"
          >
            {hasCustomerPrefs ? 'Adjust Fit & Style Profile' : 'Enter Optional Measurements'}
          </button>
        </div>

        {recommendations.complementary.length > 0 && (
          <div className="space-y-4">
            <h3 className="font-sans text-xs font-semibold tracking-[0.12em] text-[#68625A]">
              Complete the Look (Complementary Pairings)
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {recommendations.complementary.map((rec) => (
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

        {recommendations.tailored.length > 0 && (
          <div className="space-y-4">
            <h3 className="font-sans text-xs font-semibold tracking-[0.12em] text-[#68625A]">
              Tailored Alternatives Available in Stock
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {recommendations.tailored.slice(0, 3).map((rec) => (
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
      </section>

      {/* Similar Products */}
      {similarProducts.length > 0 && (
        <section className="space-y-6 border-t border-[#E6E2DC] pt-14">
          <h2 className="font-editorial text-2xl sm:text-3xl font-medium text-[#1A1816]">
            Similar Silhouettes
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {similarProducts.map((sim) => (
              <ProductCard
                key={sim.id}
                product={sim}
                isWishlisted={wishlistIds.includes(sim.id)}
                onSelect={onSelectProduct}
                onToggleWishlist={onToggleWishlist}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
