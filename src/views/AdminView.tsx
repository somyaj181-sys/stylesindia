import React, { useEffect, useMemo, useState } from 'react';
import { Pencil, Plus, Trash2, Upload } from 'lucide-react';
import {
  ALL_SIZES,
  COLOUR_FAMILIES,
  ColourFamily,
  CustomerProfile,
  FIT_TYPES,
  FitType,
  OCCASIONS,
  OrderRecord,
  OrderStatus,
  PRODUCT_CATEGORIES,
  Product,
  ProductCategory,
  STANDARD_GARMENT_MEASUREMENTS,
  SizeCode,
  formatINR,
  getTotalStock,
} from '../types';
import { STUDIO_IMAGES } from '../data/seedProducts';
import {
  deleteProductFromFirestore,
  fetchAuthorizedCustomerProfiles,
  saveProductToFirestore,
  seedCatalogueToFirestore,
  subscribeAllOrdersForAdmin,
  updateOrderStatusInFirestore,
} from '../lib/storeService';
import { ResilientImage } from '../components/ResilientImage';

interface AdminViewProps {
  isAdmin: boolean;
  products: Product[];
  hasFirestoreProducts: boolean;
  onSignIn: () => Promise<void>;
}

type AdminTab = 'products' | 'orders' | 'customers' | 'performance';

const STUDIO_PRESET_IMAGES = [
  { label: 'Blush Chanderi Suit', url: STUDIO_IMAGES.heroCampaign },
  { label: 'Sage Chanderi Suit', url: STUDIO_IMAGES.chanderiSuit },
  { label: 'Crimson Banarasi Saree', url: STUDIO_IMAGES.banarasiSaree },
  { label: 'Indigo Blockprint Kurti', url: STUDIO_IMAGES.blockprintKurti },
  { label: 'Champagne Anarkali Dress', url: STUDIO_IMAGES.anarkaliDress },
  { label: 'Floral Organza Dupatta', url: STUDIO_IMAGES.organzaDupatta },
];

const ORDER_STATUSES: OrderStatus[] = [
  'Confirmed',
  'Processing',
  'Shipped',
  'Delivered',
  'Cancelled',
];

function emptyProductForm(): Omit<Product, 'id' | 'createdAt' | 'updatedAt'> {
  return {
    productCode: `SI-NEW-${Math.floor(100 + Math.random() * 899)}`,
    name: '',
    description: '',
    price: 3950,
    originalPrice: 4650,
    category: 'Suits and Dress Materials',
    fabric: 'Chanderi Silk',
    colour: 'Blush Rose',
    colourFamily: 'Pastel',
    occasion: 'Festive',
    careInstructions: 'Dry clean only. Steam iron on reverse.',
    fitType: 'Regular',
    images: [STUDIO_IMAGES.chanderiSuit],
    sizeStock: { XS: 4, S: 8, M: 10, L: 8, XL: 4, XXL: 2 },
    garmentMeasurements: STANDARD_GARMENT_MEASUREMENTS,
    tags: ['embroidered', 'pastel'],
    complementaryCategories: ['Dupattas'],
    isNewArrival: true,
    isBestSeller: false,
    isTrending: false,
    isPublished: true,
    popularityScore: 700,
    viewsCount: 0,
  };
}

