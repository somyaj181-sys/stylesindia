import {
  CustomerProfile,
  Product,
  SizeCode,
  getAvailableSizes,
  getTotalStock,
} from '../types';

export interface RecommendationItem {
  product: Product;
  score: number;
  bucket: 'complementary' | 'tailored';
  reasons: string[];
  suggestedSize: SizeCode | null;
}

export interface FitSuggestion {
  recommendedSize: SizeCode | null;
  basis: 'garment-measurements' | 'preferred-size' | 'free-size' | 'unavailable';
  explanation: string;
}

/**
 * Recommends a size for a specific garment by prioritizing:
 * 1. Actual garment measurements compared to customer's optional bust/waist/hip measurements
 *    adjusted for preferred fit ease (Fitted +1", Regular +2", Loose +3.5").
 * 2. Customer's explicitly selected preferred size (when in stock).
 * Height and weight alone are never used to guarantee fit.
 */
export function suggestSizeForProduct(
  product: Product,
  profile: CustomerProfile | null
): FitSuggestion {
  const availableSizes = getAvailableSizes(product);
  if (availableSizes.length === 0) {
    return {
      recommendedSize: null,
      basis: 'unavailable',
      explanation: 'Currently out of stock across all sizes.',
    };
  }

  if (availableSizes.length === 1 && availableSizes[0] === 'Free Size') {
    return {
      recommendedSize: 'Free Size',
      basis: 'free-size',
      explanation: 'One-size draped silhouette available in stock.',
    };
  }

  const easeAllowance =
    profile?.preferredFit === 'Loose'
      ? 3.5
      : profile?.preferredFit === 'Fitted'
      ? 1.0
      : 2.0;

  if (
    profile &&
    product.garmentMeasurements &&
    (profile.bustInches > 0 || profile.waistInches > 0 || profile.hipInches > 0)
  ) {
    let bestSize: SizeCode | null = null;
    let lowestDiff = Number.POSITIVE_INFINITY;

    for (const size of availableSizes) {
      const spec = product.garmentMeasurements[size];
      if (!spec || (spec.bust === 0 && spec.waist === 0 && spec.hip === 0)) continue;

      let diff = 0;
      let dims = 0;
      let tooTight = false;

      if (profile.bustInches > 0 && spec.bust > 0) {
        const target = profile.bustInches + easeAllowance;
        if (spec.bust < profile.bustInches + 0.5) tooTight = true;
        diff += Math.abs(spec.bust - target) * 1.4;
        dims++;
      }
      if (profile.waistInches > 0 && spec.waist > 0) {
        const target = profile.waistInches + easeAllowance;
        if (spec.waist < profile.waistInches + 0.5) tooTight = true;
        diff += Math.abs(spec.waist - target);
        dims++;
      }
      if (profile.hipInches > 0 && spec.hip > 0) {
        const target = profile.hipInches + easeAllowance;
        if (spec.hip < profile.hipInches + 0.5) tooTight = true;
        diff += Math.abs(spec.hip - target);
        dims++;
      }

      if (dims > 0) {
        const penalty = tooTight ? 12 : 0;
        const normalized = diff / dims + penalty;
        if (normalized < lowestDiff) {
          lowestDiff = normalized;
          bestSize = size;
        }
      }
    }

    if (bestSize) {
      const fitLabel = profile.preferredFit || 'Regular';
      return {
        recommendedSize: bestSize,
        basis: 'garment-measurements',
        explanation: `Matched to garment measurements for a ${fitLabel.toLowerCase()} fit (${bestSize} in stock).`,
      };
    }
  }

  if (profile?.preferredSize) {
    if (availableSizes.includes(profile.preferredSize)) {
      return {
        recommendedSize: profile.preferredSize,
        basis: 'preferred-size',
        explanation: `Your preferred size ${profile.preferredSize} is available in stock.`,
      };
    }
    return {
      recommendedSize: null,
      basis: 'unavailable',
      explanation: `Your preferred size ${profile.preferredSize} is currently out of stock.`,
    };
  }

  return {
    recommendedSize: availableSizes[0],
    basis: 'preferred-size',
    explanation: `Available in ${availableSizes.join(', ')}. Add optional garment preferences for tailored sizing.`,
  };
}

function isProductEligibleForSize(product: Product, profile: CustomerProfile | null): boolean {
  if (!product.isPublished) return false;
  if (getTotalStock(product) <= 0) return false;

  const availableSizes = getAvailableSizes(product);
  if (availableSizes.length === 0) return false;

  // Draped / Free Size items (Sarees, Dupattas) fit regardless of XS-XXL preference
  if (availableSizes.includes('Free Size')) return true;

  if (profile?.preferredSize && profile.preferredSize !== 'Free Size') {
    return availableSizes.includes(profile.preferredSize);
  }

  return true;
}

/**
 * Generates personalized product recommendations combining:
 * 1. Customer preferences and optional body measurements
 * 2. Attributes of the selected anchor product (if viewing a PDP)
 * 3. Real-time stock and size availability (strictly excluding unavailable products/sizes)
 */
