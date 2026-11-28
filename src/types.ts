export type ProductCategory =
  | "Women's Ethnic Wear"
  | 'Suits and Dress Materials'
  | 'Kurtis'
  | 'Sarees'
  | 'Dresses'
  | 'Dupattas';

export type ColourFamily = 'Pastel' | 'Jewel' | 'Neutral' | 'Earth' | 'Indigo';

export type FitType = 'Loose' | 'Regular' | 'Fitted' | 'Draped';

export type SizeCode = 'XS' | 'S' | 'M' | 'L' | 'XL' | 'XXL' | 'Free Size';

export type PaymentMethod =
  | 'Cash on Delivery'
  | 'UPI'
  | 'Credit / Debit Card'
  | 'Net Banking';

export type OrderStatus =
  | 'Confirmed'
  | 'Processing'
  | 'Shipped'
  | 'Delivered'
  | 'Cancelled';

export interface GarmentSizeSpec {
  bust: number;
  waist: number;
  hip: number;
  length: number;
}

export interface Product {
  id: string;
  productCode: string;
  name: string;
  description: string;
  price: number;
  originalPrice: number;
  category: ProductCategory;
  fabric: string;
  colour: string;
  colourFamily: ColourFamily;
  occasion: string;
  careInstructions: string;
  fitType: FitType;
  images: string[];
  sizeStock: Partial<Record<SizeCode, number>>;
  garmentMeasurements?: Partial<Record<SizeCode, GarmentSizeSpec>>;
  tags: string[];
  complementaryCategories: string[];
  isNewArrival: boolean;
  isBestSeller: boolean;
  isTrending: boolean;
  isPublished: boolean;
  popularityScore: number;
  viewsCount: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface CustomerProfile {
  uid: string;
  name: string;
  email: string;
  phone: string;
  consentGiven: boolean;
  heightCm: number;
  heightDisplay: string;
  weightKg: number;
  bustInches: number;
  waistInches: number;
  hipInches: number;
  preferredSize: SizeCode | '';
  preferredFit: '' | 'Loose' | 'Regular' | 'Fitted';
  favouriteColours: string[];
  preferredCategories: string[];
  preferredOccasions: string[];
  budgetMin: number;
  budgetMax: number;
  wishlistIds: string[];
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface CartItem {
  productId: string;
  productCode: string;
  name: string;
  size: SizeCode;
  quantity: number;
  unitPrice: number;
  image: string;
  colour: string;
  fabric: string;
}

export interface OrderRecord {
  id: string;
  orderNumber: string;
  userId: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  shippingAddress: string;
  city: string;
  postalCode: string;
  paymentMethod: PaymentMethod;
  items: {
    productId: string;
    productCode: string;
    name: string;
    size: SizeCode;
    quantity: number;
    unitPrice: number;
    image: string;
  }[];
  subtotal: number;
  shippingFee: number;
  totalAmount: number;
  status: OrderStatus;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export type AppView =
  | 'home'
  | 'catalog'
  | 'product'
  | 'personalize'
  | 'wishlist'
  | 'account'
  | 'admin';

export const PRODUCT_CATEGORIES: ProductCategory[] = [
  "Women's Ethnic Wear",
  'Suits and Dress Materials',
  'Kurtis',
  'Sarees',
  'Dresses',
  'Dupattas',
];

export const ALL_SIZES: SizeCode[] = ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'Free Size'];

export const COLOUR_FAMILIES: ColourFamily[] = ['Pastel', 'Jewel', 'Neutral', 'Earth', 'Indigo'];

export const OCCASIONS = [
  'Festive',
  'Wedding',
  'Daily Wear',
  'Office & Workwear',
  'Cocktail & Evening',
];

export const FIT_TYPES: FitType[] = ['Loose', 'Regular', 'Fitted', 'Draped'];

export const STANDARD_GARMENT_MEASUREMENTS: Partial<Record<SizeCode, GarmentSizeSpec>> = {
  XS: { bust: 34, waist: 29, hip: 36, length: 44 },
  S: { bust: 36, waist: 31, hip: 38, length: 44 },
  M: { bust: 38, waist: 33, hip: 40, length: 45 },
  L: { bust: 40, waist: 35, hip: 42, length: 45 },
  XL: { bust: 42, waist: 38, hip: 44, length: 46 },
  XXL: { bust: 44, waist: 40, hip: 46, length: 46 },
};

export function formatINR(amount: number): string {
  return `₹${Math.round(amount).toLocaleString('en-IN')}`;
}

export function getDiscountPercent(price: number, originalPrice: number): number {
  if (!originalPrice || originalPrice <= price) return 0;
  return Math.round(((originalPrice - price) / originalPrice) * 100);
}

export function getAvailableSizes(product: Product): SizeCode[] {
  return ALL_SIZES.filter((size) => (product.sizeStock?.[size] ?? 0) > 0);
}

export function getTotalStock(product: Product): number {
  return Object.values(product.sizeStock || {}).reduce((sum, n) => sum + (Number(n) || 0), 0);
}
