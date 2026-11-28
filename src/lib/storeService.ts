import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
  increment,
} from 'firebase/firestore';
import {
  db,
  handleFirestoreError,
  OperationType,
} from './firebase';
import {
  CustomerProfile,
  OrderRecord,
  OrderStatus,
  Product,
  ProductCategory,
  ColourFamily,
  FitType,
  SizeCode,
  PaymentMethod,
} from '../types';
import { SEED_PRODUCTS } from '../data/seedProducts';

function clampString(value: string, maxLen: number): string {
  return (value || '').trim().slice(0, maxLen);
}

function clampNumber(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(Math.max(value, min), max);
}

function sanitizeStringArray(arr: string[], maxItems: number, maxItemLen = 120): string[] {
  return (arr || [])
    .map((v) => clampString(String(v), maxItemLen))
    .filter((v) => v.length > 0)
    .slice(0, maxItems);
}

export function subscribePublishedProducts(
  onData: (products: Product[]) => void,
  includeDraftsForAdmin = false
): () => void {
  const path = 'products';
  const ref = includeDraftsForAdmin
    ? collection(db, path)
    : query(collection(db, path), where('isPublished', '==', true));

  return onSnapshot(
    ref,
    (snapshot) => {
      const items: Product[] = snapshot.docs.map((docSnap) => ({
        id: docSnap.id,
        ...(docSnap.data() as Omit<Product, 'id'>),
      }));
      onData(items);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export async function seedCatalogueToFirestore(): Promise<number> {
  const path = 'products';
  try {
    const batch = writeBatch(db);
    for (const item of SEED_PRODUCTS) {
      const ref = doc(db, path, item.id);
      const { id: _ignored, ...rest } = item;
      batch.set(ref, {
        ...rest,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    await batch.commit();
    return SEED_PRODUCTS.length;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function saveProductToFirestore(
  product: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>,
  existingId?: string
): Promise<string> {
  const sanitizedCode = clampString(product.productCode.toUpperCase(), 32).replace(
    /[^A-Z0-9-]/g,
    '-'
  );
  const docId =
    existingId ||
    sanitizedCode.toLowerCase().replace(/[^a-z0-9_-]/g, '-') +
      '-' +
      Math.random().toString(36).slice(2, 6);

  const path = `products/${docId}`;
  const price = clampNumber(Number(product.price), 1, 500000);
  const originalPrice = Math.max(price, clampNumber(Number(product.originalPrice || price), 1, 500000));

  const cleanSizeStock: Partial<Record<SizeCode, number>> = {};
  const allowedSizes: SizeCode[] = ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'Free Size'];
  for (const s of allowedSizes) {
    if (product.sizeStock && s in product.sizeStock) {
      cleanSizeStock[s] = Math.round(clampNumber(Number(product.sizeStock[s] ?? 0), 0, 10000));
    }
  }

  const basePayload = {
    productCode: sanitizedCode.length >= 3 ? sanitizedCode : 'SI-ITEM-01',
    name: clampString(product.name, 120),
    description: clampString(product.description, 1500),
    price,
    originalPrice,
    category: product.category as ProductCategory,
    fabric: clampString(product.fabric, 60),
    colour: clampString(product.colour, 40),
    colourFamily: product.colourFamily as ColourFamily,
    occasion: clampString(product.occasion, 60),
    careInstructions: clampString(product.careInstructions, 250),
    fitType: product.fitType as FitType,
    images: sanitizeStringArray(product.images, 6, 500),
    sizeStock: cleanSizeStock,
    ...(product.garmentMeasurements ? { garmentMeasurements: product.garmentMeasurements } : {}),
    tags: sanitizeStringArray(product.tags, 10, 40),
    complementaryCategories: sanitizeStringArray(product.complementaryCategories, 6, 60),
    isNewArrival: Boolean(product.isNewArrival),
    isBestSeller: Boolean(product.isBestSeller),
    isTrending: Boolean(product.isTrending),
    isPublished: Boolean(product.isPublished),
    popularityScore: clampNumber(Number(product.popularityScore || 500), 0, 10000),
    viewsCount: Math.max(0, Math.round(Number(product.viewsCount || 0))),
  };

  try {
    const ref = doc(db, 'products', docId);
    if (existingId) {
      const snap = await getDoc(ref);
      if (snap.exists()) {
        await updateDoc(ref, {
          ...basePayload,
          updatedAt: serverTimestamp(),
        });
        return docId;
      }
    }
    await setDoc(ref, {
      ...basePayload,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return docId;
  } catch (error) {
    handleFirestoreError(error, existingId ? OperationType.UPDATE : OperationType.CREATE, path);
  }
}

export async function deleteProductFromFirestore(productId: string): Promise<void> {
  const path = `products/${productId}`;
  try {
    await deleteDoc(doc(db, 'products', productId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function incrementProductViewCount(productId: string): Promise<void> {
  const path = `products/${productId}`;
  try {
    await updateDoc(doc(db, 'products', productId), {
      viewsCount: increment(1),
      updatedAt: serverTimestamp(),
    });
  } catch {
    // Silent non-blocking view counter if product is local seed only
  }
}

export function subscribeUserProfile(
  uid: string,
  onData: (profile: CustomerProfile | null) => void
): () => void {
  const path = `users/${uid}`;
  return onSnapshot(
    doc(db, 'users', uid),
    (snap) => {
      if (snap.exists()) {
        onData(snap.data() as CustomerProfile);
      } else {
        onData(null);
      }
    },
    (error) => {
      handleFirestoreError(error, OperationType.GET, path);
    }
  );
}

export async function saveUserProfileToFirestore(
  uid: string,
  profile: Omit<CustomerProfile, 'uid' | 'createdAt' | 'updatedAt'>
): Promise<void> {
  const path = `users/${uid}`;
  const cleanPayload = {
    uid,
    name: clampString(profile.name || 'Customer', 100),
    email: clampString(profile.email, 150),
    phone: clampString(profile.phone, 24),
    consentGiven: Boolean(profile.consentGiven),
    heightCm: clampNumber(Number(profile.heightCm || 0), 0, 250),
    heightDisplay: clampString(profile.heightDisplay, 30),
    weightKg: clampNumber(Number(profile.weightKg || 0), 0, 250),
    bustInches: clampNumber(Number(profile.bustInches || 0), 0, 70),
    waistInches: clampNumber(Number(profile.waistInches || 0), 0, 70),
    hipInches: clampNumber(Number(profile.hipInches || 0), 0, 75),
    preferredSize: profile.preferredSize || '',
    preferredFit: profile.preferredFit || '',
    favouriteColours: sanitizeStringArray(profile.favouriteColours, 10, 40),
    preferredCategories: sanitizeStringArray(profile.preferredCategories, 10, 60),
    preferredOccasions: sanitizeStringArray(profile.preferredOccasions, 10, 60),
    budgetMin: clampNumber(Number(profile.budgetMin || 0), 0, 500000),
    budgetMax: clampNumber(Number(profile.budgetMax || 0), 0, 500000),
    wishlistIds: sanitizeStringArray(profile.wishlistIds, 50, 120),
  };

  try {
    const ref = doc(db, 'users', uid);
    const existingSnap = await getDoc(ref);
    if (existingSnap.exists()) {
      await updateDoc(ref, {
        ...cleanPayload,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        ...cleanPayload,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteUserProfileFromFirestore(uid: string): Promise<void> {
  const path = `users/${uid}`;
  try {
    await deleteDoc(doc(db, 'users', uid));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function createOrderInFirestore(orderInput: {
  userId: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  shippingAddress: string;
  city: string;
  postalCode: string;
  paymentMethod: PaymentMethod;
  items: OrderRecord['items'];
  subtotal: number;
  shippingFee: number;
  totalAmount: number;
}): Promise<OrderRecord> {
  const orderNumber = `SI-${Date.now().toString().slice(-6)}`;
  const orderId = `ord-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  const path = `orders/${orderId}`;

  const payload = {
    orderNumber,
    userId: orderInput.userId,
    customerName: clampString(orderInput.customerName, 100),
    customerEmail: clampString(orderInput.customerEmail, 150),
    customerPhone: clampString(orderInput.customerPhone, 24),
    shippingAddress: clampString(orderInput.shippingAddress, 300),
    city: clampString(orderInput.city, 80),
    postalCode: clampString(orderInput.postalCode, 16),
    paymentMethod: orderInput.paymentMethod,
    items: orderInput.items.slice(0, 25),
    subtotal: clampNumber(orderInput.subtotal, 0, 2000000),
    shippingFee: clampNumber(orderInput.shippingFee, 0, 50000),
    totalAmount: clampNumber(orderInput.totalAmount, 1, 2050000),
    status: 'Confirmed' as OrderStatus,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'orders', orderId), payload);
    return {
      id: orderId,
      ...payload,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export function subscribeUserOrders(
  uid: string,
  onData: (orders: OrderRecord[]) => void
): () => void {
  const path = 'orders';
  const q = query(collection(db, path), where('userId', '==', uid));
  return onSnapshot(
    q,
    (snap) => {
      const orders: OrderRecord[] = snap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<OrderRecord, 'id'>),
      }));
      onData(orders);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export function subscribeAllOrdersForAdmin(
  onData: (orders: OrderRecord[]) => void
): () => void {
  const path = 'orders';
  return onSnapshot(
    collection(db, path),
    (snap) => {
      const orders: OrderRecord[] = snap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<OrderRecord, 'id'>),
      }));
      onData(orders);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export async function updateOrderStatusInFirestore(
  orderId: string,
  status: OrderStatus
): Promise<void> {
  const path = `orders/${orderId}`;
  try {
    await updateDoc(doc(db, 'orders', orderId), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function fetchAuthorizedCustomerProfiles(): Promise<CustomerProfile[]> {
  const path = 'users';
  try {
    const snap = await getDocs(collection(db, path));
    return snap.docs
      .map((d) => d.data() as CustomerProfile)
      .filter((profile) => profile.consentGiven);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}
