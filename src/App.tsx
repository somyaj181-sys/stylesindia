import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  User,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import {
  BOOTSTRAPPED_ADMIN_EMAIL,
  auth,
  db,
  googleProvider,
} from './lib/firebase';
import {
  createOrderInFirestore,
  deleteUserProfileFromFirestore,
  incrementProductViewCount,
  saveUserProfileToFirestore,
  subscribePublishedProducts,
  subscribeUserOrders,
  subscribeUserProfile,
  updateOrderStatusInFirestore,
} from './lib/storeService';
import {
  AppView,
  CartItem,
  CustomerProfile,
  OrderRecord,
  PaymentMethod,
  Product,
  SizeCode,
} from './types';
import { SEED_PRODUCTS } from './data/seedProducts';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { CartDrawer } from './components/CartDrawer';
import { HomeView } from './views/HomeView';
import { CatalogCategoryFilter, CatalogView } from './views/CatalogView';
import { ProductDetailView } from './views/ProductDetailView';
import { PersonalizeView } from './views/PersonalizeView';
import { WishlistView } from './views/WishlistView';
import { AccountView } from './views/AccountView';
import { AdminView } from './views/AdminView';

const CART_STORAGE_KEY = 'stylesindia_bag_v1';
const GUEST_PROFILE_STORAGE_KEY = 'stylesindia_guest_profile_v1';

