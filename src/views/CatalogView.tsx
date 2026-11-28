import React, { useMemo, useState } from 'react';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import {
  ALL_SIZES,
  COLOUR_FAMILIES,
  OCCASIONS,
  PRODUCT_CATEGORIES,
  Product,
  ProductCategory,
  SizeCode,
  getAvailableSizes,
} from '../types';
import { ProductCard } from '../components/ProductCard';

export type CatalogCategoryFilter =
  | 'All'
  | ProductCategory
  | 'New Arrivals'
  | 'Best Sellers';

type SortOption = 'featured' | 'newest' | 'popularity' | 'price-asc' | 'price-desc';

interface CatalogViewProps {
  products: Product[];
  initialCategory: CatalogCategoryFilter;
  wishlistIds: string[];
  onSelectProduct: (product: Product) => void;
  onToggleWishlist: (productId: string) => void;
  onCategoryChange: (cat: CatalogCategoryFilter) => void;
}

const CATEGORY_TABS: CatalogCategoryFilter[] = [
  'All',
  "Women's Ethnic Wear",
  'Suits and Dress Materials',
  'Kurtis',
  'Sarees',
  'Dresses',
  'Dupattas',
  'New Arrivals',
  'Best Sellers',
];

export const CatalogView: React.FC<CatalogViewProps> = ({
  products,
  initialCategory,
  wishlistIds,
  onSelectProduct,
  onToggleWishlist,
  onCategoryChange,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSize, setSelectedSize] = useState<SizeCode | ''>('');
  const [selectedColour, setSelectedColour] = useState<string>('');
  const [selectedFabric, setSelectedFabric] = useState<string>('');
  const [selectedOccasion, setSelectedOccasion] = useState<string>('');
  const [priceRange, setPriceRange] = useState<'all' | 'under-3000' | '3000-7500' | 'above-7500'>('all');
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [showFiltersMobile, setShowFiltersMobile] = useState(false);

  const publishedProducts = useMemo(
    () => products.filter((p) => p.isPublished),
    [products]
  );

  const uniqueFabrics = useMemo(() => {
    return Array.from(new Set(publishedProducts.map((p) => p.fabric))).sort();
  }, [publishedProducts]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const list = publishedProducts.filter((p) => {
      if (initialCategory === 'New Arrivals' && !p.isNewArrival) return false;
      if (initialCategory === 'Best Sellers' && !p.isBestSeller) return false;
      if (
        initialCategory !== 'All' &&
        initialCategory !== 'New Arrivals' &&
        initialCategory !== 'Best Sellers' &&
        p.category !== initialCategory
      ) {
        return false;
      }

      if (q) {
        const haystack = `${p.name} ${p.description} ${p.fabric} ${p.colour} ${p.category} ${p.occasion} ${p.productCode} ${p.tags.join(' ')}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }

      if (selectedSize) {
        const sizes = getAvailableSizes(p);
        if (!sizes.includes(selectedSize)) return false;
      }

      if (selectedColour && p.colourFamily !== selectedColour) return false;
      if (selectedFabric && p.fabric !== selectedFabric) return false;
      if (selectedOccasion && p.occasion !== selectedOccasion) return false;

      if (priceRange === 'under-3000' && p.price >= 3000) return false;
      if (priceRange === '3000-7500' && (p.price < 3000 || p.price > 7500)) return false;
      if (priceRange === 'above-7500' && p.price <= 7500) return false;

      return true;
    });

    const sorted = [...list];
    if (sortBy === 'newest') {
      sorted.sort((a, b) => Number(b.isNewArrival) - Number(a.isNewArrival) || b.popularityScore - a.popularityScore);
    } else if (sortBy === 'popularity') {
      sorted.sort((a, b) => b.popularityScore - a.popularityScore);
    } else if (sortBy === 'price-asc') {
      sorted.sort((a, b) => a.price - b.price);
    } else if (sortBy === 'price-desc') {
      sorted.sort((a, b) => b.price - a.price);
    } else {
      sorted.sort((a, b) => Number(b.isTrending) - Number(a.isTrending) || b.popularityScore - a.popularityScore);
    }
    return sorted;
  }, [
    publishedProducts,
    initialCategory,
    searchQuery,
    selectedSize,
    selectedColour,
    selectedFabric,
    selectedOccasion,
    priceRange,
    sortBy,
  ]);

  const hasActiveFilters = Boolean(
    searchQuery ||
      selectedSize ||
      selectedColour ||
      selectedFabric ||
      selectedOccasion ||
      priceRange !== 'all' ||
      initialCategory !== 'All'
  );

  const clearAllFilters = () => {
    setSearchQuery('');
    setSelectedSize('');
    setSelectedColour('');
    setSelectedFabric('');
    setSelectedOccasion('');
    setPriceRange('all');
    onCategoryChange('All');
  };

  return (
    <div className="max-w-[1360px] mx-auto px-5 sm:px-8 py-10 space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#E6E2DC] pb-6">
        <div className="space-y-1.5">
          <p className="text-xs tracking-[0.14em] text-[#68625A]">StylesIndia Catalogue</p>
          <h1 className="font-editorial text-3xl sm:text-5xl font-medium text-[#1A1816]">
            {initialCategory === 'All' ? 'All Collections' : initialCategory}
          </h1>
        </div>
        <p className="text-sm text-[#68625A] tabular-nums">
          Showing {filteredProducts.length} of {publishedProducts.length} garments
        </p>
      </div>

      {/* Category Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 -mx-1 px-1">
        {CATEGORY_TABS.map((cat) => {
          const active = initialCategory === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => onCategoryChange(cat)}
              className={`px-3.5 py-2 text-xs font-medium whitespace-nowrap shrink-0 border transition-colors ${
                active
                  ? 'bg-[#1A1816] text-white border-[#1A1816]'
                  : 'bg-white text-[#68625A] border-[#E6E2DC] hover:text-[#1A1816] hover:border-[#1A1816]'
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {/* Search + Sort Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-[#68625A] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by garment, fabric, colour, or code..."
            aria-label="Search products"
            className="w-full pl-10 pr-4 py-2.5 text-sm bg-white border border-[#E6E2DC] text-[#1A1816] placeholder:text-[#9C948A] focus:outline-none focus:border-[#7A1F2B]"
          />
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setShowFiltersMobile((v) => !v)}
            className="lg:hidden inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium bg-white border border-[#E6E2DC] text-[#1A1816]"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            Filters
          </button>

          <label className="flex items-center gap-2 text-xs text-[#68625A]">
            <span className="whitespace-nowrap">Sort by</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="py-2.5 px-3 text-xs font-medium bg-white border border-[#E6E2DC] text-[#1A1816] focus:outline-none focus:border-[#7A1F2B]"
            >
              <option value="featured">Featured</option>
              <option value="newest">Newest Arrivals</option>
              <option value="popularity">Popularity</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
            </select>
          </label>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Sidebar Filters */}
        <aside
          className={`lg:col-span-3 bg-white border border-[#E6E2DC] p-6 space-y-6 ${
            showFiltersMobile ? 'block' : 'hidden lg:block'
          }`}
        >
          <div className="flex items-center justify-between border-b border-[#E6E2DC] pb-3">
            <h2 className="font-sans text-sm font-semibold text-[#1A1816]">Filter Catalogue</h2>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={clearAllFilters}
                className="text-xs text-[#7A1F2B] hover:underline inline-flex items-center gap-1"
              >
                <X className="w-3 h-3" />
                Reset
              </button>
            )}
          </div>

          {/* Price Range */}
          <div className="space-y-2.5">
            <h3 className="font-sans text-xs font-semibold text-[#68625A]">Price Range</h3>
            <div className="space-y-1.5 text-sm">
              {(
                [
                  { id: 'all', label: 'All Prices' },
                  { id: 'under-3000', label: 'Under ₹3,000' },
                  { id: '3000-7500', label: '₹3,000 – ₹7,500' },
                  { id: 'above-7500', label: 'Above ₹7,500' },
                ] as const
              ).map((opt) => (
                <label key={opt.id} className="flex items-center gap-2.5 cursor-pointer py-0.5">
                  <input
                    type="radio"
                    name="priceRange"
                    checked={priceRange === opt.id}
                    onChange={() => setPriceRange(opt.id)}
                    className="accent-[#7A1F2B]"
                  />
                  <span className="text-xs text-[#1A1816]">{opt.label}</span>
                </label>
              ))}
            </div>
          </div>

          {/* In-Stock Size */}
          <div className="space-y-2.5 border-t border-[#E6E2DC] pt-5">
            <h3 className="font-sans text-xs font-semibold text-[#68625A]">Available Size</h3>
            <div className="grid grid-cols-3 gap-1.5">
              {ALL_SIZES.map((size) => {
                const active = selectedSize === size;
                return (
                  <button
                    key={size}
                    type="button"
                    onClick={() => setSelectedSize(active ? '' : size)}
                    className={`py-2 px-1.5 text-xs font-medium border transition-colors ${
                      active
                        ? 'bg-[#7A1F2B] text-white border-[#7A1F2B]'
                        : 'bg-[#FAF9F7] text-[#1A1816] border-[#E6E2DC] hover:border-[#1A1816]'
                    }`}
                  >
                    {size}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Colour Family */}
          <div className="space-y-2.5 border-t border-[#E6E2DC] pt-5">
            <h3 className="font-sans text-xs font-semibold text-[#68625A]">Colour Palette</h3>
            <select
              value={selectedColour}
              onChange={(e) => setSelectedColour(e.target.value)}
              aria-label="Filter by colour palette"
              className="w-full py-2 px-3 text-xs bg-[#FAF9F7] border border-[#E6E2DC] text-[#1A1816] focus:outline-none focus:border-[#7A1F2B]"
            >
              <option value="">All Colours</option>
              {COLOUR_FAMILIES.map((cf) => (
                <option key={cf} value={cf}>
                  {cf} Shades
                </option>
              ))}
            </select>
          </div>

          {/* Fabric */}
          <div className="space-y-2.5 border-t border-[#E6E2DC] pt-5">
            <h3 className="font-sans text-xs font-semibold text-[#68625A]">Fabric</h3>
            <select
              value={selectedFabric}
              onChange={(e) => setSelectedFabric(e.target.value)}
              aria-label="Filter by fabric"
              className="w-full py-2 px-3 text-xs bg-[#FAF9F7] border border-[#E6E2DC] text-[#1A1816] focus:outline-none focus:border-[#7A1F2B]"
            >
              <option value="">All Fabrics</option>
              {uniqueFabrics.map((fab) => (
                <option key={fab} value={fab}>
                  {fab}
                </option>
              ))}
            </select>
          </div>

          {/* Occasion */}
          <div className="space-y-2.5 border-t border-[#E6E2DC] pt-5">
            <h3 className="font-sans text-xs font-semibold text-[#68625A]">Occasion</h3>
            <select
              value={selectedOccasion}
              onChange={(e) => setSelectedOccasion(e.target.value)}
              aria-label="Filter by occasion"
              className="w-full py-2 px-3 text-xs bg-[#FAF9F7] border border-[#E6E2DC] text-[#1A1816] focus:outline-none focus:border-[#7A1F2B]"
            >
              <option value="">All Occasions</option>
              {OCCASIONS.map((occ) => (
                <option key={occ} value={occ}>
                  {occ}
                </option>
              ))}
            </select>
          </div>

          {/* Category Quick List */}
          <div className="space-y-2 border-t border-[#E6E2DC] pt-5">
            <h3 className="font-sans text-xs font-semibold text-[#68625A]">Categories</h3>
            <ul className="space-y-1.5 text-xs">
              {PRODUCT_CATEGORIES.map((cat) => (
                <li key={cat}>
                  <button
                    type="button"
                    onClick={() => onCategoryChange(cat)}
                    className={`hover:text-[#7A1F2B] transition-colors ${
                      initialCategory === cat ? 'font-semibold text-[#7A1F2B]' : 'text-[#1A1816]'
                    }`}
                  >
                    {cat}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </aside>

        {/* Product Grid */}
        <div className="lg:col-span-9">
          {filteredProducts.length === 0 ? (
            <div className="bg-white border border-[#E6E2DC] p-12 text-center space-y-4">
              <h2 className="font-editorial text-2xl text-[#1A1816]">
                No garments match your current filters
              </h2>
              <p className="text-sm text-[#68625A] max-w-md mx-auto">
                Try clearing a size, fabric, or price filter to view more curated StylesIndia silhouettes.
              </p>
              <button
                type="button"
                onClick={clearAllFilters}
                className="px-5 py-2.5 text-xs font-medium bg-[#7A1F2B] text-white hover:bg-[#5E1620] transition-colors"
              >
                Clear All Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
              {filteredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  isWishlisted={wishlistIds.includes(product.id)}
                  onSelect={onSelectProduct}
                  onToggleWishlist={onToggleWishlist}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
