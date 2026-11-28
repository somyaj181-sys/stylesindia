import React, { useEffect, useMemo, useState } from 'react';
import { Check, ShieldCheck, Trash2 } from 'lucide-react';
import {
  ALL_SIZES,
  COLOUR_FAMILIES,
  CustomerProfile,
  OCCASIONS,
  PRODUCT_CATEGORIES,
  Product,
  SizeCode,
} from '../types';
import { getPersonalizedRecommendations } from '../lib/recommendations';
import { ProductCard } from '../components/ProductCard';

interface PersonalizeViewProps {
  profile: CustomerProfile | null;
  isSignedIn: boolean;
  userEmail?: string | null;
  userDisplayName?: string | null;
  products: Product[];
  anchorProduct: Product | null;
  wishlistIds: string[];
  onSaveProfile: (
    data: Omit<CustomerProfile, 'uid' | 'createdAt' | 'updatedAt'>
  ) => Promise<void>;
  onDeleteProfile: () => Promise<void>;
  onSignIn: () => Promise<void>;
  onSelectProduct: (product: Product) => void;
  onToggleWishlist: (productId: string) => void;
  onClearAnchorProduct: () => void;
}

const HEIGHT_PRESETS: { label: string; cm: number }[] = [
  { label: `4'11" (150 cm)`, cm: 150 },
  { label: `5'0" (152 cm)`, cm: 152 },
  { label: `5'1" (155 cm)`, cm: 155 },
  { label: `5'2" (157 cm)`, cm: 157 },
  { label: `5'3" (160 cm)`, cm: 160 },
  { label: `5'4" (163 cm)`, cm: 163 },
  { label: `5'5" (165 cm)`, cm: 165 },
  { label: `5'6" (168 cm)`, cm: 168 },
  { label: `5'7" (170 cm)`, cm: 170 },
  { label: `5'8" (173 cm)`, cm: 173 },
  { label: `5'9" (175 cm)`, cm: 175 },
  { label: `5'10"+ (178 cm)`, cm: 178 },
];

