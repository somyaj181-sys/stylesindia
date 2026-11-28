import React, { useEffect, useState } from 'react';
import { Check, Minus, Plus, Trash2, X } from 'lucide-react';
import {
  CartItem,
  CustomerProfile,
  OrderRecord,
  PaymentMethod,
  formatINR,
} from '../types';
import { ResilientImage } from './ResilientImage';

interface CartDrawerProps {
  isOpen: boolean;
  initialStep?: 'cart' | 'checkout';
  items: CartItem[];
  profile: CustomerProfile | null;
  isSignedIn: boolean;
  userEmail?: string | null;
  userDisplayName?: string | null;
  onClose: () => void;
  onUpdateQty: (productId: string, size: CartItem['size'], delta: number) => void;
  onRemoveItem: (productId: string, size: CartItem['size']) => void;
  onSignIn: () => Promise<void>;
  onPlaceOrder: (input: {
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
  }) => Promise<OrderRecord>;
}

const PAYMENT_METHODS: PaymentMethod[] = [
  'Cash on Delivery',
  'UPI',
  'Credit / Debit Card',
  'Net Banking',
];

export const CartDrawer: React.FC<CartDrawerProps> = ({
  isOpen,
  initialStep = 'cart',
  items,
  profile,
  isSignedIn,
  userEmail,
  userDisplayName,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onSignIn,
  onPlaceOrder,
}) => {
  const [step, setStep] = useState<'cart' | 'checkout' | 'confirmed'>(initialStep);
  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [shippingAddress, setShippingAddress] = useState('');
  const [city, setCity] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('Cash on Delivery');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [confirmedOrder, setConfirmedOrder] = useState<OrderRecord | null>(null);

  useEffect(() => {
    if (isOpen) {
      setStep(initialStep);
      setErrorMsg('');
      if (initialStep !== 'checkout') setConfirmedOrder(null);
    }
  }, [isOpen, initialStep]);

  useEffect(() => {
    setCustomerName((prev) => prev || profile?.name || userDisplayName || '');
    setCustomerEmail((prev) => prev || profile?.email || userEmail || '');
    setCustomerPhone((prev) => prev || profile?.phone || '');
  }, [profile, userDisplayName, userEmail]);

  if (!isOpen) return null;

  const subtotal = items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  const freeShippingThreshold = 2999;
  const shippingFee = subtotal === 0 || subtotal >= freeShippingThreshold ? 0 : 199;
  const totalAmount = subtotal + shippingFee;

  const handleCheckoutSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (items.length === 0) {
      setErrorMsg('Your bag is empty.');
      return;
    }
    if (
      !customerName.trim() ||
      customerPhone.trim().length < 6 ||
      shippingAddress.trim().length < 5 ||
      city.trim().length < 2 ||
      postalCode.trim().length < 4
    ) {
      setErrorMsg('Please complete all delivery details accurately.');
      return;
    }

    setSubmitting(true);
    try {
      const order = await onPlaceOrder({
        customerName: customerName.trim(),
        customerEmail: customerEmail.trim(),
        customerPhone: customerPhone.trim(),
        shippingAddress: shippingAddress.trim(),
        city: city.trim(),
        postalCode: postalCode.trim(),
        paymentMethod,
        subtotal,
        shippingFee,
        totalAmount,
      });
      setConfirmedOrder(order);
      setStep('confirmed');
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Unable to place order right now. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/45 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping Bag and Checkout"
    >
      <div className="w-full max-w-lg bg-[#FAF9F7] h-full flex flex-col border-l border-[#E6E2DC] shadow-2xl">
        {/* Drawer Header */}
        <div className="px-6 py-5 bg-white border-b border-[#E6E2DC] flex items-center justify-between">
          <div>
            <h2 className="font-editorial text-2xl font-medium text-[#1A1816]">
              {step === 'cart'
                ? 'Shopping Bag'
                : step === 'checkout'
                ? 'Delivery & Checkout'
                : 'Order Confirmed'}
            </h2>
            {step === 'cart' && (
              <p className="text-xs text-[#68625A] tabular-nums mt-0.5">
                {items.reduce((sum, i) => sum + i.quantity, 0)} items selected
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close bag"
            className="w-10 h-10 flex items-center justify-center text-[#1A1816] hover:text-[#7A1F2B]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Drawer Body */}
        <div className="flex-1 overflow-y-auto px-6 py-6">
          {step === 'cart' && (
            <>
              {items.length === 0 ? (
                <div className="py-16 text-center space-y-3">
                  <p className="font-editorial text-2xl text-[#1A1816]">Your bag is empty</p>
                  <p className="text-sm text-[#68625A] max-w-xs mx-auto">
                    Explore our curated Indian suits, Banarasi sarees, kurtis, and sheer dupattas to add garments.
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {subtotal < freeShippingThreshold && (
                    <div className="bg-white border border-[#E6E2DC] px-4 py-3 text-xs text-[#68625A] tabular-nums">
                      Add{' '}
                      <span className="font-semibold text-[#1A1816]">
                        {formatINR(freeShippingThreshold - subtotal)}
                      </span>{' '}
                      more for complimentary standard shipping.
                    </div>
                  )}

                  {items.map((item) => (
                    <div
                      key={`${item.productId}-${item.size}`}
                      className="bg-white border border-[#E6E2DC] p-4 flex gap-4"
                    >
                      <div className="w-20 aspect-[3/4] bg-[#F2EFEA] shrink-0 overflow-hidden">
                        <ResilientImage
                          src={item.image}
                          alt={item.name}
                          className="w-full h-full object-cover object-top"
                        />
                      </div>

                      <div className="flex-1 min-w-0 flex flex-col justify-between gap-2">
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <h3 className="font-sans text-sm font-semibold text-[#1A1816] leading-snug line-clamp-2">
                              {item.name}
                            </h3>
                            <button
                              type="button"
                              onClick={() => onRemoveItem(item.productId, item.size)}
                              aria-label={`Remove ${item.name}`}
                              className="text-[#68625A] hover:text-[#7A1F2B] p-1"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                          <p className="text-xs text-[#68625A] mt-1">
                            Size {item.size} · {item.colour}
                          </p>
                        </div>

                        <div className="flex items-center justify-between pt-1">
                          <div className="inline-flex items-center border border-[#E6E2DC] bg-[#FAF9F7]">
                            <button
                              type="button"
                              onClick={() => onUpdateQty(item.productId, item.size, -1)}
                              aria-label="Decrease quantity"
                              className="w-8 h-8 flex items-center justify-center text-[#1A1816] hover:bg-white"
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </button>
                            <span className="w-8 text-center text-xs font-medium tabular-nums">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => onUpdateQty(item.productId, item.size, 1)}
                              aria-label="Increase quantity"
                              className="w-8 h-8 flex items-center justify-center text-[#1A1816] hover:bg-white"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          <span className="text-sm font-semibold text-[#1A1816] tabular-nums">
                            {formatINR(item.unitPrice * item.quantity)}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}

          {step === 'checkout' && (
            <form id="checkout-form" onSubmit={handleCheckoutSubmit} className="space-y-6">
              {!isSignedIn && (
                <div className="bg-white border border-[#E6E2DC] p-4 space-y-2">
                  <p className="text-xs font-medium text-[#1A1816]">
                    Sign in to save this order to your Order History
                  </p>
                  <p className="text-xs text-[#68625A]">
                    Signing in with Google lets you track order status and manage cancellations from your Account page.
                  </p>
                  <button
                    type="button"
                    onClick={onSignIn}
                    className="mt-1 px-4 py-2 text-xs font-medium bg-[#1A1816] text-white hover:bg-[#322E2A]"
                  >
                    Sign In with Google
                  </button>
                </div>
              )}

              <div className="space-y-4 bg-white border border-[#E6E2DC] p-5">
                <h3 className="font-sans text-xs font-semibold tracking-[0.12em] text-[#68625A]">
                  Delivery Details
                </h3>

                <label className="block space-y-1">
                  <span className="text-xs font-medium text-[#1A1816]">Recipient Name *</span>
                  <input
                    type="text"
                    required
                    maxLength={100}
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Full name"
                    className="w-full px-3 py-2 text-sm bg-[#FAF9F7] border border-[#E6E2DC] focus:outline-none focus:border-[#7A1F2B]"
                  />
                </label>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <label className="block space-y-1">
                    <span className="text-xs font-medium text-[#1A1816]">Email</span>
                    <input
                      type="email"
                      maxLength={150}
                      value={customerEmail}
                      onChange={(e) => setCustomerEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full px-3 py-2 text-sm bg-[#FAF9F7] border border-[#E6E2DC] focus:outline-none focus:border-[#7A1F2B]"
                    />
                  </label>
                  <label className="block space-y-1">
                    <span className="text-xs font-medium text-[#1A1816]">Phone Number *</span>
                    <input
                      type="tel"
                      required
                      maxLength={24}
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      placeholder="+91 98765 43210"
                      className="w-full px-3 py-2 text-sm bg-[#FAF9F7] border border-[#E6E2DC] focus:outline-none focus:border-[#7A1F2B]"
                    />
                  </label>
                </div>

                <label className="block space-y-1">
                  <span className="text-xs font-medium text-[#1A1816]">Street Address *</span>
                  <textarea
                    required
                    rows={2}
                    maxLength={300}
                    value={shippingAddress}
                    onChange={(e) => setShippingAddress(e.target.value)}
                    placeholder="House/Flat no., street, landmark"
                    className="w-full px-3 py-2 text-sm bg-[#FAF9F7] border border-[#E6E2DC] focus:outline-none focus:border-[#7A1F2B]"
                  />
                </label>

                <div className="grid grid-cols-2 gap-3">
                  <label className="block space-y-1">
                    <span className="text-xs font-medium text-[#1A1816]">City *</span>
                    <input
                      type="text"
                      required
                      maxLength={80}
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder="Jaipur"
                      className="w-full px-3 py-2 text-sm bg-[#FAF9F7] border border-[#E6E2DC] focus:outline-none focus:border-[#7A1F2B]"
                    />
                  </label>
                  <label className="block space-y-1">
                    <span className="text-xs font-medium text-[#1A1816]">PIN Code *</span>
                    <input
                      type="text"
                      required
                      maxLength={16}
                      value={postalCode}
                      onChange={(e) => setPostalCode(e.target.value)}
                      placeholder="302003"
                      className="w-full px-3 py-2 text-sm tabular-nums bg-[#FAF9F7] border border-[#E6E2DC] focus:outline-none focus:border-[#7A1F2B]"
                    />
                  </label>
                </div>
              </div>

              <div className="space-y-3 bg-white border border-[#E6E2DC] p-5">
                <h3 className="font-sans text-xs font-semibold tracking-[0.12em] text-[#68625A]">
                  Payment Method (Simulated Checkout)
                </h3>
                <div className="space-y-2">
                  {PAYMENT_METHODS.map((method) => (
                    <label
                      key={method}
                      className={`flex items-center justify-between p-3 border cursor-pointer transition-colors ${
                        paymentMethod === method
                          ? 'border-[#7A1F2B] bg-[#FAF9F7]'
                          : 'border-[#E6E2DC] hover:border-[#1A1816]'
                      }`}
                    >
                      <span className="flex items-center gap-2.5 text-sm text-[#1A1816]">
                        <input
                          type="radio"
                          name="paymentMethod"
                          checked={paymentMethod === method}
                          onChange={() => setPaymentMethod(method)}
                          className="accent-[#7A1F2B]"
                        />
                        {method}
                      </span>
                      {method === 'Cash on Delivery' && (
                        <span className="text-xs text-[#68625A]">Pay at doorstep</span>
                      )}
                    </label>
                  ))}
                </div>
              </div>

              {errorMsg && <p className="text-xs text-[#7A1F2B] font-medium">{errorMsg}</p>}
            </form>
          )}

          {step === 'confirmed' && confirmedOrder && (
            <div className="bg-white border border-[#E6E2DC] p-7 space-y-6">
              <div className="w-11 h-11 bg-[#F2EFEA] border border-[#E6E2DC] flex items-center justify-center text-[#7A1F2B]">
                <Check className="w-5 h-5" />
              </div>
              <div className="space-y-2">
                <p className="font-mono text-xs text-[#7A1F2B]">
                  Order #{confirmedOrder.orderNumber} Confirmed — Preparing Shipment
                </p>
                <h3 className="font-editorial text-2xl font-medium text-[#1A1816]">
                  Thank you, {confirmedOrder.customerName}
                </h3>
                <p className="text-sm text-[#68625A] leading-relaxed">
                  Your order has been recorded with {confirmedOrder.paymentMethod}. Delivery destination: {confirmedOrder.shippingAddress}, {confirmedOrder.city} – {confirmedOrder.postalCode}.
                </p>
              </div>

              <div className="border-t border-[#E6E2DC] pt-4 space-y-2.5 text-xs">
                {confirmedOrder.items.map((item, idx) => (
                  <div
                    key={`${item.productId}-${item.size}-${idx}`}
                    className="flex items-center justify-between gap-3"
                  >
                    <span className="text-[#1A1816] truncate">
                      {item.name} ({item.size}) × {item.quantity}
                    </span>
                    <span className="tabular-nums font-medium text-[#1A1816] shrink-0">
                      {formatINR(item.unitPrice * item.quantity)}
                    </span>
                  </div>
                ))}
                <div className="border-t border-[#E6E2DC] pt-3 flex items-center justify-between font-semibold text-sm text-[#1A1816] tabular-nums">
                  <span>Total Payable</span>
                  <span>{formatINR(confirmedOrder.totalAmount)}</span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Drawer Footer Totals & Actions */}
        {step !== 'confirmed' && items.length > 0 && (
          <div className="px-6 py-5 bg-white border-t border-[#E6E2DC] space-y-4">
            <div className="space-y-1.5 text-xs tabular-nums">
              <div className="flex justify-between text-[#68625A]">
                <span>Subtotal</span>
                <span className="text-[#1A1816]">{formatINR(subtotal)}</span>
              </div>
              <div className="flex justify-between text-[#68625A]">
                <span>Shipping</span>
                <span className="text-[#1A1816]">
                  {shippingFee === 0 ? 'Complimentary' : formatINR(shippingFee)}
                </span>
              </div>
              <div className="flex justify-between text-sm font-semibold text-[#1A1816] pt-2 border-t border-[#E6E2DC]">
                <span>Final Amount</span>
                <span>{formatINR(totalAmount)}</span>
              </div>
            </div>

            {step === 'cart' ? (
              <button
                type="button"
                onClick={() => setStep('checkout')}
                className="w-full py-3.5 text-sm font-medium bg-[#7A1F2B] text-white hover:bg-[#5E1620] transition-colors"
              >
                Proceed to Checkout
              </button>
            ) : (
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setStep('cart')}
                  className="px-4 py-3.5 text-xs font-medium border border-[#E6E2DC] text-[#1A1816] hover:border-[#1A1816]"
                >
                  Back
                </button>
                <button
                  type="submit"
                  form="checkout-form"
                  disabled={submitting}
                  className="flex-1 py-3.5 text-sm font-medium bg-[#7A1F2B] text-white hover:bg-[#5E1620] disabled:opacity-60 transition-colors"
                >
                  {submitting ? 'Confirming Order...' : `Confirm Order · ${formatINR(totalAmount)}`}
                </button>
              </div>
            )}
          </div>
        )}

        {step === 'confirmed' && (
          <div className="px-6 py-5 bg-white border-t border-[#E6E2DC]">
            <button
              type="button"
              onClick={onClose}
              className="w-full py-3.5 text-sm font-medium bg-[#1A1816] text-white hover:bg-[#322E2A] transition-colors"
            >
              Continue Browsing
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