export const AdminView: React.FC<AdminViewProps> = ({
  isAdmin,
  products,
  hasFirestoreProducts,
  onSignIn,
}) => {
  const [activeTab, setActiveTab] = useState<AdminTab>('products');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyProductForm());
  const [tagsInput, setTagsInput] = useState('embroidered, pastel');
  const [imageUrlInput, setImageUrlInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');

  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [customers, setCustomers] = useState<CustomerProfile[]>([]);

  useEffect(() => {
    if (!isAdmin) return;
    const unsubOrders = subscribeAllOrdersForAdmin((list) => setOrders(list));
    fetchAuthorizedCustomerProfiles()
      .then((list) => setCustomers(list))
      .catch(() => setCustomers([]));
    return () => unsubOrders();
  }, [isAdmin]);

  const metrics = useMemo(() => {
    const totalViews = products.reduce((sum, p) => sum + (p.viewsCount || 0), 0);
    const lowStockCount = products.filter((p) => getTotalStock(p) > 0 && getTotalStock(p) <= 10).length;
    const revenue = orders
      .filter((o) => o.status !== 'Cancelled')
      .reduce((sum, o) => sum + o.totalAmount, 0);
    const activeOrders = orders.filter((o) => o.status !== 'Cancelled').length;
    const aov = activeOrders > 0 ? revenue / activeOrders : 0;
    const topProducts = [...products].sort((a, b) => (b.viewsCount || 0) - (a.viewsCount || 0)).slice(0, 6);

    return {
      totalSkus: products.length,
      publishedSkus: products.filter((p) => p.isPublished).length,
      lowStockCount,
      totalViews,
      revenue,
      activeOrders,
      aov,
      topProducts,
    };
  }, [products, orders]);

  if (!isAdmin) {
    return (
      <div className="max-w-[1360px] mx-auto px-5 sm:px-8 py-16">
        <div className="max-w-lg mx-auto bg-white border border-[#E6E2DC] p-10 space-y-5">
          <p className="text-xs tracking-[0.14em] text-[#7A1F2B]">Restricted Area</p>
          <h1 className="font-editorial text-3xl font-medium text-[#1A1816]">
            Administrator Access Required
          </h1>
          <p className="text-sm text-[#68625A] leading-relaxed">
            Sign in with an authorized StylesIndia administrator account to add products, manage size inventory, review orders, and configure recommendation attributes.
          </p>
          <button
            type="button"
            onClick={onSignIn}
            className="px-5 py-3 text-xs font-medium bg-[#7A1F2B] text-white hover:bg-[#5E1620]"
          >
            Sign In with Google
          </button>
        </div>
      </div>
    );
  }

  const openCreateForm = () => {
    const fresh = emptyProductForm();
    setEditingId(null);
    setForm(fresh);
    setTagsInput(fresh.tags.join(', '));
    setImageUrlInput('');
    setShowForm(true);
    setStatusMessage('');
  };

  const openEditForm = (p: Product) => {
    setEditingId(p.id);
    setForm({
      productCode: p.productCode,
      name: p.name,
      description: p.description,
      price: p.price,
      originalPrice: p.originalPrice,
      category: p.category,
      fabric: p.fabric,
      colour: p.colour,
      colourFamily: p.colourFamily,
      occasion: p.occasion,
      careInstructions: p.careInstructions,
      fitType: p.fitType,
      images: p.images.length > 0 ? p.images : [STUDIO_IMAGES.chanderiSuit],
      sizeStock: { ...p.sizeStock },
      garmentMeasurements: p.garmentMeasurements || STANDARD_GARMENT_MEASUREMENTS,
      tags: [...p.tags],
      complementaryCategories: [...p.complementaryCategories],
      isNewArrival: p.isNewArrival,
      isBestSeller: p.isBestSeller,
      isTrending: p.isTrending,
      isPublished: p.isPublished,
      popularityScore: p.popularityScore,
      viewsCount: p.viewsCount,
    });
    setTagsInput(p.tags.join(', '));
    setImageUrlInput('');
    setShowForm(true);
    setStatusMessage('');
  };

  const handleSeed = async () => {
    setBusy(true);
    try {
      const count = await seedCatalogueToFirestore();
      setStatusMessage(`Published ${count} curated StylesIndia garments into Firestore.`);
    } finally {
      setBusy(false);
    }
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setStatusMessage('');
    try {
      const parsedTags = tagsInput
        .split(',')
        .map((t) => t.trim().toLowerCase())
        .filter(Boolean)
        .slice(0, 10);

      const finalImages = form.images.length > 0 ? form.images : [STUDIO_IMAGES.chanderiSuit];
      await saveProductToFirestore(
        {
          ...form,
          tags: parsedTags,
          images: finalImages,
        },
        editingId || undefined
      );
      setShowForm(false);
      setEditingId(null);
      setStatusMessage(
        editingId ? 'Product updated in live catalogue.' : 'New product published to catalogue.'
      );
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteProduct = async (id: string) => {
    setBusy(true);
    try {
      await deleteProductFromFirestore(id);
      setStatusMessage('Product removed from Firestore catalogue.');
    } finally {
      setBusy(false);
    }
  };

  const handleOrderStatusChange = async (orderId: string, status: OrderStatus) => {
    await updateOrderStatusInFirestore(orderId, status);
    setStatusMessage(`Order updated to ${status}.`);
  };

  const toggleComplementary = (cat: ProductCategory) => {
    const exists = form.complementaryCategories.includes(cat);
    setForm({
      ...form,
      complementaryCategories: exists
        ? form.complementaryCategories.filter((c) => c !== cat)
        : [...form.complementaryCategories, cat].slice(0, 6),
    });
  };

  const handleAddImageUrl = () => {
    const clean = imageUrlInput.trim();
    if (!clean) return;
    if (form.images.length >= 6) return;
    setForm({ ...form, images: [...form.images, clean] });
    setImageUrlInput('');
  };

  return (
    <div className="max-w-[1360px] mx-auto px-5 sm:px-8 py-10 space-y-8">
      {/* Admin Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#E6E2DC] pb-6">
        <div className="space-y-1.5">
          <p className="text-xs tracking-[0.14em] text-[#7A1F2B]">
            StylesIndia Management Console
          </p>
          <h1 className="font-editorial text-3xl sm:text-5xl font-medium text-[#1A1816]">
            Admin Dashboard
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {!hasFirestoreProducts && (
            <button
              type="button"
              disabled={busy}
              onClick={handleSeed}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium bg-[#1A1816] text-white hover:bg-[#322E2A]"
            >
              <Upload className="w-3.5 h-3.5" />
              Initialize 12-Item Catalogue in Firestore
            </button>
          )}
          <button
            type="button"
            onClick={openCreateForm}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium bg-[#7A1F2B] text-white hover:bg-[#5E1620]"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Product
          </button>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex flex-wrap items-center gap-1 bg-[#F2EFEA] p-1 border border-[#E6E2DC] w-fit">
        {(
          [
            { id: 'products', label: `Products & Inventory (${products.length})` },
            { id: 'orders', label: `Orders (${orders.length})` },
            { id: 'customers', label: `Consented Profiles (${customers.length})` },
            { id: 'performance', label: 'Performance & KPIs' },
          ] as { id: AdminTab; label: string }[]
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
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

      {statusMessage && (
        <div className="bg-white border border-[#E6E2DC] px-4 py-3 text-xs text-[#1A1816]">
          {statusMessage}
        </div>
      )}

      {/* Product Editor Drawer/Panel */}
      {showForm && (
        <form
          onSubmit={handleSaveProduct}
          className="bg-white border border-[#1A1816] p-7 space-y-6"
        >
          <div className="flex items-center justify-between border-b border-[#E6E2DC] pb-4">
            <h2 className="font-editorial text-2xl font-medium text-[#1A1816]">
              {editingId ? 'Edit Garment' : 'Add New Garment'}
            </h2>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="text-xs text-[#68625A] hover:text-[#1A1816]"
            >
              Cancel
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <label className="block space-y-1">
              <span className="text-xs font-medium text-[#1A1816]">Product Code *</span>
              <input
                type="text"
                required
                maxLength={32}
                value={form.productCode}
                onChange={(e) => setForm({ ...form, productCode: e.target.value.toUpperCase() })}
                placeholder="SI-SUT-014"
                className="w-full px-3 py-2 text-sm font-mono bg-[#FAF9F7] border border-[#E6E2DC]"
              />
            </label>

            <label className="block space-y-1 md:col-span-2">
              <span className="text-xs font-medium text-[#1A1816]">Product Title *</span>
              <input
                type="text"
                required
                minLength={2}
                maxLength={120}
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="e.g., Tara Ivory Silk Chanderi Suit"
                className="w-full px-3 py-2 text-sm bg-[#FAF9F7] border border-[#E6E2DC]"
              />
            </label>

            <label className="block space-y-1 md:col-span-3">
              <span className="text-xs font-medium text-[#1A1816]">Description *</span>
              <textarea
                required
                minLength={10}
                maxLength={1500}
                rows={3}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="w-full px-3 py-2 text-sm bg-[#FAF9F7] border border-[#E6E2DC]"
              />
            </label>

            <label className="block space-y-1">
              <span className="text-xs font-medium text-[#1A1816]">Selling Price (₹) *</span>
              <input
                type="number"
                required
                min={1}
                max={500000}
                value={form.price}
                onChange={(e) => setForm({ ...form, price: Number(e.target.value) })}
                className="w-full px-3 py-2 text-sm tabular-nums bg-[#FAF9F7] border border-[#E6E2DC]"
              />
            </label>

            <label className="block space-y-1">
              <span className="text-xs font-medium text-[#1A1816]">Original MRP (₹) *</span>
              <input
                type="number"
                required
                min={1}
                max={500000}
                value={form.originalPrice}
                onChange={(e) => setForm({ ...form, originalPrice: Number(e.target.value) })}
                className="w-full px-3 py-2 text-sm tabular-nums bg-[#FAF9F7] border border-[#E6E2DC]"
              />
            </label>

            <label className="block space-y-1">
              <span className="text-xs font-medium text-[#1A1816]">Category</span>
              <select
                value={form.category}
                onChange={(e) =>
                  setForm({ ...form, category: e.target.value as ProductCategory })
                }
                className="w-full px-3 py-2 text-sm bg-[#FAF9F7] border border-[#E6E2DC]"
              >
                {PRODUCT_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </label>

            <label className="block space-y-1">
              <span className="text-xs font-medium text-[#1A1816]">Fabric *</span>
              <input
                type="text"
                required
                maxLength={60}
                value={form.fabric}
                onChange={(e) => setForm({ ...form, fabric: e.target.value })}
                className="w-full px-3 py-2 text-sm bg-[#FAF9F7] border border-[#E6E2DC]"
              />
            </label>

            <label className="block space-y-1">
              <span className="text-xs font-medium text-[#1A1816]">Colour Shade *</span>
              <input
                type="text"
                required
                maxLength={40}
                value={form.colour}
                onChange={(e) => setForm({ ...form, colour: e.target.value })}
                className="w-full px-3 py-2 text-sm bg-[#FAF9F7] border border-[#E6E2DC]"
              />
            </label>

            <label className="block space-y-1">
              <span className="text-xs font-medium text-[#1A1816]">Colour Family</span>
              <select
                value={form.colourFamily}
                onChange={(e) =>
                  setForm({ ...form, colourFamily: e.target.value as ColourFamily })
                }
                className="w-full px-3 py-2 text-sm bg-[#FAF9F7] border border-[#E6E2DC]"
              >
                {COLOUR_FAMILIES.map((cf) => (
                  <option key={cf} value={cf}>
                    {cf}
                  </option>
                ))}
              </select>
            </label>

            <label className="block space-y-1">
              <span className="text-xs font-medium text-[#1A1816]">Occasion</span>
              <select
                value={form.occasion}
                onChange={(e) => setForm({ ...form, occasion: e.target.value })}
                className="w-full px-3 py-2 text-sm bg-[#FAF9F7] border border-[#E6E2DC]"
              >
                {OCCASIONS.map((occ) => (
                  <option key={occ} value={occ}>
                    {occ}
                  </option>
                ))}
              </select>
            </label>

            <label className="block space-y-1">
              <span className="text-xs font-medium text-[#1A1816]">Fit Type</span>
              <select
                value={form.fitType}
                onChange={(e) => setForm({ ...form, fitType: e.target.value as FitType })}
                className="w-full px-3 py-2 text-sm bg-[#FAF9F7] border border-[#E6E2DC]"
              >
                {FIT_TYPES.map((ft) => (
                  <option key={ft} value={ft}>
                    {ft}
                  </option>
                ))}
              </select>
            </label>

            <label className="block space-y-1">
              <span className="text-xs font-medium text-[#1A1816]">Care Instructions *</span>
              <input
                type="text"
                required
                maxLength={250}
                value={form.careInstructions}
                onChange={(e) => setForm({ ...form, careInstructions: e.target.value })}
                className="w-full px-3 py-2 text-sm bg-[#FAF9F7] border border-[#E6E2DC]"
              />
            </label>
          </div>

          {/* Product Photography Selector */}
          <div className="space-y-3 border-t border-[#E6E2DC] pt-5">
            <span className="text-xs font-semibold text-[#1A1816]">
              Product Photographs (up to 6)
            </span>
            <div className="flex flex-wrap gap-2">
              {STUDIO_PRESET_IMAGES.map((preset) => {
                const selected = form.images.includes(preset.url);
                return (
                  <button
                    key={preset.url}
                    type="button"
                    onClick={() => {
                      if (selected) {
                        if (form.images.length > 1) {
                          setForm({
                            ...form,
                            images: form.images.filter((i) => i !== preset.url),
                          });
                        }
                      } else if (form.images.length < 6) {
                        setForm({ ...form, images: [...form.images, preset.url] });
                      }
                    }}
                    className={`px-3 py-1.5 text-xs border transition-colors ${
                      selected
                        ? 'bg-[#1A1816] text-white border-[#1A1816]'
                        : 'bg-[#FAF9F7] text-[#1A1816] border-[#E6E2DC]'
                    }`}
                  >
                    {preset.label}
                  </button>
                );
              })}
            </div>
            <div className="flex gap-2 max-w-lg">
              <input
                type="url"
                value={imageUrlInput}
                onChange={(e) => setImageUrlInput(e.target.value)}
                placeholder="Or paste image path / HTTPS URL"
                className="flex-1 px-3 py-2 text-xs bg-[#FAF9F7] border border-[#E6E2DC]"
              />
              <button
                type="button"
                onClick={handleAddImageUrl}
                className="px-3.5 py-2 text-xs font-medium border border-[#1A1816] text-[#1A1816]"
              >
                Add Image
              </button>
            </div>
          </div>

          {/* Size & Inventory Matrix */}
          <div className="space-y-3 border-t border-[#E6E2DC] pt-5">
            <span className="text-xs font-semibold text-[#1A1816]">
              Inventory Stock by Size (set 0 for out of stock)
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-3">
              {ALL_SIZES.map((size: SizeCode) => (
                <label key={size} className="block space-y-1">
                  <span className="text-xs text-[#68625A]">{size}</span>
                  <input
                    type="number"
                    min={0}
                    max={10000}
                    value={form.sizeStock[size] ?? 0}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        sizeStock: {
                          ...form.sizeStock,
                          [size]: Math.max(0, Number(e.target.value) || 0),
                        },
                      })
                    }
                    className="w-full px-2.5 py-1.5 text-xs tabular-nums bg-[#FAF9F7] border border-[#E6E2DC]"
                  />
                </label>
              ))}
            </div>
          </div>

          {/* Recommendation Attributes */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 border-t border-[#E6E2DC] pt-5">
            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-[#1A1816]">
                Recommendation Tags (comma-separated)
              </span>
              <input
                type="text"
                value={tagsInput}
                onChange={(e) => setTagsInput(e.target.value)}
                placeholder="embroidered, pastel, zari, festive"
                className="w-full px-3 py-2 text-xs bg-[#FAF9F7] border border-[#E6E2DC]"
              />
            </label>

            <div className="space-y-1.5">
              <span className="text-xs font-semibold text-[#1A1816]">
                Complementary Cross-Sell Categories
              </span>
              <div className="flex flex-wrap gap-1.5">
                {PRODUCT_CATEGORIES.map((cat) => {
                  const active = form.complementaryCategories.includes(cat);
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => toggleComplementary(cat)}
                      className={`px-2.5 py-1 text-xs border ${
                        active
                          ? 'bg-[#7A1F2B] text-white border-[#7A1F2B]'
                          : 'bg-[#FAF9F7] text-[#1A1816] border-[#E6E2DC]'
                      }`}
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Merchandising Flags */}
          <div className="flex flex-wrap items-center gap-6 border-t border-[#E6E2DC] pt-4 text-xs">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={form.isPublished}
                onChange={(e) => setForm({ ...form, isPublished: e.target.checked })}
                className="accent-[#7A1F2B]"
              />
              Published in Storefront
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={form.isNewArrival}
                onChange={(e) => setForm({ ...form, isNewArrival: e.target.checked })}
                className="accent-[#7A1F2B]"
              />
              New Arrival
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={form.isTrending}
                onChange={(e) => setForm({ ...form, isTrending: e.target.checked })}
                className="accent-[#7A1F2B]"
              />
              Trending
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={form.isBestSeller}
                onChange={(e) => setForm({ ...form, isBestSeller: e.target.checked })}
                className="accent-[#7A1F2B]"
              />
              Best Seller
            </label>
          </div>

          <div className="flex items-center gap-3 pt-2">
            <button
              type="submit"
              disabled={busy}
              className="px-6 py-3 text-xs font-medium bg-[#7A1F2B] text-white hover:bg-[#5E1620] disabled:opacity-60"
            >
              {busy ? 'Saving...' : editingId ? 'Save Product Changes' : 'Publish Product'}
            </button>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="px-4 py-3 text-xs text-[#68625A] hover:text-[#1A1816]"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* TAB 1: Products & Inventory */}
      {activeTab === 'products' && (
        <div className="bg-white border border-[#E6E2DC] overflow-x-auto">
          <table className="w-full text-left text-xs tabular-nums">
            <thead className="border-b border-[#E6E2DC] bg-[#FAF9F7] text-[#68625A]">
              <tr>
                <th className="py-3.5 px-4 font-medium">Garment</th>
                <th className="py-3.5 px-4 font-medium">Code</th>
                <th className="py-3.5 px-4 font-medium">Category</th>
                <th className="py-3.5 px-4 font-medium">Price</th>
                <th className="py-3.5 px-4 font-medium">Total Stock</th>
                <th className="py-3.5 px-4 font-medium">Visibility</th>
                <th className="py-3.5 px-4 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F2EFEA]">
              {products.map((p) => {
                const totalStock = getTotalStock(p);
                return (
                  <tr key={p.id} className="hover:bg-[#FAF9F7]">
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-12 bg-[#F2EFEA] shrink-0 overflow-hidden">
                          <ResilientImage
                            src={p.images[0]}
                            alt={p.name}
                            className="w-full h-full object-cover object-top"
                          />
                        </div>
                        <div className="min-w-0">
                          <p className="font-medium text-[#1A1816] truncate max-w-[260px]">
                            {p.name}
                          </p>
                          <p className="text-[#68625A]">
                            {p.colour} · {p.fabric}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 font-mono text-[#68625A]">{p.productCode}</td>
                    <td className="py-3.5 px-4 text-[#1A1816]">{p.category}</td>
                    <td className="py-3.5 px-4 font-medium text-[#1A1816]">
                      {formatINR(p.price)}
                    </td>
                    <td className="py-3.5 px-4">
                      <span
                        className={
                          totalStock === 0
                            ? 'text-[#7A1F2B] font-semibold'
                            : totalStock <= 10
                            ? 'text-[#9B7A3E] font-medium'
                            : 'text-[#1A1816]'
                        }
                      >
                        {totalStock} units
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-[#68625A]">
                      {p.isPublished ? 'Published' : 'Draft'}
                    </td>
                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => openEditForm(p)}
                        className="inline-flex items-center gap-1 text-[#1A1816] hover:text-[#7A1F2B] mr-4"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                        Edit
                      </button>
                      {hasFirestoreProducts && (
                        <button
                          type="button"
                          onClick={() => handleDeleteProduct(p.id)}
                          className="inline-flex items-center gap-1 text-[#68625A] hover:text-[#7A1F2B]"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          Delete
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* TAB 2: Orders */}
      {activeTab === 'orders' && (
        <div className="bg-white border border-[#E6E2DC] overflow-x-auto">
          {orders.length === 0 ? (
            <div className="p-10 text-center text-sm text-[#68625A]">
              No orders recorded yet. Orders placed via checkout will appear here in real time.
            </div>
          ) : (
            <table className="w-full text-left text-xs tabular-nums">
              <thead className="border-b border-[#E6E2DC] bg-[#FAF9F7] text-[#68625A]">
                <tr>
                  <th className="py-3.5 px-4 font-medium">Order #</th>
                  <th className="py-3.5 px-4 font-medium">Customer</th>
                  <th className="py-3.5 px-4 font-medium">Items</th>
                  <th className="py-3.5 px-4 font-medium">Payment</th>
                  <th className="py-3.5 px-4 font-medium">Total</th>
                  <th className="py-3.5 px-4 font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F2EFEA]">
                {orders.map((order) => (
                  <tr key={order.id}>
                    <td className="py-3.5 px-4 font-mono font-semibold text-[#1A1816]">
                      {order.orderNumber}
                    </td>
                    <td className="py-3.5 px-4">
                      <p className="font-medium text-[#1A1816]">{order.customerName}</p>
                      <p className="text-[#68625A]">
                        {order.city} · {order.customerPhone}
                      </p>
                    </td>
                    <td className="py-3.5 px-4 text-[#1A1816]">
                      {order.items.map((i) => `${i.name} (${i.size}×${i.quantity})`).join(', ')}
                    </td>
                    <td className="py-3.5 px-4 text-[#68625A]">{order.paymentMethod}</td>
                    <td className="py-3.5 px-4 font-semibold text-[#1A1816]">
                      {formatINR(order.totalAmount)}
                    </td>
                    <td className="py-3.5 px-4">
                      <select
                        value={order.status}
                        onChange={(e) =>
                          handleOrderStatusChange(order.id, e.target.value as OrderStatus)
                        }
                        aria-label={`Status for order ${order.orderNumber}`}
                        className="px-2.5 py-1.5 text-xs bg-[#FAF9F7] border border-[#E6E2DC] text-[#1A1816]"
                      >
                        {ORDER_STATUSES.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {/* TAB 3: Consented Customer Profiles */}
      {activeTab === 'customers' && (
        <div className="bg-white border border-[#E6E2DC] overflow-x-auto">
          {customers.length === 0 ? (
            <div className="p-10 text-center text-sm text-[#68625A]">
              No consented customer measurement profiles stored yet.
            </div>
          ) : (
            <table className="w-full text-left text-xs tabular-nums">
              <thead className="border-b border-[#E6E2DC] bg-[#FAF9F7] text-[#68625A]">
                <tr>
                  <th className="py-3.5 px-4 font-medium">Customer</th>
                  <th className="py-3.5 px-4 font-medium">Size & Fit</th>
                  <th className="py-3.5 px-4 font-medium">Palette</th>
                  <th className="py-3.5 px-4 font-medium">Occasions</th>
                  <th className="py-3.5 px-4 font-medium">Budget</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F2EFEA]">
                {customers.map((c) => (
                  <tr key={c.uid}>
                    <td className="py-3.5 px-4">
                      <p className="font-medium text-[#1A1816]">{c.name}</p>
                      <p className="text-[#68625A]">{c.email}</p>
                    </td>
                    <td className="py-3.5 px-4 text-[#1A1816]">
                      {c.preferredSize || '—'} · {c.preferredFit || '—'}
                    </td>
                    <td className="py-3.5 px-4 text-[#68625A]">
                      {c.favouriteColours.join(', ') || '—'}
                    </td>
                    <td className="py-3.5 px-4 text-[#68625A]">
                      {c.preferredOccasions.join(', ') || '—'}
                    </td>
                    <td className="py-3.5 px-4 text-[#1A1816]">
                      {c.budgetMax > 0
                        ? `${formatINR(c.budgetMin)} – ${formatINR(c.budgetMax)}`
                        : 'Flexible'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {/* TAB 4: Performance & KPIs */}
      {activeTab === 'performance' && (
        <div className="space-y-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 tabular-nums">
            <div className="bg-white border border-[#E6E2DC] p-6 space-y-1.5">
              <p className="text-xs text-[#68625A]">Published Catalogue</p>
              <p className="font-editorial text-3xl font-medium text-[#1A1816]">
                {metrics.publishedSkus} / {metrics.totalSkus}
              </p>
              <p className="text-xs text-[#68625A]">
                {metrics.lowStockCount} low-stock SKUs
              </p>
            </div>

            <div className="bg-white border border-[#E6E2DC] p-6 space-y-1.5">
              <p className="text-xs text-[#68625A]">Product Detail Views</p>
              <p className="font-editorial text-3xl font-medium text-[#1A1816]">
                {metrics.totalViews.toLocaleString('en-IN')}
              </p>
              <p className="text-xs text-[#68625A]">Across active catalogue</p>
            </div>

            <div className="bg-white border border-[#E6E2DC] p-6 space-y-1.5">
              <p className="text-xs text-[#68625A]">Gross Order Value</p>
              <p className="font-editorial text-3xl font-medium text-[#1A1816]">
                {formatINR(metrics.revenue)}
              </p>
              <p className="text-xs text-[#68625A]">{metrics.activeOrders} active orders</p>
            </div>

            <div className="bg-white border border-[#E6E2DC] p-6 space-y-1.5">
              <p className="text-xs text-[#68625A]">Average Order Value</p>
              <p className="font-editorial text-3xl font-medium text-[#1A1816]">
                {formatINR(metrics.aov)}
              </p>
              <p className="text-xs text-[#68625A]">
                {customers.length} consented fit profiles
              </p>
            </div>
          </div>

          <div className="bg-white border border-[#E6E2DC] p-6 space-y-4">
            <h2 className="font-editorial text-2xl font-medium text-[#1A1816]">
              Top Viewed Garments
            </h2>
            <div className="divide-y divide-[#F2EFEA] text-xs tabular-nums">
              {metrics.topProducts.map((p) => (
                <div
                  key={p.id}
                  className="py-3 flex items-center justify-between gap-4"
                >
                  <div className="min-w-0">
                    <p className="font-medium text-[#1A1816] truncate">{p.name}</p>
                    <p className="text-[#68625A]">
                      {p.category} · {formatINR(p.price)}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="font-semibold text-[#1A1816]">{p.viewsCount} views</p>
                    <p className="text-[#68625A]">{getTotalStock(p)} in stock</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