export const PersonalizeView: React.FC<PersonalizeViewProps> = ({
  profile,
  isSignedIn,
  userEmail,
  userDisplayName,
  products,
  anchorProduct,
  wishlistIds,
  onSaveProfile,
  onDeleteProfile,
  onSignIn,
  onSelectProduct,
  onToggleWishlist,
  onClearAnchorProduct,
}) => {
  const [name, setName] = useState(profile?.name || userDisplayName || '');
  const [email, setEmail] = useState(profile?.email || userEmail || '');
  const [phone, setPhone] = useState(profile?.phone || '');
  const [consentGiven, setConsentGiven] = useState(profile?.consentGiven ?? true);

  const [heightDisplay, setHeightDisplay] = useState(profile?.heightDisplay || '');
  const [heightCm, setHeightCm] = useState<number>(profile?.heightCm || 0);
  const [weightKg, setWeightKg] = useState<string>(profile?.weightKg ? String(profile.weightKg) : '');
  const [bustInches, setBustInches] = useState<string>(profile?.bustInches ? String(profile.bustInches) : '');
  const [waistInches, setWaistInches] = useState<string>(profile?.waistInches ? String(profile.waistInches) : '');
  const [hipInches, setHipInches] = useState<string>(profile?.hipInches ? String(profile.hipInches) : '');

  const [preferredSize, setPreferredSize] = useState<SizeCode | ''>(profile?.preferredSize || '');
  const [preferredFit, setPreferredFit] = useState<'' | 'Loose' | 'Regular' | 'Fitted'>(
    profile?.preferredFit || ''
  );
  const [favouriteColours, setFavouriteColours] = useState<string[]>(
    profile?.favouriteColours || []
  );
  const [preferredCategories, setPreferredCategories] = useState<string[]>(
    profile?.preferredCategories || []
  );
  const [preferredOccasions, setPreferredOccasions] = useState<string[]>(
    profile?.preferredOccasions || []
  );
  const [budgetMin, setBudgetMin] = useState<string>(
    profile?.budgetMin ? String(profile.budgetMin) : ''
  );
  const [budgetMax, setBudgetMax] = useState<string>(
    profile?.budgetMax ? String(profile.budgetMax) : ''
  );

  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    if (profile) {
      setName(profile.name || userDisplayName || '');
      setEmail(profile.email || userEmail || '');
      setPhone(profile.phone || '');
      setConsentGiven(profile.consentGiven);
      setHeightDisplay(profile.heightDisplay || '');
      setHeightCm(profile.heightCm || 0);
      setWeightKg(profile.weightKg ? String(profile.weightKg) : '');
      setBustInches(profile.bustInches ? String(profile.bustInches) : '');
      setWaistInches(profile.waistInches ? String(profile.waistInches) : '');
      setHipInches(profile.hipInches ? String(profile.hipInches) : '');
      setPreferredSize(profile.preferredSize || '');
      setPreferredFit(profile.preferredFit || '');
      setFavouriteColours(profile.favouriteColours || []);
      setPreferredCategories(profile.preferredCategories || []);
      setPreferredOccasions(profile.preferredOccasions || []);
      setBudgetMin(profile.budgetMin ? String(profile.budgetMin) : '');
      setBudgetMax(profile.budgetMax ? String(profile.budgetMax) : '');
    } else if (userEmail || userDisplayName) {
      setName((prev) => prev || userDisplayName || '');
      setEmail((prev) => prev || userEmail || '');
    }
  }, [profile, userEmail, userDisplayName]);

  const toggleItem = (
    list: string[],
    setter: React.Dispatch<React.SetStateAction<string[]>>,
    value: string
  ) => {
    setter(list.includes(value) ? list.filter((i) => i !== value) : [...list, value]);
  };

  const liveDraftProfile: CustomerProfile = useMemo(
    () => ({
      uid: profile?.uid || 'guest',
      name: name.trim() || 'Guest Shopper',
      email: email.trim(),
      phone: phone.trim(),
      consentGiven,
      heightCm,
      heightDisplay,
      weightKg: Number(weightKg) || 0,
      bustInches: Number(bustInches) || 0,
      waistInches: Number(waistInches) || 0,
      hipInches: Number(hipInches) || 0,
      preferredSize,
      preferredFit,
      favouriteColours,
      preferredCategories,
      preferredOccasions,
      budgetMin: Number(budgetMin) || 0,
      budgetMax: Number(budgetMax) || 0,
      wishlistIds,
    }),
    [
      profile?.uid,
      name,
      email,
      phone,
      consentGiven,
      heightCm,
      heightDisplay,
      weightKg,
      bustInches,
      waistInches,
      hipInches,
      preferredSize,
      preferredFit,
      favouriteColours,
      preferredCategories,
      preferredOccasions,
      budgetMin,
      budgetMax,
      wishlistIds,
    ]
  );

  const recommendations = useMemo(
    () => getPersonalizedRecommendations(products, liveDraftProfile, anchorProduct, 6),
    [products, liveDraftProfile, anchorProduct]
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSavedNotice('');

    if (!name.trim()) {
      setErrorMsg('Please enter your name so we can personalize your profile.');
      return;
    }

    setSaving(true);
    try {
      await onSaveProfile({
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        consentGiven,
        heightCm,
        heightDisplay,
        weightKg: Number(weightKg) || 0,
        bustInches: Number(bustInches) || 0,
        waistInches: Number(waistInches) || 0,
        hipInches: Number(hipInches) || 0,
        preferredSize,
        preferredFit,
        favouriteColours,
        preferredCategories,
        preferredOccasions,
        budgetMin: Number(budgetMin) || 0,
        budgetMax: Number(budgetMax) || 0,
        wishlistIds,
      });
      setSavedNotice(
        isSignedIn
          ? 'Your profile and recommendations have been saved to your account.'
          : 'Your preferences are active for this session. Sign in with Google to save across devices.'
      );
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Unable to save profile. Please try again.'
      );
    } finally {
      setSaving(false);
    }
  };

  const handleSkipMeasurements = () => {
    setHeightDisplay('');
    setHeightCm(0);
    setWeightKg('');
    setBustInches('');
    setWaistInches('');
    setHipInches('');
  };

  const handleDelete = async () => {
    setSaving(true);
    try {
      await onDeleteProfile();
      setName(userDisplayName || '');
      setEmail(userEmail || '');
      setPhone('');
      handleSkipMeasurements();
      setPreferredSize('');
      setPreferredFit('');
      setFavouriteColours([]);
      setPreferredCategories([]);
      setPreferredOccasions([]);
      setBudgetMin('');
      setBudgetMax('');
      setConfirmDelete(false);
      setSavedNotice('Your measurement and preference profile has been permanently deleted.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-[1360px] mx-auto px-5 sm:px-8 py-10 space-y-16">
      {/* Header & Transparency Banner */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start border-b border-[#E6E2DC] pb-8">
        <div className="lg:col-span-7 space-y-3">
          <p className="text-xs tracking-[0.14em] text-[#7A1F2B]">
            Personalized Fashion Discovery
          </p>
          <h1
            className="font-editorial text-3xl sm:text-5xl font-medium text-[#1A1816]"
            style={{ textWrap: 'balance' }}
          >
            Your Fit & Style Profile
          </h1>
          <p className="text-[15px] text-[#68625A] leading-relaxed max-w-2xl">
            Share only what you are comfortable sharing. StylesIndia analyzes your optional garment measurements, colour preferences, and live stock availability to surface outfits that genuinely suit your proportions and are available in your size.
          </p>
        </div>

        <div className="lg:col-span-5 bg-[#F2EFEA] border border-[#E6E2DC] p-6 space-y-3">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#1A1816]">
            <ShieldCheck className="w-4 h-4 text-[#7A1F2B]" />
            Why We Ask & Your Data Control
          </div>
          <p className="text-xs text-[#68625A] leading-relaxed">
            Body measurements are completely optional and used solely to compare against actual garment dimensions and filter out unavailable sizes. Height and weight alone cannot guarantee fit—we always prioritize actual garment measurements and your preferred fit. You can skip optional fields, edit details, or delete your profile at any time.
          </p>
          {!isSignedIn && (
            <button
              type="button"
              onClick={onSignIn}
              className="text-xs font-medium text-[#7A1F2B] underline underline-offset-4 hover:text-[#5E1620]"
            >
              Sign in with Google to save your profile across sessions
            </button>
          )}
        </div>
      </div>

      {/* Selected Anchor Product Banner if arriving from PDP */}
      {anchorProduct && (
        <div className="bg-white border border-[#E6E2DC] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <p className="text-xs text-[#7A1F2B] font-medium">
              Personalizing Recommendations Around Selected Garment
            </p>
            <p className="text-sm font-semibold text-[#1A1816]">
              {anchorProduct.name}{' '}
              <span className="font-normal text-[#68625A]">
                ({anchorProduct.colour} · {anchorProduct.fabric})
              </span>
            </p>
          </div>
          <div className="flex items-center gap-4 text-xs">
            <button
              type="button"
              onClick={() => onSelectProduct(anchorProduct)}
              className="text-[#1A1816] underline underline-offset-4 hover:text-[#7A1F2B]"
            >
              Return to Product
            </button>
            <button
              type="button"
              onClick={onClearAnchorProduct}
              className="text-[#68625A] hover:text-[#1A1816]"
            >
              Clear Focus
            </button>
          </div>
        </div>
      )}

      {/* Measurement & Preferences Form */}
      <form onSubmit={handleSubmit} className="space-y-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Column 1: Personal Info & Optional Body Measurements */}
          <div className="lg:col-span-6 space-y-8">
            <section className="bg-white border border-[#E6E2DC] p-7 space-y-5">
              <div className="border-b border-[#E6E2DC] pb-3">
                <h2 className="font-editorial text-2xl font-medium text-[#1A1816]">
                  01. Personal Information
                </h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="block space-y-1.5 sm:col-span-2">
                  <span className="text-xs font-medium text-[#1A1816]">Full Name *</span>
                  <input
                    type="text"
                    required
                    maxLength={100}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g., Priya Sharma"
                    className="w-full px-3.5 py-2.5 text-sm bg-[#FAF9F7] border border-[#E6E2DC] text-[#1A1816] focus:outline-none focus:border-[#7A1F2B]"
                  />
                </label>

                <label className="block space-y-1.5">
                  <span className="text-xs font-medium text-[#1A1816]">Email Address</span>
                  <input
                    type="email"
                    maxLength={150}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="priya@example.com"
                    className="w-full px-3.5 py-2.5 text-sm bg-[#FAF9F7] border border-[#E6E2DC] text-[#1A1816] focus:outline-none focus:border-[#7A1F2B]"
                  />
                </label>

                <label className="block space-y-1.5">
                  <span className="text-xs font-medium text-[#1A1816]">
                    Phone Number <span className="text-[#68625A] font-normal">(Optional)</span>
                  </span>
                  <input
                    type="tel"
                    maxLength={24}
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98765 43210"
                    className="w-full px-3.5 py-2.5 text-sm bg-[#FAF9F7] border border-[#E6E2DC] text-[#1A1816] focus:outline-none focus:border-[#7A1F2B]"
                  />
                </label>
              </div>
            </section>

            <section className="bg-white border border-[#E6E2DC] p-7 space-y-5">
              <div className="flex items-center justify-between border-b border-[#E6E2DC] pb-3">
                <div>
                  <h2 className="font-editorial text-2xl font-medium text-[#1A1816]">
                    02. Body Measurements
                  </h2>
                  <p className="text-xs text-[#68625A] mt-0.5">
                    Every field below is optional. Skip any field you prefer not to enter.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleSkipMeasurements}
                  className="text-xs text-[#68625A] underline underline-offset-4 hover:text-[#1A1816] whitespace-nowrap"
                >
                  Skip All
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="block space-y-1.5">
                  <span className="text-xs font-medium text-[#1A1816]">
                    Height <span className="text-[#68625A] font-normal">(Optional)</span>
                  </span>
                  <select
                    value={heightDisplay}
                    onChange={(e) => {
                      const val = e.target.value;
                      setHeightDisplay(val);
                      const found = HEIGHT_PRESETS.find((h) => h.label === val);
                      setHeightCm(found ? found.cm : 0);
                    }}
                    className="w-full px-3.5 py-2.5 text-sm bg-[#FAF9F7] border border-[#E6E2DC] text-[#1A1816] focus:outline-none focus:border-[#7A1F2B]"
                  >
                    <option value="">Prefer not to specify</option>
                    {HEIGHT_PRESETS.map((h) => (
                      <option key={h.label} value={h.label}>
                        {h.label}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="block space-y-1.5">
                  <span className="text-xs font-medium text-[#1A1816]">
                    Weight in kg <span className="text-[#68625A] font-normal">(Optional)</span>
                  </span>
                  <input
                    type="number"
                    min={30}
                    max={200}
                    value={weightKg}
                    onChange={(e) => setWeightKg(e.target.value)}
                    placeholder="e.g., 58"
                    className="w-full px-3.5 py-2.5 text-sm tabular-nums bg-[#FAF9F7] border border-[#E6E2DC] text-[#1A1816] focus:outline-none focus:border-[#7A1F2B]"
                  />
                </label>

                <label className="block space-y-1.5">
                  <span className="text-xs font-medium text-[#1A1816]">
                    Chest / Bust (inches) <span className="text-[#68625A] font-normal">(Optional)</span>
                  </span>
                  <input
                    type="number"
                    min={24}
                    max={64}
                    step="0.5"
                    value={bustInches}
                    onChange={(e) => setBustInches(e.target.value)}
                    placeholder="e.g., 36"
                    className="w-full px-3.5 py-2.5 text-sm tabular-nums bg-[#FAF9F7] border border-[#E6E2DC] text-[#1A1816] focus:outline-none focus:border-[#7A1F2B]"
                  />
                </label>

                <label className="block space-y-1.5">
                  <span className="text-xs font-medium text-[#1A1816]">
                    Waist (inches) <span className="text-[#68625A] font-normal">(Optional)</span>
                  </span>
                  <input
                    type="number"
                    min={20}
                    max={60}
                    step="0.5"
                    value={waistInches}
                    onChange={(e) => setWaistInches(e.target.value)}
                    placeholder="e.g., 30"
                    className="w-full px-3.5 py-2.5 text-sm tabular-nums bg-[#FAF9F7] border border-[#E6E2DC] text-[#1A1816] focus:outline-none focus:border-[#7A1F2B]"
                  />
                </label>

                <label className="block space-y-1.5 sm:col-span-2">
                  <span className="text-xs font-medium text-[#1A1816]">
                    Hip (inches) <span className="text-[#68625A] font-normal">(Optional)</span>
                  </span>
                  <input
                    type="number"
                    min={26}
                    max={68}
                    step="0.5"
                    value={hipInches}
                    onChange={(e) => setHipInches(e.target.value)}
                    placeholder="e.g., 38"
                    className="w-full px-3.5 py-2.5 text-sm tabular-nums bg-[#FAF9F7] border border-[#E6E2DC] text-[#1A1816] focus:outline-none focus:border-[#7A1F2B]"
                  />
                </label>
              </div>
            </section>
          </div>

          {/* Column 2: Shopping Preferences & Consent */}
          <div className="lg:col-span-6 space-y-8">
            <section className="bg-white border border-[#E6E2DC] p-7 space-y-6">
              <div className="border-b border-[#E6E2DC] pb-3">
                <h2 className="font-editorial text-2xl font-medium text-[#1A1816]">
                  03. Shopping Preferences
                </h2>
              </div>

              {/* Preferred Clothing Size */}
              <div className="space-y-2.5">
                <span className="text-xs font-medium text-[#1A1816]">
                  Preferred Clothing Size
                </span>
                <div className="flex flex-wrap gap-2">
                  {ALL_SIZES.map((size) => {
                    const active = preferredSize === size;
                    return (
                      <button
                        key={size}
                        type="button"
                        onClick={() => setPreferredSize(active ? '' : size)}
                        className={`px-3.5 py-2 text-xs font-medium border transition-colors ${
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

              {/* Preferred Fit */}
              <div className="space-y-2.5">
                <span className="text-xs font-medium text-[#1A1816]">Preferred Fit</span>
                <div className="grid grid-cols-3 gap-2">
                  {(['Loose', 'Regular', 'Fitted'] as const).map((fit) => {
                    const active = preferredFit === fit;
                    return (
                      <button
                        key={fit}
                        type="button"
                        onClick={() => setPreferredFit(active ? '' : fit)}
                        className={`py-2.5 px-3 text-xs font-medium border transition-colors ${
                          active
                            ? 'bg-[#1A1816] text-white border-[#1A1816]'
                            : 'bg-[#FAF9F7] text-[#1A1816] border-[#E6E2DC] hover:border-[#1A1816]'
                        }`}
                      >
                        {fit}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Favourite Colour Shades */}
              <div className="space-y-2.5">
                <span className="text-xs font-medium text-[#1A1816]">
                  Favourite Colour Palettes
                </span>
                <div className="flex flex-wrap gap-2">
                  {COLOUR_FAMILIES.map((cf) => {
                    const active = favouriteColours.includes(cf);
                    return (
                      <button
                        key={cf}
                        type="button"
                        onClick={() => toggleItem(favouriteColours, setFavouriteColours, cf)}
                        className={`px-3.5 py-2 text-xs font-medium border transition-colors ${
                          active
                            ? 'bg-[#7A1F2B] text-white border-[#7A1F2B]'
                            : 'bg-[#FAF9F7] text-[#1A1816] border-[#E6E2DC] hover:border-[#1A1816]'
                        }`}
                      >
                        {cf} Shades
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Preferred Categories */}
              <div className="space-y-2.5">
                <span className="text-xs font-medium text-[#1A1816]">
                  Preferred Clothing Categories
                </span>
                <div className="flex flex-wrap gap-2">
                  {PRODUCT_CATEGORIES.map((cat) => {
                    const active = preferredCategories.includes(cat);
                    return (
                      <button
                        key={cat}
                        type="button"
                        onClick={() =>
                          toggleItem(preferredCategories, setPreferredCategories, cat)
                        }
                        className={`px-3 py-2 text-xs font-medium border transition-colors ${
                          active
                            ? 'bg-[#1A1816] text-white border-[#1A1816]'
                            : 'bg-[#FAF9F7] text-[#1A1816] border-[#E6E2DC] hover:border-[#1A1816]'
                        }`}
                      >
                        {cat}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Preferred Occasions */}
              <div className="space-y-2.5">
                <span className="text-xs font-medium text-[#1A1816]">
                  Preferred Occasions
                </span>
                <div className="flex flex-wrap gap-2">
                  {OCCASIONS.map((occ) => {
                    const active = preferredOccasions.includes(occ);
                    return (
                      <button
                        key={occ}
                        type="button"
                        onClick={() =>
                          toggleItem(preferredOccasions, setPreferredOccasions, occ)
                        }
                        className={`px-3 py-2 text-xs font-medium border transition-colors ${
                          active
                            ? 'bg-[#7A1F2B] text-white border-[#7A1F2B]'
                            : 'bg-[#FAF9F7] text-[#1A1816] border-[#E6E2DC] hover:border-[#1A1816]'
                        }`}
                      >
                        {occ}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Budget Range */}
              <div className="grid grid-cols-2 gap-4 pt-1">
                <label className="block space-y-1.5">
                  <span className="text-xs font-medium text-[#1A1816]">Min Budget (₹)</span>
                  <input
                    type="number"
                    min={0}
                    max={500000}
                    step={250}
                    value={budgetMin}
                    onChange={(e) => setBudgetMin(e.target.value)}
                    placeholder="1500"
                    className="w-full px-3.5 py-2.5 text-sm tabular-nums bg-[#FAF9F7] border border-[#E6E2DC] text-[#1A1816] focus:outline-none focus:border-[#7A1F2B]"
                  />
                </label>
                <label className="block space-y-1.5">
                  <span className="text-xs font-medium text-[#1A1816]">Max Budget (₹)</span>
                  <input
                    type="number"
                    min={0}
                    max={500000}
                    step={250}
                    value={budgetMax}
                    onChange={(e) => setBudgetMax(e.target.value)}
                    placeholder="10000"
                    className="w-full px-3.5 py-2.5 text-sm tabular-nums bg-[#FAF9F7] border border-[#E6E2DC] text-[#1A1816] focus:outline-none focus:border-[#7A1F2B]"
                  />
                </label>
              </div>

              {/* Explicit Consent Checkbox */}
              <label className="flex items-start gap-3 pt-3 border-t border-[#E6E2DC] cursor-pointer">
                <input
                  type="checkbox"
                  checked={consentGiven}
                  onChange={(e) => setConsentGiven(e.target.checked)}
                  className="mt-1 accent-[#7A1F2B]"
                />
                <span className="text-xs text-[#68625A] leading-relaxed">
                  I consent to StylesIndia using my saved preferences and optional measurements to personalize product and size recommendations. I understand I can edit or delete this profile at any time.
                </span>
              </label>

              {errorMsg && <p className="text-xs text-[#7A1F2B] font-medium">{errorMsg}</p>}
              {savedNotice && (
                <p className="text-xs text-[#1A1816] bg-[#F2EFEA] border border-[#E6E2DC] px-4 py-3 flex items-center gap-2">
                  <Check className="w-4 h-4 text-[#7A1F2B] shrink-0" />
                  {savedNotice}
                </p>
              )}

              <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                <button
                  type="submit"
                  disabled={saving}
                  className="px-6 py-3.5 text-sm font-medium bg-[#7A1F2B] text-white hover:bg-[#5E1620] disabled:opacity-60 transition-colors"
                >
                  {saving ? 'Saving Profile...' : 'Save Preferences'}
                </button>

                {profile && (
                  <div>
                    {!confirmDelete ? (
                      <button
                        type="button"
                        onClick={() => setConfirmDelete(true)}
                        className="inline-flex items-center gap-1.5 text-xs text-[#68625A] hover:text-[#7A1F2B] transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Delete Profile
                      </button>
                    ) : (
                      <div className="flex items-center gap-3 text-xs">
                        <span className="text-[#7A1F2B] font-medium">Confirm delete?</span>
                        <button
                          type="button"
                          onClick={handleDelete}
                          className="px-3 py-1.5 bg-[#7A1F2B] text-white font-medium"
                        >
                          Yes, Delete
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDelete(false)}
                          className="text-[#68625A] hover:text-[#1A1816]"
                        >
                          Cancel
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </section>
          </div>
        </div>
      </form>

      {/* Live Personalized Recommendation Output */}
      <section className="space-y-8 border-t border-[#E6E2DC] pt-12">
        <div className="space-y-1.5">
          <p className="text-xs tracking-[0.14em] text-[#7A1F2B]">
            Live Recommendation Preview
          </p>
          <h2 className="font-editorial text-3xl sm:text-4xl font-medium text-[#1A1816]">
            In-Stock Garments Tailored to You
          </h2>
          <p className="text-sm text-[#68625A] max-w-2xl">
            Every recommendation below verifies live inventory{preferredSize ? ` for size ${preferredSize}` : ''}. Products without stock in your preferred size are excluded automatically.
          </p>
        </div>

        {recommendations.all.length === 0 ? (
          <div className="bg-white border border-[#E6E2DC] p-10 text-center space-y-3">
            <h3 className="font-editorial text-2xl text-[#1A1816]">
              No exact stock matches for that size right now
            </h3>
            <p className="text-sm text-[#68625A]">
              Try clearing your preferred size filter or widening your colour palette to see available silhouettes.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {recommendations.all.map((rec) => (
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
        )}
      </section>
    </div>
  );
};
