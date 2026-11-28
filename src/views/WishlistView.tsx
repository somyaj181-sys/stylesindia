import React from 'react';
import { AppView, Product } from '../types';
import { ProductCard } from '../components/ProductCard';

interface WishlistViewProps {
  products: Product[];
  wishlistIds: string[];
  onSelectProduct: (product: Product) => void;
  onToggleWishlist: (productId: string) => void;
  onNavigate: (view: AppView) => void;
}

export const WishlistView: React.FC<WishlistViewProps> = ({
  products,
  wishlistIds,
  onSelectProduct,
  onToggleWishlist,
  onNavigate,
}) => {
  const savedProducts = products.filter(
    (p) => p.isPublished && wishlistIds.includes(p.id)
  );

  return (
    <div className="max-w-[1360px] mx-auto px-5 sm:px-8 py-10 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#E6E2DC] pb-6">
        <div className="space-y-1.5">
          <p className="text-xs tracking-[0.14em] text-[#68625A]">Saved Pieces</p>
          <h1 className="font-editorial text-3xl sm:text-5xl font-medium text-[#1A1816]">
            Your Wishlist
          </h1>
        </div>
        <p className="text-sm text-[#68625A] tabular-nums">
          {savedProducts.length} saved {savedProducts.length === 1 ? 'garment' : 'garments'}
        </p>
      </div>

      {savedProducts.length === 0 ? (
        <div className="bg-white border border-[#E6E2DC] p-14 text-center space-y-4">
          <h2 className="font-editorial text-2xl text-[#1A1816]">
            No garments saved yet
          </h2>
          <p className="text-sm text-[#68625A] max-w-md mx-auto">
            Tap the heart icon on any suit, saree, kurti, dress, or dupatta to bookmark pieces while comparing sizes and pairings.
          </p>
          <button
            type="button"
            onClick={() => onNavigate('catalog')}
            className="px-6 py-3 text-xs font-medium bg-[#7A1F2B] text-white hover:bg-[#5E1620] transition-colors"
          >
            Explore Collections
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
          {savedProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              isWishlisted={true}
              onSelect={onSelectProduct}
              onToggleWishlist={onToggleWishlist}
            />
          ))}
        </div>
      )}
    </div>
  );
};
