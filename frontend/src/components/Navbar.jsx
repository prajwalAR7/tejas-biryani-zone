import React, { useState } from 'react';
import {
  Clock,
  PhoneCall,
  ShoppingBag,
  ChevronDown,
  Menu,
  X,
  User,
  Bike,
  ShieldCheck,
} from 'lucide-react';
import BrandLogo from './BrandLogo';

export default function Navbar({
  activeView,
  setActiveView,
  cartCount,
  currentUser,
  handiState,
  onOpenCart,
  onOpenTracker,
  onOpenAuthOrAccount,
  onOrderOnline,
  backendOnline,
}) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [pagesOpen, setPagesOpen] = useState(false);

  const hoursLabel = handiState?.openTime && handiState?.closeTime
    ? `Mon-Sun: ${handiState.openTime} - ${handiState.closeTime}`
    : 'Mon-Fri: 11:30am - 11pm, Sat-Sun: 11am - 11:30pm';

  const handleNav = (view) => {
    setActiveView(view);
    setMobileOpen(false);
    setPagesOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const scrollToSection = (id) => {
    setMobileOpen(false);
    setPagesOpen(false);
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-white shadow-[0_2px_18px_rgba(0,0,0,0.04)]">
      {/* Top Utility Bar */}
      <div className="border-b border-gray-100 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-2 text-[11px] text-[#555] sm:px-6">
          <div className="flex items-center gap-2 truncate">
            <Clock className="h-3.5 w-3.5 shrink-0 text-[#666]" />
            <span className="truncate">{hoursLabel}</span>
            <span
              className={`hidden sm:inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                backendOnline
                  ? 'bg-emerald-50 text-emerald-700'
                  : 'bg-amber-50 text-amber-700'
              }`}
              title={backendOnline ? 'Connected to backend API' : 'Showing menu preview (backend offline)'}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  backendOnline ? 'bg-emerald-500' : 'bg-amber-500'
                }`}
              />
              {backendOnline ? 'Live' : 'Preview'}
            </span>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => scrollToSection('footer-section')}
              className="hidden sm:inline hover:text-[#D61C1C] transition-colors cursor-pointer"
            >
              About Us
            </button>
            <span className="hidden sm:inline text-gray-300">|</span>
            <button
              type="button"
              onClick={() => scrollToSection('footer-section')}
              className="hidden sm:inline hover:text-[#D61C1C] transition-colors cursor-pointer"
            >
              Contact Us
            </button>
            <span className="hidden sm:inline text-gray-300">|</span>
            <button
              type="button"
              onClick={onOpenAuthOrAccount}
              className="inline-flex items-center gap-1 font-medium text-[#141414] hover:text-[#D61C1C] transition-colors cursor-pointer"
            >
              <User className="h-3 w-3 text-[#D61C1C]" />
              {currentUser ? currentUser.fullName.split(' ')[0] : 'Login/Register'}
            </button>
          </div>
        </div>
      </div>

      {/* Main Navigation Row */}
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
        <button
          type="button"
          onClick={() => handleNav('home')}
          className="shrink-0 cursor-pointer"
          aria-label="Tejas Biryani Zone Home"
        >
          <BrandLogo />
        </button>

        {/* Desktop Nav Links */}
        <nav className="hidden lg:flex items-center gap-7 text-[14px] font-medium text-[#222]">
          <button
            type="button"
            onClick={() => handleNav('home')}
            className={`transition-colors cursor-pointer ${
              activeView === 'home'
                ? 'text-[#D61C1C] font-semibold'
                : 'hover:text-[#D61C1C]'
            }`}
          >
            Home
          </button>

          <button
            type="button"
            onClick={() => handleNav('menu')}
            className={`inline-flex items-center gap-1 transition-colors cursor-pointer ${
              activeView === 'menu'
                ? 'text-[#D61C1C] font-semibold'
                : 'hover:text-[#D61C1C]'
            }`}
          >
            Menu
          </button>

          <button
            type="button"
            onClick={() => handleNav('tables')}
            className={`transition-colors cursor-pointer ${
              activeView === 'tables'
                ? 'text-[#D61C1C] font-semibold'
                : 'hover:text-[#D61C1C]'
            }`}
          >
            Reserve a Table
          </button>

          <button
            type="button"
            onClick={() => handleNav('catering')}
            className={`transition-colors cursor-pointer ${
              activeView === 'catering'
                ? 'text-[#D61C1C] font-semibold'
                : 'hover:text-[#D61C1C]'
            }`}
          >
            Catering
          </button>

          <button
            type="button"
            onClick={() => onOpenTracker()}
            className="hover:text-[#D61C1C] transition-colors cursor-pointer"
          >
            Track Order
          </button>

          {/* Pages / Portals Dropdown */}
          <div
            className="relative"
            onMouseEnter={() => setPagesOpen(true)}
            onMouseLeave={() => setPagesOpen(false)}
          >
            <button
              type="button"
              onClick={() => setPagesOpen((v) => !v)}
              className={`inline-flex items-center gap-1 transition-colors cursor-pointer ${
                activeView === 'owner' || activeView === 'delivery'
                  ? 'text-[#D61C1C] font-semibold'
                  : 'hover:text-[#D61C1C]'
              }`}
            >
              Pages
              <ChevronDown className="h-3.5 w-3.5" />
            </button>

            {pagesOpen && (
              <div className="absolute left-0 top-full pt-2 w-48 z-50">
                <div className="rounded-xl border border-gray-100 bg-white p-1.5 shadow-xl">
                  <button
                    type="button"
                    onClick={() => handleNav('delivery')}
                    className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-medium text-[#222] hover:bg-red-50 hover:text-[#D61C1C] cursor-pointer"
                  >
                    <Bike className="h-3.5 w-3.5" />
                    Rider Console
                  </button>
                  <button
                    type="button"
                    onClick={() => handleNav('owner')}
                    className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-medium text-[#222] hover:bg-red-50 hover:text-[#D61C1C] cursor-pointer"
                  >
                    <ShieldCheck className="h-3.5 w-3.5" />
                    Owner / Admin
                  </button>
                </div>
              </div>
            )}
          </div>
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-3 sm:gap-4 shrink-0">
          <a
            href="tel:+919845012345"
            className="hidden xl:flex items-center gap-2.5 text-left"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-full border border-gray-200 text-[#444]">
              <PhoneCall className="h-4 w-4" />
            </span>
            <span className="leading-tight">
              <span className="block text-[10px] text-[#6B7280]">Call us for Order</span>
              <span className="block text-[13px] font-bold text-[#F5A623]">
                +91-98450-12345
              </span>
            </span>
          </a>

          <button
            type="button"
            onClick={onOpenCart}
            className="relative flex h-10 w-10 items-center justify-center rounded-full border border-gray-200 bg-white text-[#222] hover:border-[#D61C1C] hover:text-[#D61C1C] transition-colors cursor-pointer"
            aria-label="Open Cart"
          >
            <ShoppingBag className="h-4 w-4" />
            {cartCount > 0 && (
              <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#D61C1C] px-1 text-[10px] font-bold text-white shadow">
                {cartCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={onOrderOnline}
            className="hidden sm:inline-flex items-center justify-center rounded-full bg-[#D61C1C] px-6 py-2.5 text-[13px] font-semibold text-white shadow-[0_6px_18px_rgba(214,28,28,0.28)] hover:bg-[#B51616] transition-all active:scale-95 cursor-pointer"
          >
            Order Online
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-gray-200 text-[#141414] lg:hidden cursor-pointer"
            aria-label="Toggle Menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Drawer */}
      {mobileOpen && (
        <div className="border-t border-gray-100 bg-white px-4 py-4 lg:hidden space-y-2 shadow-lg">
          <button
            type="button"
            onClick={() => handleNav('home')}
            className="block w-full rounded-lg px-3 py-2 text-left text-sm font-medium hover:bg-red-50 hover:text-[#D61C1C]"
          >
            Home
          </button>
          <button
            type="button"
            onClick={() => handleNav('menu')}
            className="block w-full rounded-lg px-3 py-2 text-left text-sm font-medium hover:bg-red-50 hover:text-[#D61C1C]"
          >
            Menu
          </button>
          <button
            type="button"
            onClick={() => handleNav('tables')}
            className="block w-full rounded-lg px-3 py-2 text-left text-sm font-medium hover:bg-red-50 hover:text-[#D61C1C]"
          >
            Reserve a Table
          </button>
          <button
            type="button"
            onClick={() => handleNav('catering')}
            className="block w-full rounded-lg px-3 py-2 text-left text-sm font-medium hover:bg-red-50 hover:text-[#D61C1C]"
          >
            Catering
          </button>
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onOpenTracker();
            }}
            className="block w-full rounded-lg px-3 py-2 text-left text-sm font-medium hover:bg-red-50 hover:text-[#D61C1C]"
          >
            Track Order
          </button>
          <button
            type="button"
            onClick={() => handleNav('delivery')}
            className="block w-full rounded-lg px-3 py-2 text-left text-sm font-medium hover:bg-red-50 hover:text-[#D61C1C]"
          >
            Rider Console
          </button>
          <button
            type="button"
            onClick={() => handleNav('owner')}
            className="block w-full rounded-lg px-3 py-2 text-left text-sm font-medium hover:bg-red-50 hover:text-[#D61C1C]"
          >
            Owner / Admin
          </button>
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onOrderOnline();
            }}
            className="mt-2 w-full rounded-full bg-[#D61C1C] py-2.5 text-center text-sm font-semibold text-white"
          >
            Order Online
          </button>
        </div>
      )}
    </header>
  );
}
