import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { AppView } from '../types';

interface NavbarProps {
  currentView: AppView;
  onNavigate: (view: AppView) => void;
  cartCount: number;
  onOpenCart: () => void;
  isAdmin: boolean;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentView,
  onNavigate,
  cartCount,
  onOpenCart,
  isAdmin,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems: { label: string; view: AppView }[] = [
    { label: 'Collections', view: 'catalog' },
    { label: 'Personalize', view: 'personalize' },
    { label: 'Wishlist', view: 'wishlist' },
    { label: 'Account', view: 'account' },
    ...(isAdmin ? [{ label: 'Admin', view: 'admin' as AppView }] : []),
  ];

  const handleNav = (view: AppView) => {
    setMobileOpen(false);
    onNavigate(view);
  };

  return (
    <header className="sticky top-0 z-40 bg-[#FAF9F7]/95 backdrop-blur-sm border-b border-[#E6E2DC]">
      <div className="max-w-[1360px] mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single text element wordmark */}
        <button
          type="button"
          onClick={() => handleNav('home')}
          className="font-editorial text-2xl sm:text-[26px] font-semibold tracking-tight text-[#1A1816] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#7A1F2B]"
        >
          StylesIndia
        </button>

        {/* Zone 2: 4–5 clean single-line text navigation links */}
        <nav
          aria-label="Primary"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#68625A]"
        >
          {navItems.map((item) => {
            const active = currentView === item.view;
            return (
              <button
                key={item.view}
                type="button"
                onClick={() => handleNav(item.view)}
                className={`py-1 transition-colors whitespace-nowrap shrink-0 border-b-2 ${
                  active
                    ? 'text-[#1A1816] border-[#7A1F2B]'
                    : 'border-transparent hover:text-[#1A1816] hover:border-[#E6E2DC]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenCart}
            className="px-4 py-2 text-xs sm:text-sm font-medium text-white bg-[#7A1F2B] hover:bg-[#5E1620] transition-colors whitespace-nowrap shrink-0 tabular-nums min-h-[40px]"
          >
            {cartCount > 0 ? `Bag (${cartCount})` : 'Bag'}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden w-10 h-10 flex items-center justify-center text-[#1A1816] border border-[#E6E2DC] bg-white"
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <nav
          aria-label="Mobile Navigation"
          className="md:hidden bg-white border-t border-[#E6E2DC] px-5 py-4 flex flex-col gap-1"
        >
          {navItems.map((item) => (
            <button
              key={item.view}
              type="button"
              onClick={() => handleNav(item.view)}
              className={`text-left py-3 px-2 text-sm font-medium border-b border-[#F2EFEA] last:border-b-0 ${
                currentView === item.view ? 'text-[#7A1F2B]' : 'text-[#1A1816]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>
      )}
    </header>
  );
};
