import React, { useState } from 'react';
import { LogOut, Trash2 } from 'lucide-react';
import { User } from 'firebase/auth';
import {
  AppView,
  CustomerProfile,
  OrderRecord,
  Product,
  formatINR,
} from '../types';

interface AccountViewProps {
  user: User | null;
  isAdmin: boolean;
  profile: CustomerProfile | null;
  orders: OrderRecord[];
  products: Product[];
  wishlistIds: string[];
  onSignIn: () => Promise<void>;
  onSignOut: () => Promise<void>;
  onNavigate: (view: AppView) => void;
  onCancelOrder: (orderId: string) => Promise<void>;
  onDeleteProfile: () => Promise<void>;
  onSelectProduct: (product: Product) => void;
}

export const AccountView: React.FC<AccountViewProps> = ({
  user,
  isAdmin,
  profile,
  orders,
  products,
  wishlistIds,
  onSignIn,
  onSignOut,
  onNavigate,
  onCancelOrder,
  onDeleteProfile,
  onSelectProduct,
}) => {
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [busyOrderId, setBusyOrderId] = useState<string | null>(null);
  const [notice, setNotice] = useState('');

  const handleCancel = async (orderId: string) => {
    setBusyOrderId(orderId);
    try {
      await onCancelOrder(orderId);
      setNotice('Order status updated to Cancelled.');
    } finally {
      setBusyOrderId(null);
    }
  };

  if (!user) {
    return (
      <div className="max-w-[1360px] mx-auto px-5 sm:px-8 py-14">
        <div className="max-w-xl mx-auto bg-white border border-[#E6E2DC] p-10 space-y-6">
          <div className="space-y-2">
            <p className="text-xs tracking-[0.14em] text-[#7A1F2B]">Customer Account</p>
            <h1 className="font-editorial text-3xl sm:text-4xl font-medium text-[#1A1816]">
              Sign in to StylesIndia
            </h1>
            <p className="text-sm text-[#68625A] leading-relaxed">
              Sign in securely with Google to sync your optional body measurements, preferred styles, wishlist, and order history across devices.
            </p>
          </div>

          <button
            type="button"
            onClick={onSignIn}
            className="w-full py-3.5 px-6 text-sm font-medium bg-[#7A1F2B] text-white hover:bg-[#5E1620] transition-colors"
          >
            Continue with Google
          </button>

          <p className="text-xs text-[#68625A] leading-relaxed border-t border-[#E6E2DC] pt-4">
            Prefer browsing first? You can explore the full catalogue and preview personalized recommendations without creating an account.
          </p>
        </div>
      </div>
    );
  }

  const wishlistedItems = products.filter((p) => wishlistIds.includes(p.id));

  return (
    <div className="max-w-[1360px] mx-auto px-5 sm:px-8 py-10 space-y-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#E6E2DC] pb-6">
        <div className="space-y-1.5">
          <p className="text-xs tracking-[0.14em] text-[#68625A]">
            Member Account {isAdmin ? '· Administrator' : ''}
          </p>
          <h1 className="font-editorial text-3xl sm:text-5xl font-medium text-[#1A1816]">
            {profile?.name || user.displayName || 'Your Account'}
          </h1>
          <p className="text-sm text-[#68625A]">{user.email}</p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {isAdmin && (
            <button
              type="button"
              onClick={() => onNavigate('admin')}
              className="px-4 py-2.5 text-xs font-medium bg-[#1A1816] text-white hover:bg-[#322E2A]"
            >
              Open Admin Dashboard
            </button>
          )}
          <button
            type="button"
            onClick={onSignOut}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium border border-[#E6E2DC] bg-white text-[#1A1816] hover:border-[#1A1816]"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sign Out
          </button>
        </div>
      </div>

      {notice && (
        <div className="bg-[#F2EFEA] border border-[#E6E2DC] px-4 py-3 text-xs text-[#1A1816]">
          {notice}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Saved Measurements & Preferences Summary */}
        <section className="lg:col-span-5 bg-white border border-[#E6E2DC] p-7 space-y-6">
          <div className="flex items-center justify-between border-b border-[#E6E2DC] pb-3">
            <h2 className="font-editorial text-2xl font-medium text-[#1A1816]">
              Fit & Style Profile
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('personalize')}
              className="text-xs font-medium text-[#7A1F2B] underline underline-offset-4 hover:text-[#5E1620]"
            >
              Edit Profile
            </button>
          </div>

          {profile ? (
            <dl className="grid grid-cols-2 gap-4 text-xs">
              <div>
                <dt className="text-[#68625A]">Preferred Size</dt>
                <dd className="font-semibold text-[#1A1816] mt-0.5">
                  {profile.preferredSize || 'Not set'}
                </dd>
              </div>
              <div>
                <dt className="text-[#68625A]">Preferred Fit</dt>
                <dd className="font-semibold text-[#1A1816] mt-0.5">
                  {profile.preferredFit || 'Not set'}
                </dd>
              </div>
              <div>
                <dt className="text-[#68625A]">Height / Weight</dt>
                <dd className="font-semibold text-[#1A1816] mt-0.5 tabular-nums">
                  {profile.heightDisplay || '—'} ·{' '}
                  {profile.weightKg ? `${profile.weightKg} kg` : '—'}
                </dd>
              </div>
              <div>
                <dt className="text-[#68625A]">Bust / Waist / Hip</dt>
                <dd className="font-semibold text-[#1A1816] mt-0.5 tabular-nums">
                  {profile.bustInches || '—'}" / {profile.waistInches || '—'}" /{' '}
                  {profile.hipInches || '—'}"
                </dd>
              </div>
              <div className="col-span-2">
                <dt className="text-[#68625A]">Favourite Colours</dt>
                <dd className="font-semibold text-[#1A1816] mt-0.5">
                  {profile.favouriteColours.length > 0
                    ? profile.favouriteColours.join(', ')
                    : 'Any palette'}
                </dd>
              </div>
              <div className="col-span-2">
                <dt className="text-[#68625A]">Preferred Occasions</dt>
                <dd className="font-semibold text-[#1A1816] mt-0.5">
                  {profile.preferredOccasions.length > 0
                    ? profile.preferredOccasions.join(', ')
                    : 'All occasions'}
                </dd>
              </div>
              <div className="col-span-2">
                <dt className="text-[#68625A]">Budget Range</dt>
                <dd className="font-semibold text-[#1A1816] mt-0.5 tabular-nums">
                  {profile.budgetMax > 0
                    ? `${formatINR(profile.budgetMin)} – ${formatINR(profile.budgetMax)}`
                    : 'Flexible'}
                </dd>
              </div>
            </dl>
          ) : (
            <div className="space-y-3 text-sm text-[#68625A]">
              <p>You have not saved a fit or measurement profile yet.</p>
              <button
                type="button"
                onClick={() => onNavigate('personalize')}
                className="px-4 py-2.5 text-xs font-medium bg-[#7A1F2B] text-white hover:bg-[#5E1620]"
              >
                Create Fit Profile
              </button>
            </div>
          )}

          {/* Data Privacy & Profile Deletion */}
          {profile && (
            <div className="border-t border-[#E6E2DC] pt-5 space-y-3">
              <p className="text-xs font-semibold text-[#1A1816]">Data & Privacy Control</p>
              {!confirmDelete ? (
                <button
                  type="button"
                  onClick={() => setConfirmDelete(true)}
                  className="inline-flex items-center gap-1.5 text-xs text-[#68625A] hover:text-[#7A1F2B]"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Delete My Profile & Measurements
                </button>
              ) : (
                <div className="bg-[#FAF9F7] border border-[#E6E2DC] p-3.5 space-y-2.5 text-xs">
                  <p className="text-[#1A1816]">
                    This permanently removes your saved personal details, measurements, and preferences from StylesIndia.
                  </p>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={async () => {
                        await onDeleteProfile();
                        setConfirmDelete(false);
                        setNotice('Your profile and measurement data have been deleted.');
                      }}
                      className="px-3 py-1.5 bg-[#7A1F2B] text-white font-medium"
                    >
                      Permanently Delete
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDelete(false)}
                      className="text-[#68625A] hover:text-[#1A1816]"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </section>

        {/* Order History */}
        <section className="lg:col-span-7 bg-white border border-[#E6E2DC] p-7 space-y-6">
          <div className="flex items-center justify-between border-b border-[#E6E2DC] pb-3">
            <h2 className="font-editorial text-2xl font-medium text-[#1A1816]">
              Order History
            </h2>
            <span className="text-xs text-[#68625A] tabular-nums">
              {orders.length} {orders.length === 1 ? 'order' : 'orders'}
            </span>
          </div>

          {orders.length === 0 ? (
            <div className="py-10 text-center space-y-3">
              <p className="text-sm text-[#68625A]">You have not placed any orders yet.</p>
              <button
                type="button"
                onClick={() => onNavigate('catalog')}
                className="px-5 py-2.5 text-xs font-medium bg-[#1A1816] text-white hover:bg-[#322E2A]"
              >
                Browse Collections
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {orders.map((order) => (
                <div
                  key={order.id}
                  className="border border-[#E6E2DC] bg-[#FAF9F7] p-5 space-y-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E6E2DC] pb-3 text-xs">
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-semibold text-[#1A1816]">
                        {order.orderNumber}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="text-[#68625A]">{order.paymentMethod}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span
                        className={`font-semibold ${
                          order.status === 'Cancelled'
                            ? 'text-[#68625A]'
                            : order.status === 'Delivered'
                            ? 'text-[#1F5E3B]'
                            : 'text-[#7A1F2B]'
                        }`}
                      >
                        Status: {order.status}
                      </span>
                      {order.status === 'Confirmed' && (
                        <button
                          type="button"
                          disabled={busyOrderId === order.id}
                          onClick={() => handleCancel(order.id)}
                          className="text-xs text-[#68625A] underline underline-offset-4 hover:text-[#7A1F2B]"
                        >
                          {busyOrderId === order.id ? 'Cancelling...' : 'Cancel Order'}
                        </button>
                      )}
                    </div>
                  </div>

                  <ul className="space-y-1.5 text-xs">
                    {order.items.map((item, idx) => (
                      <li
                        key={`${item.productId}-${item.size}-${idx}`}
                        className="flex justify-between gap-3"
                      >
                        <span className="text-[#1A1816]">
                          {item.name} · Size {item.size} × {item.quantity}
                        </span>
                        <span className="tabular-nums font-medium text-[#1A1816]">
                          {formatINR(item.unitPrice * item.quantity)}
                        </span>
                      </li>
                    ))}
                  </ul>

                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E6E2DC] pt-3 text-xs">
                    <span className="text-[#68625A]">
                      Delivering to {order.city}, {order.postalCode}
                    </span>
                    <span className="text-sm font-semibold text-[#1A1816] tabular-nums">
                      Total: {formatINR(order.totalAmount)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Quick Wishlist Links */}
          {wishlistedItems.length > 0 && (
            <div className="border-t border-[#E6E2DC] pt-6 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-sans text-xs font-semibold tracking-[0.12em] text-[#68625A]">
                  Saved Wishlist ({wishlistedItems.length})
                </h3>
                <button
                  type="button"
                  onClick={() => onNavigate('wishlist')}
                  className="text-xs text-[#7A1F2B] underline underline-offset-4"
                >
                  View All
                </button>
              </div>
              <div className="flex flex-wrap gap-3">
                {wishlistedItems.slice(0, 4).map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => onSelectProduct(p)}
                    className="text-xs text-[#1A1816] border border-[#E6E2DC] bg-[#FAF9F7] px-3 py-2 hover:border-[#7A1F2B] truncate max-w-[220px]"
                  >
                    {p.name}
                  </button>
                ))}
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
