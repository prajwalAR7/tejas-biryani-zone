import React from 'react';
import { MapPin, Sparkles, Flame, CalendarDays, ShieldCheck, ExternalLink, Clock } from 'lucide-react';

export default function HeroBanner({
  handiState,
  onQuickTestChocolate,
  onScrollToMenu,
  onGoBookings,
  onGoOwner,
}) {
  const status = handiState?.handiStatus || 'FRESH_DUM_READY';
  const statusStyles = {
    FRESH_DUM_READY: {
      badge: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
      label: 'Fresh Dum Handi Ready',
    },
    HIGH_RUSH: {
      badge: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
      label: 'High Rush — ~25 min Prep',
    },
    SOLD_OUT: {
      badge: 'bg-[#D9381E]/25 text-red-200 border-[#D9381E]/50',
      label: 'Handi Batch Sold Out',
    },
  }[status] || {
    badge: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
    label: status,
  };

  return (
    <section className="relative overflow-hidden rounded-3xl border border-[#F5A623]/25 bg-[#24140D] shadow-2xl">
      <div className="absolute inset-0">
        <img
          src="/images/hero-banner.jpeg"
          alt="Tejas Biryani Zone Dum Handi"
          className="h-full w-full object-cover opacity-50"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#1A0F0A] via-[#1A0F0A]/90 to-[#1A0F0A]/45" />
      </div>

      <div className="relative z-10 grid gap-6 px-6 py-10 sm:px-10 sm:py-14 lg:grid-cols-12 lg:items-center">
        <div className="lg:col-span-8 space-y-5">
          {/* Live Handi Status Pill */}
          <div className="flex flex-wrap items-center gap-3">
            <span className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1 text-xs font-semibold ${statusStyles.badge}`}>
              <Flame className="h-3.5 w-3.5" />
              {statusStyles.label}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#F5A623]/25 bg-[#1A0F0A]/80 px-3 py-1 text-xs text-[#F5A623]">
              <Clock className="h-3.5 w-3.5" />
              {handiState?.openTime || '11:30'} – {handiState?.closeTime || '23:00'}
            </span>
          </div>

          <div>
            <h1 className="font-display text-3xl font-extrabold tracking-tight text-[#FAF3E8] sm:text-5xl leading-tight">
              Royal Vignana Nagar{' '}
              <span className="text-[#F5A623]">Dum & Donne Biryani</span>
            </h1>
            <p className="mt-3 max-w-2xl text-sm sm:text-base text-[#FAF3E8]/80">
              {handiState?.handiBannerNote ||
                'Slow-cooked saffron basmati & Nati-style seeraga samba biryanis crafted fresh every hour.'}
            </p>
          </div>

          {/* Address & Maps */}
          <div className="flex flex-wrap items-center gap-3 text-xs sm:text-sm text-[#FAF3E8]/75">
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="h-4 w-4 text-[#F5A623]" />
              No. 35, 8th Cross, Vignana Nagar, Bengaluru - 560075
            </span>
            <a
              href="https://maps.google.com/?q=No.+35,+8th+Cross,+Vignana+Nagar,+Bengaluru+560075"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 text-[#F5A623] hover:underline font-medium"
            >
              View on Maps <ExternalLink className="h-3 w-3" />
            </a>
          </div>

          {/* CTAs */}
          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              onClick={onScrollToMenu}
              className="rounded-xl bg-[#F5A623] px-5 py-3 text-sm font-bold text-[#1A0F0A] shadow-lg shadow-[#F5A623]/25 hover:bg-[#f7b547] transition-all active:scale-95"
            >
              Explore Full Menu
            </button>

            <button
              onClick={onQuickTestChocolate}
              className="inline-flex items-center gap-2 rounded-xl border border-[#F5A623]/50 bg-[#D9381E] px-4 py-3 text-sm font-bold text-white shadow-lg shadow-[#D9381E]/25 hover:bg-[#e5462b] transition-all active:scale-95"
            >
              <Sparkles className="h-4 w-4 text-[#F5A623]" />
              Quick ₹1 Test Chocolate
            </button>

            <button
              onClick={onGoBookings}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#F5A623]/25 bg-[#2D1910]/90 px-4 py-3 text-sm font-semibold text-[#FAF3E8] hover:border-[#F5A623] transition-all"
            >
              <CalendarDays className="h-4 w-4 text-[#F5A623]" />
              Catering & Tables
            </button>

            <button
              onClick={onGoOwner}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#FAF3E8]/15 bg-[#1A0F0A]/70 px-4 py-3 text-sm font-semibold text-[#FAF3E8]/85 hover:border-[#F5A623]/50 transition-all"
            >
              <ShieldCheck className="h-4 w-4 text-[#F5A623]" />
              Owner / Excel Ledger
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
