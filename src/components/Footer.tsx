import React from 'react';
import { AppView, ProductCategory } from '../types';

interface FooterProps {
  onNavigate: (view: AppView) => void;
  onSelectCategory: (category: ProductCategory | 'All' | 'New Arrivals' | 'Best Sellers') => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate, onSelectCategory }) => {
  return (
    <footer className="bg-[#1A1816] text-[#E6E2DC] mt-24 border-t border-[#2E2A26]">
      <div className="max-w-[1360px] mx-auto px-5 sm:px-8 py-16 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-12">
        <div className="space-y-4">
          <h2 className="font-editorial text-2xl font-semibold text-white tracking-tight">
            StylesIndia
          </h2>
          <p className="text-sm text-[#B7B0A6] leading-relaxed max-w-xs">
            Heritage Indian weaves and contemporary silhouettes paired with consent-based fit guidance grounded in real garment measurements.
          </p>
        </div>

        <div className="space-y-3">
          <h3 className="font-sans text-xs font-semibold tracking-[0.14em] text-[#B7B0A6]">
            Collections
          </h3>
          <ul className="space-y-2.5 text-sm">
            {(
              [
                'Suits and Dress Materials',
                'Sarees',
                'Kurtis',
                'Dresses',
                'Dupattas',
                "Women's Ethnic Wear",
              ] as ProductCategory[]
            ).map((cat) => (
              <li key={cat}>
                <button
                  type="button"
                  onClick={() => onSelectCategory(cat)}
                  className="text-[#E6E2DC] hover:text-white underline-offset-4 hover:underline transition-colors text-left"
                >
                  {cat}
                </button>
              </li>
            ))}
          </ul>
        </div>

        <div className="space-y-3">
          <h3 className="font-sans text-xs font-semibold tracking-[0.14em] text-[#B7B0A6]">
            Personalization & Care
          </h3>
          <ul className="space-y-2.5 text-sm">
            <li>
              <button
                type="button"
                onClick={() => onNavigate('personalize')}
                className="text-[#E6E2DC] hover:text-white underline-offset-4 hover:underline transition-colors"
              >
                Fit & Preference Profile
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onNavigate('wishlist')}
                className="text-[#E6E2DC] hover:text-white underline-offset-4 hover:underline transition-colors"
              >
                Saved Wishlist
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onNavigate('account')}
                className="text-[#E6E2DC] hover:text-white underline-offset-4 hover:underline transition-colors"
              >
                Orders & Data Privacy
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onSelectCategory('New Arrivals')}
                className="text-[#E6E2DC] hover:text-white underline-offset-4 hover:underline transition-colors"
              >
                New Arrivals
              </button>
            </li>
          </ul>
        </div>

        <div className="space-y-3">
          <h3 className="font-sans text-xs font-semibold tracking-[0.14em] text-[#B7B0A6]">
            Atelier & Contact
          </h3>
          <div className="space-y-2 text-sm text-[#B7B0A6]">
            <p className="text-[#E6E2DC]">atelier@stylesindia.in</p>
            <p className="tabular-nums">+91 141 238 4920</p>
            <p>Johari Bazaar Studio, Jaipur · Kala Ghoda, Mumbai</p>
            <p className="text-xs pt-2">Mon–Sat, 10:00 AM – 7:00 PM IST</p>
          </div>
          <div className="flex items-center gap-5 pt-2 text-xs text-[#E6E2DC]">
            <a
              href="https://instagram.com"
              target="_blank"
              rel="noreferrer"
              className="hover:text-white underline-offset-4 hover:underline"
            >
              Instagram
            </a>
            <a
              href="https://pinterest.com"
              target="_blank"
              rel="noreferrer"
              className="hover:text-white underline-offset-4 hover:underline"
            >
              Pinterest
            </a>
            <a
              href="https://youtube.com"
              target="_blank"
              rel="noreferrer"
              className="hover:text-white underline-offset-4 hover:underline"
            >
              YouTube
            </a>
          </div>
        </div>
      </div>

      <div className="border-t border-[#2E2A26]">
        <div className="max-w-[1360px] mx-auto px-5 sm:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#9C948A]">
          <p>© {new Date().getFullYear()} StylesIndia Atelier. All rights reserved.</p>
          <p>Optional measurements are stored only with your consent and can be deleted anytime.</p>
        </div>
      </div>
    </footer>
  );
};
