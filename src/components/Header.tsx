import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { PageRoute } from '../types';
import { BrandWordmark } from './BrandWordmark';

interface HeaderProps {
  currentRoute: PageRoute;
  onNavigate: (route: PageRoute) => void;
  onOpenEnquiry: () => void;
}

const NAV_ITEMS: { label: string; route: PageRoute }[] = [
  { label: 'About', route: 'about' },
  { label: 'Education', route: 'education' },
  { label: 'Radio Programmes', route: 'radio' },
  { label: 'Marriage Connect', route: 'marriage-connect' },
  { label: 'MC Portfolio', route: 'mc-portfolio' },
  { label: 'Admin', route: 'admin' },
];

export const Header: React.FC<HeaderProps> = ({
  currentRoute,
  onNavigate,
  onOpenEnquiry,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNav = (route: PageRoute) => {
    onNavigate(route);
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-[#EDE4E5]">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-5 md:px-8 h-16 md:h-[72px] flex items-center justify-between gap-4 xl:gap-8">
        {/* Zone 1: Brand wordmark with heart */}
        <button
          type="button"
          onClick={() => handleNav('home')}
          className="text-[#171414] hover:text-[#C81E2B] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <BrandWordmark className="text-base sm:text-lg md:text-xl" />
        </button>

        {/* Zone 2: Single-line navigation links */}
        <nav
          aria-label="Primary navigation"
          className="hidden lg:flex items-center gap-4 xl:gap-6 text-[13px] xl:text-sm font-medium text-[#5C5454]"
        >
          {NAV_ITEMS.map((item) => {
            const active = currentRoute === item.route;
            return (
              <button
                key={item.route}
                type="button"
                onClick={() => handleNav(item.route)}
                className={`relative py-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  active ? 'text-[#C81E2B]' : 'hover:text-[#C81E2B]'
                }`}
              >
                {item.label}
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute left-0 right-0 -bottom-[2px] h-[2px] bg-[#C81E2B]"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single primary action button */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenEnquiry}
            className="hidden sm:inline-flex items-center justify-center px-5 py-2 text-sm font-medium text-white bg-[#C81E2B] hover:bg-[#A61621] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Enquire
          </button>

          <button
            type="button"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="lg:hidden inline-flex items-center justify-center w-10 h-10 text-[#171414] hover:text-[#C81E2B] transition-colors cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-[#EDE4E5] bg-white max-h-[calc(100vh-4rem)] overflow-y-auto shadow-sm">
          <nav className="max-w-[1200px] mx-auto px-4 sm:px-5 py-4 flex flex-col divide-y divide-[#EDE4E5]/70">
            {NAV_ITEMS.map((item) => {
              const active = currentRoute === item.route;
              return (
                <button
                  key={item.route}
                  type="button"
                  onClick={() => handleNav(item.route)}
                  className={`py-3 text-left text-base font-medium transition-colors cursor-pointer ${
                    active ? 'text-[#C81E2B]' : 'text-[#171414]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
            <div className="pt-4 pb-1">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenEnquiry();
                }}
                className="w-full py-3 text-center text-sm font-medium text-white bg-[#C81E2B] hover:bg-[#A61621] transition-colors cursor-pointer"
              >
                Enquire
              </button>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
};
