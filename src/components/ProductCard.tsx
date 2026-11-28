import React from 'react';
import { Heart } from 'lucide-react';
import {
  Product,
  formatINR,
  getAvailableSizes,
  getDiscountPercent,
} from '../types';
import { ResilientImage } from './ResilientImage';

interface ProductCardProps {
  product: Product;
  isWishlisted: boolean;
  onSelect: (product: Product) => void;
  onToggleWishlist: (productId: string) => void;
  matchReason?: string;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  isWishlisted,
  onSelect,
  onToggleWishlist,
  matchReason,
}) => {
  const discount = getDiscountPercent(product.price, product.originalPrice);
  const availableSizes = getAvailableSizes(product);
  const isOutOfStock = availableSizes.length === 0;

  return (
    <article className="group flex flex-col bg-white border border-[#E6E2DC] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_12px_28px_-12px_rgba(26,24,22,0.12)]">
      <div className="relative aspect-[3/4] overflow-hidden bg-[#F2EFEA]">
        <button
          type="button"
          onClick={() => onSelect(product)}
          className="block w-full h-full text-left focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#7A1F2B]"
          aria-label={`View details for ${product.name}`}
        >
          <ResilientImage
            src={product.images[0]}
            alt={product.name}
            fallbackLabel={product.name}
            className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]"
          />
        </button>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onToggleWishlist(product.id);
          }}
          aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
          className="absolute top-3 right-3 w-10 h-10 flex items-center justify-center bg-white/90 text-[#1A1816] hover:text-[#7A1F2B] transition-colors focus-visible:outline-2 focus-visible:outline-[#7A1F2B]"
        >
          <Heart
            className="w-4 h-4"
            fill={isWishlisted ? '#7A1F2B' : 'none'}
            stroke={isWishlisted ? '#7A1F2B' : 'currentColor'}
          />
        </button>

        {isOutOfStock && (
          <div className="absolute bottom-3 left-3 bg-[#1A1816]/85 text-white px-2.5 py-1 text-xs">
            Out of Stock
          </div>
        )}
      </div>

      <div className="flex flex-col flex-1 p-5 gap-3">
        <div className="flex items-center gap-2 text-xs text-[#68625A]">
          <span className="truncate">{product.category}</span>
          <span aria-hidden="true">·</span>
          <span className="truncate">{product.fabric}</span>
        </div>

        <button
          type="button"
          onClick={() => onSelect(product)}
          className="text-left focus-visible:outline-2 focus-visible:outline-[#7A1F2B]"
        >
          <h3 className="font-sans text-[15px] font-semibold text-[#1A1816] leading-snug line-clamp-2 group-hover:text-[#7A1F2B] transition-colors">
            {product.name}
          </h3>
        </button>

        {matchReason && (
          <p className="text-xs text-[#7A1F2B] leading-relaxed">
            {matchReason}
          </p>
        )}

        <div className="flex items-baseline gap-2.5 tabular-nums">
          <span className="text-[15px] font-semibold text-[#1A1816]">
            {formatINR(product.price)}
          </span>
          {discount > 0 && (
            <>
              <span className="text-xs text-[#68625A] line-through">
                {formatINR(product.originalPrice)}
              </span>
              <span className="text-xs font-medium text-[#7A1F2B]">
                {discount}% off
              </span>
            </>
          )}
        </div>

        <div className="text-xs text-[#68625A] pt-1 border-t border-[#E6E2DC] flex items-center justify-between gap-2 mt-auto">
          <span className="truncate">
            {isOutOfStock
              ? 'Restocking soon'
              : `Sizes: ${availableSizes.join(', ')}`}
          </span>
          <button
            type="button"
            onClick={() => onSelect(product)}
            className="text-xs font-medium text-[#1A1816] underline underline-offset-4 hover:text-[#7A1F2B] transition-colors whitespace-nowrap shrink-0 py-1"
          >
            View Details
          </button>
        </div>
      </div>
    </article>
  );
};