function loadInitialCart(): CartItem[] {
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function loadGuestProfile(): CustomerProfile | null {
  try {
    const raw = window.localStorage.getItem(GUEST_PROFILE_STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as CustomerProfile;
  } catch {
    return null;
  }
}

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);

  const [firestoreProducts, setFirestoreProducts] = useState<Product[]>([]);
  const [userProfile, setUserProfile] = useState<CustomerProfile | null>(null);
  const [guestProfile, setGuestProfile] = useState<CustomerProfile | null>(() =>
    loadGuestProfile()
  );
  const [userOrders, setUserOrders] = useState<OrderRecord[]>([]);
  const [guestWishlist, setGuestWishlist] = useState<string[]>([]);

  const [currentView, setCurrentView] = useState<AppView>('home');
  const [catalogCategory, setCatalogCategory] = useState<CatalogCategoryFilter>('All');
  const [selectedProductId, setSelectedProductId] = useState<string | null>(null);
  const [anchorProductId, setAnchorProductId] = useState<string | null>(null);

  const [cart, setCart] = useState<CartItem[]>(() => loadInitialCart());
  const [cartOpen, setCartOpen] = useState(false);
  const [cartInitialStep, setCartInitialStep] = useState<'cart' | 'checkout'>('cart');
  const [toast, setToast] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 2600);
    return () => window.clearTimeout(t);
  }, [toast]);

  // Persist cart locally
  useEffect(() => {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage quota issues
    }
  }, [cart]);

  // Auth listener + Admin verification
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      if (!nextUser) {
        setIsAdmin(false);
        setUserProfile(null);
        setUserOrders([]);
        setAuthReady(true);
        return;
      }

      let adminFlag =
        Boolean(nextUser.emailVerified) &&
        nextUser.email === BOOTSTRAPPED_ADMIN_EMAIL;

      if (!adminFlag) {
        try {
          const adminDoc = await getDoc(doc(db, 'admins', nextUser.uid));
          adminFlag = adminDoc.exists();
        } catch {
          adminFlag = false;
        }
      }
      setIsAdmin(adminFlag);
      setAuthReady(true);
    });

    return () => unsub();
  }, []);

  // Products subscription (public published catalogue, or all docs for admin)
  useEffect(() => {
    if (!authReady) return;
    const unsub = subscribePublishedProducts((items) => {
      setFirestoreProducts(items);
    }, isAdmin);
    return () => unsub();
  }, [authReady, isAdmin]);

  // User profile & orders subscriptions (strictly when signed in)
  useEffect(() => {
    if (!authReady || !user) return;
    const unsubProfile = subscribeUserProfile(user.uid, (prof) => {
      setUserProfile(prof);
    });
    const unsubOrders = subscribeUserOrders(user.uid, (orders) => {
      setUserOrders(orders);
    });
    return () => {
      unsubProfile();
      unsubOrders();
    };
  }, [authReady, user]);

  // Use Firestore catalogue when populated, otherwise seamless curated seed catalogue
  const hasFirestoreProducts = firestoreProducts.length > 0;
  const products = useMemo(
    () => (hasFirestoreProducts ? firestoreProducts : SEED_PRODUCTS),
    [hasFirestoreProducts, firestoreProducts]
  );

  const activeProfile = user ? userProfile : guestProfile;
  const wishlistIds = user
    ? userProfile?.wishlistIds || guestWishlist
    : guestWishlist;

  const selectedProduct = useMemo(
    () => products.find((p) => p.id === selectedProductId) || null,
    [products, selectedProductId]
  );

  const anchorProduct = useMemo(
    () => products.find((p) => p.id === anchorProductId) || null,
    [products, anchorProductId]
  );

  const navigate = (view: AppView) => {
    setCurrentView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectCategory = (cat: CatalogCategoryFilter) => {
    setCatalogCategory(cat);
    navigate('catalog');
  };

  const handleSelectProduct = (product: Product) => {
    setSelectedProductId(product.id);
    navigate('product');
    if (hasFirestoreProducts && user?.emailVerified) {
      incrementProductViewCount(product.id);
    }
  };

  const handleOpenPersonalizeForProduct = (product: Product) => {
    setAnchorProductId(product.id);
    navigate('personalize');
  };

  const handleSignIn = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
      showToast('Signed in with Google.');
    } catch (err) {
      console.error('Sign-in failed:', err);
      showToast('Sign-in was cancelled or blocked.');
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
    showToast('Signed out.');
    if (currentView === 'admin') navigate('home');
  };

  const handleToggleWishlist = async (productId: string) => {
    const exists = wishlistIds.includes(productId);
    const nextIds = exists
      ? wishlistIds.filter((id) => id !== productId)
      : [...wishlistIds, productId].slice(0, 50);

    setGuestWishlist(nextIds);
    showToast(exists ? 'Removed from wishlist.' : 'Saved to wishlist.');

    if (user) {
      const base = userProfile || {
        name: user.displayName || 'Customer',
        email: user.email || '',
        phone: '',
        consentGiven: false,
        heightCm: 0,
        heightDisplay: '',
        weightKg: 0,
        bustInches: 0,
        waistInches: 0,
        hipInches: 0,
        preferredSize: '' as const,
        preferredFit: '' as const,
        favouriteColours: [],
        preferredCategories: [],
        preferredOccasions: [],
        budgetMin: 0,
        budgetMax: 0,
        wishlistIds: [],
      };
      await saveUserProfileToFirestore(user.uid, {
        ...base,
        wishlistIds: nextIds,
      });
    }
  };

  const handleSaveProfile = async (
    data: Omit<CustomerProfile, 'uid' | 'createdAt' | 'updatedAt'>
  ) => {
    if (user) {
      await saveUserProfileToFirestore(user.uid, {
        ...data,
        wishlistIds: wishlistIds,
      });
    } else {
      const nextGuest: CustomerProfile = {
        uid: 'guest',
        ...data,
        wishlistIds: guestWishlist,
      };
      setGuestProfile(nextGuest);
      try {
        window.localStorage.setItem(GUEST_PROFILE_STORAGE_KEY, JSON.stringify(nextGuest));
      } catch {
        // Ignore storage error
      }
    }
  };

  const handleDeleteProfile = async () => {
    if (user) {
      await deleteUserProfileFromFirestore(user.uid);
      setUserProfile(null);
    }
    setGuestProfile(null);
    try {
      window.localStorage.removeItem(GUEST_PROFILE_STORAGE_KEY);
    } catch {
      // Ignore
    }
  };

  const handleAddToCart = (product: Product, size: SizeCode, openDrawer = false) => {
    setCart((prev) => {
      const existing = prev.find(
        (item) => item.productId === product.id && item.size === size
      );
      if (existing) {
        return prev.map((item) =>
          item.productId === product.id && item.size === size
            ? { ...item, quantity: Math.min(item.quantity + 1, 10) }
            : item
        );
      }
      return [
        ...prev,
        {
          productId: product.id,
          productCode: product.productCode,
          name: product.name,
          size,
          quantity: 1,
          unitPrice: product.price,
          image: product.images[0] || '',
          colour: product.colour,
          fabric: product.fabric,
        },
      ];
    });
    if (openDrawer) {
      setCartInitialStep('cart');
      setCartOpen(true);
    } else {
      showToast(`Added ${product.name} (${size}) to bag.`);
    }
  };

  const handleBuyNow = (product: Product, size: SizeCode) => {
    handleAddToCart(product, size, false);
    setCartInitialStep('checkout');
    setCartOpen(true);
  };

  const handleUpdateQty = (productId: string, size: SizeCode, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.productId === productId && item.size === size
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemoveCartItem = (productId: string, size: SizeCode) => {
    setCart((prev) =>
      prev.filter((item) => !(item.productId === productId && item.size === size))
    );
  };

  const handlePlaceOrder = async (input: {
    customerName: string;
    customerEmail: string;
    customerPhone: string;
    shippingAddress: string;
    city: string;
    postalCode: string;
    paymentMethod: PaymentMethod;
    subtotal: number;
    shippingFee: number;
    totalAmount: number;
  }): Promise<OrderRecord> => {
    const orderItems = cart.map((i) => ({
      productId: i.productId,
      productCode: i.productCode,
      name: i.name,
      size: i.size,
      quantity: i.quantity,
      unitPrice: i.unitPrice,
      image: i.image,
    }));

    if (user) {
      const savedOrder = await createOrderInFirestore({
        userId: user.uid,
        ...input,
        items: orderItems,
      });
      setCart([]);
      return savedOrder;
    }

    // Simulated prototype order for guest checkout
    const simulatedOrder: OrderRecord = {
      id: `guest-${Date.now()}`,
      orderNumber: `SI-${Date.now().toString().slice(-6)}`,
      userId: 'guest',
      ...input,
      items: orderItems,
      status: 'Confirmed',
    };
    setCart([]);
    return simulatedOrder;
  };

  const handleCancelOrder = async (orderId: string) => {
    await updateOrderStatusInFirestore(orderId, 'Cancelled');
  };

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF9F7] text-[#1A1816]">
      <Navbar
        currentView={currentView}
        onNavigate={navigate}
        cartCount={cartCount}
        onOpenCart={() => {
          setCartInitialStep('cart');
          setCartOpen(true);
        }}
        isAdmin={isAdmin}
      />

      <main className="flex-1">
        {currentView === 'home' && (
          <HomeView
            products={products}
            profile={activeProfile}
            wishlistIds={wishlistIds}
            onSelectProduct={handleSelectProduct}
            onToggleWishlist={handleToggleWishlist}
            onNavigate={navigate}
            onSelectCategory={handleSelectCategory}
          />
        )}

        {currentView === 'catalog' && (
          <CatalogView
            products={products}
            initialCategory={catalogCategory}
            wishlistIds={wishlistIds}
            onSelectProduct={handleSelectProduct}
            onToggleWishlist={handleToggleWishlist}
            onCategoryChange={setCatalogCategory}
          />
        )}

        {currentView === 'product' && selectedProduct && (
          <ProductDetailView
            product={selectedProduct}
            allProducts={products}
            profile={activeProfile}
            wishlistIds={wishlistIds}
            onBack={() => navigate('catalog')}
            onSelectProduct={handleSelectProduct}
            onAddToCart={handleAddToCart}
            onBuyNow={handleBuyNow}
            onToggleWishlist={handleToggleWishlist}
            onOpenPersonalizeForProduct={handleOpenPersonalizeForProduct}
          />
        )}

        {currentView === 'personalize' && (
          <PersonalizeView
            profile={activeProfile}
            isSignedIn={Boolean(user)}
            userEmail={user?.email}
            userDisplayName={user?.displayName}
            products={products}
            anchorProduct={anchorProduct}
            wishlistIds={wishlistIds}
            onSaveProfile={handleSaveProfile}
            onDeleteProfile={handleDeleteProfile}
            onSignIn={handleSignIn}
            onSelectProduct={handleSelectProduct}
            onToggleWishlist={handleToggleWishlist}
            onClearAnchorProduct={() => setAnchorProductId(null)}
          />
        )}

        {currentView === 'wishlist' && (
          <WishlistView
            products={products}
            wishlistIds={wishlistIds}
            onSelectProduct={handleSelectProduct}
            onToggleWishlist={handleToggleWishlist}
            onNavigate={navigate}
          />
        )}

        {currentView === 'account' && (
          <AccountView
            user={user}
            isAdmin={isAdmin}
            profile={userProfile}
            orders={userOrders}
            products={products}
            wishlistIds={wishlistIds}
            onSignIn={handleSignIn}
            onSignOut={handleSignOut}
            onNavigate={navigate}
            onCancelOrder={handleCancelOrder}
            onDeleteProfile={handleDeleteProfile}
            onSelectProduct={handleSelectProduct}
          />
        )}

        {currentView === 'admin' && (
          <AdminView
            isAdmin={isAdmin}
            products={products}
            hasFirestoreProducts={hasFirestoreProducts}
            onSignIn={handleSignIn}
          />
        )}
      </main>

      <Footer onNavigate={navigate} onSelectCategory={handleSelectCategory} />

      <CartDrawer
        isOpen={cartOpen}
        initialStep={cartInitialStep}
        items={cart}
        profile={activeProfile}
        isSignedIn={Boolean(user)}
        userEmail={user?.email}
        userDisplayName={user?.displayName}
        onClose={() => setCartOpen(false)}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveCartItem}
        onSignIn={handleSignIn}
        onPlaceOrder={handlePlaceOrder}
      />

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 bg-[#1A1816] text-white px-5 py-3 text-xs font-medium shadow-lg border border-[#322E2A]"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
