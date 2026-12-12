import React from 'react';
import { Flame, ShoppingBag, ShieldCheck, CalendarDays, Search, Wifi, WifiOff, User, Bike } from 'lucide-react';

export default function Navbar({
  activeView,
  setActiveView,
  cartCount,
  currentUser,
  onOpenCart,
  onOpenTracker,
  onOpenAuthOrAccount,
  backendOnline,
}) {
  return (
    <header className="sticky top-0 z-40 border-b border-[#F5A623]/20 bg-[#1A0F0A]/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
        <button
          onClick={() => setActiveView('storefront')}
          className="flex items-center gap-3 text-left group"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#F5A623] to-[#D9381E] text-[#1A0F0A] shadow-lg shadow-[#F5A623]/20">
            <Flame className="h-6 w-6" />
          </div>
          <div>
            <div className="font-display text-lg font-bold tracking-wide text-[#FAF3E8] group-hover:text-[#F5A623] transition-colors">
              Tejas Biryani Zone
            </div>
            <div className="text-[11px] text-[#FAF3E8]/60">Vignana Nagar, Bengaluru</div>
          </div>
        </button>

        <nav className="hidden lg:flex items-center gap-1 rounded-full border border-[#F5A623]/15 bg-[#24140D] p-1">
          <button
            onClick={() => setActiveView('storefront')}
            className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all ${
              activeView === 'storefront'
                ? 'bg-[#F5A623] text-[#1A0F0A] shadow'
                : 'text-[#FAF3E8]/80 hover:text-[#F5A623]'
            }`}
          >
            Menu & Order
          </button>
          <button
            onClick={() => setActiveView('bookings')}
            className={`flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all ${
              activeView === 'bookings'
                ? 'bg-[#F5A623] text-[#1A0F0A] shadow'
                : 'text-[#FAF3E8]/80 hover:text-[#F5A623]'
            }`}
          >
            <CalendarDays className="h-3.5 w-3.5" />
            Catering & Tables
          </button>
          <button
            onClick={() => onOpenTracker()}
            className="flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold text-[#FAF3E8]/80 hover:text-[#F5A623] transition-all"
          >
            <Search className="h-3.5 w-3.5" />
            Track Order
          </button>
          <button
            onClick={() => setActiveView('delivery')}
            className={`flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all ${
              activeView === 'delivery'
                ? 'bg-emerald-600 text-white shadow'
                : 'text-[#FAF3E8]/80 hover:text-emerald-300'
            }`}
          >
            <Bike className="h-3.5 w-3.5" />
            Rider Console
          </button>
          <button
            onClick={() => setActiveView('owner')}
            className={`flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all ${
              activeView === 'owner'
                ? 'bg-[#D9381E] text-white shadow'
                : 'text-[#FAF3E8]/80 hover:text-[#F5A623]'
            }`}
          >
            <ShieldCheck className="h-3.5 w-3.5" />
            Admin / Owner
          </button>
        </nav>

        <div className="flex items-center gap-2">
          <span
            className={`hidden sm:inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium border ${
              backendOnline
                ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
                : 'border-amber-500/30 bg-amber-500/10 text-amber-300'
            }`}
          >
            {backendOnline ? <Wifi className="h-3 w-3" /> : <WifiOff className="h-3 w-3" />}
            {backendOnline ? 'Live' : 'Offline'}
          </span>

          <button
            onClick={onOpenAuthOrAccount}
            className="flex items-center gap-1.5 rounded-xl border border-[#F5A623]/30 bg-[#24140D] px-3 py-2 text-xs font-bold text-[#FAF3E8] hover:border-[#F5A623]"
          >
            <User className="h-3.5 w-3.5 text-[#F5A623]" />
            <span className="hidden sm:inline">
              {currentUser ? currentUser.fullName.split(' ')[0] : 'Sign In'}
            </span>
          </button>

          <button
            onClick={onOpenCart}
            className="relative flex items-center gap-2 rounded-xl bg-[#F5A623] px-3.5 py-2 text-xs font-bold text-[#1A0F0A] shadow-lg shadow-[#F5A623]/20 hover:bg-[#f7b547] transition-all active:scale-95"
          >
            <ShoppingBag className="h-4 w-4" />
            <span className="hidden sm:inline">Cart</span>
            {cartCount > 0 && (
              <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-[#D9381E] px-1.5 text-xs font-bold text-white">
                {cartCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Mobile Nav */}
      <div className="flex lg:hidden items-center justify-around border-t border-[#F5A623]/10 bg-[#24140D] px-2 py-2 text-[11px]">
        <button
          onClick={() => setActiveView('storefront')}
          className={`px-2.5 py-1 rounded-lg ${activeView === 'storefront' ? 'bg-[#F5A623] text-[#1A0F0A] font-bold' : 'text-[#FAF3E8]/80'}`}
        >
          Menu
        </button>
        <button
          onClick={() => setActiveView('bookings')}
          className={`px-2.5 py-1 rounded-lg ${activeView === 'bookings' ? 'bg-[#F5A623] text-[#1A0F0A] font-bold' : 'text-[#FAF3E8]/80'}`}
        >
          Tables
        </button>
        <button onClick={() => onOpenTracker()} className="px-2.5 py-1 rounded-lg text-[#FAF3E8]/80">
          Track
        </button>
        <button
          onClick={() => setActiveView('delivery')}
          className={`px-2.5 py-1 rounded-lg ${activeView === 'delivery' ? 'bg-emerald-600 text-white font-bold' : 'text-[#FAF3E8]/80'}`}
        >
          Rider
        </button>
        <button
          onClick={() => setActiveView('owner')}
          className={`px-2.5 py-1 rounded-lg ${activeView === 'owner' ? 'bg-[#D9381E] text-white font-bold' : 'text-[#FAF3E8]/80'}`}
        >
          Admin
        </button>
      </div>
    </header>
  );
}