export function getPersonalizedRecommendations(
  allProducts: Product[],
  profile: CustomerProfile | null,
  anchorProduct?: Product | null,
  limit = 6
): {
  complementary: RecommendationItem[];
  tailored: RecommendationItem[];
  all: RecommendationItem[];
} {
  const candidates = allProducts.filter((p) => {
    if (anchorProduct && p.id === anchorProduct.id) return false;
    return isProductEligibleForSize(p, profile);
  });

  const scored: RecommendationItem[] = candidates.map((product) => {
    let score = 0;
    const reasons: string[] = [];
    let isComplementary = false;

    const fit = suggestSizeForProduct(product, profile);

    // 1. Inventory & Size Availability priority
    if (fit.recommendedSize === 'Free Size') {
      score += 10;
    } else if (profile?.preferredSize && fit.recommendedSize === profile.preferredSize) {
      score += 24;
      reasons.push(`Size ${profile.preferredSize} in stock`);
    } else if (fit.basis === 'garment-measurements' && fit.recommendedSize) {
      score += 26;
      reasons.push(`Matches garment fit (${fit.recommendedSize})`);
    }

    // 2. Customer Preferences (fit, colours, categories, occasions, budget)
    if (profile) {
      if (
        profile.preferredFit &&
        (product.fitType === profile.preferredFit || product.fitType === 'Draped')
      ) {
        score += 14;
        if (product.fitType === profile.preferredFit) {
          reasons.push(`${product.fitType} fit`);
        }
      }

      if (profile.favouriteColours.length > 0) {
        const colourMatch = profile.favouriteColours.some(
          (c) =>
            c.toLowerCase() === product.colourFamily.toLowerCase() ||
            product.colour.toLowerCase().includes(c.toLowerCase())
        );
        if (colourMatch) {
          score += 22;
          reasons.push(`${product.colourFamily} palette`);
        }
      }

      if (profile.preferredCategories.length > 0) {
        if (profile.preferredCategories.includes(product.category)) {
          score += 16;
        }
      }

      if (profile.preferredOccasions.length > 0) {
        if (profile.preferredOccasions.includes(product.occasion)) {
          score += 16;
          reasons.push(`${product.occasion} styling`);
        }
      }

      if (profile.budgetMax > 0) {
        const min = profile.budgetMin || 0;
        if (product.price >= min && product.price <= profile.budgetMax) {
          score += 14;
          reasons.push('Within your budget');
        } else if (product.price > profile.budgetMax * 1.25) {
          score -= 10;
        }
      }
    }

    // 3. Selected Anchor Product Synergy
    if (anchorProduct) {
      if (anchorProduct.complementaryCategories.includes(product.category)) {
        isComplementary = true;
        score += 28;
        reasons.unshift(
          product.category === 'Dupattas'
            ? `Matching dupatta for ${anchorProduct.colour}`
            : `Pairs with ${anchorProduct.category}`
        );
      }

      if (product.category === anchorProduct.category) {
        score += 18;
        reasons.push(`Similar ${anchorProduct.category.toLowerCase()}`);
      }

      if (product.colourFamily === anchorProduct.colourFamily) {
        score += 15;
        if (!reasons.some((r) => r.includes('palette'))) {
          reasons.push(`Coordinating ${product.colourFamily.toLowerCase()} shade`);
        }
      }

      if (product.occasion === anchorProduct.occasion) {
        score += 12;
      }

      if (product.fabric === anchorProduct.fabric) {
        score += 10;
        reasons.push(`Same ${product.fabric} weave`);
      }

      const sharedTags = product.tags.filter((t) => anchorProduct.tags.includes(t));
      if (sharedTags.length > 0) {
        score += Math.min(sharedTags.length * 6, 18);
      }
    }

    // Popularity tie-breaker
    score += Math.round((product.popularityScore || 0) / 150);

    const uniqueReasons = Array.from(new Set(reasons)).slice(0, 3);
    if (uniqueReasons.length === 0) {
      uniqueReasons.push(`${product.fabric} · ${product.occasion}`);
    }

    return {
      product,
      score,
      bucket: isComplementary ? 'complementary' : 'tailored',
      reasons: uniqueReasons,
      suggestedSize: fit.recommendedSize,
    };
  });

  scored.sort((a, b) => b.score - a.score);

  const complementary = scored.filter((item) => item.bucket === 'complementary').slice(0, 3);
  const tailored = scored.filter((item) => item.bucket === 'tailored').slice(0, limit);
  const all = scored.slice(0, limit);

  return { complementary, tailored, all };
}

export function getSimilarProducts(
  allProducts: Product[],
  anchorProduct: Product,
  limit = 4
): Product[] {
  return allProducts
    .filter((p) => p.id !== anchorProduct.id && p.isPublished && getTotalStock(p) > 0)
    .map((p) => {
      let score = 0;
      if (p.category === anchorProduct.category) score += 30;
      if (p.colourFamily === anchorProduct.colourFamily) score += 20;
      if (p.occasion === anchorProduct.occasion) score += 15;
      if (p.fabric === anchorProduct.fabric) score += 15;
      score += p.tags.filter((t) => anchorProduct.tags.includes(t)).length * 8;
      return { product: p, score };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((entry) => entry.product);
}
