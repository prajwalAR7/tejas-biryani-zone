import React, { useState } from 'react';
import { MapPin, Phone, Mail } from 'lucide-react';
import BrandLogo from './BrandLogo';

export default function Footer({
  categories = [],
  handiState,
  onNavigate,
  onSelectCategory,
  onOpenTracker,
  onNotify,
}) {
  const [email, setEmail] = useState('');

  const handleSubscribe = (e) => {
    e.preventDefault();
    const cleaned = email.trim();
    if (!cleaned || !cleaned.includes('@')) {
      onNotify?.('error', 'Please enter a valid email address');
      return;
    }
    setEmail('');
    onNotify?.('success', 'Thanks for subscribing to Tejas Biryani Zone updates!');
  };

  const handleMenuClick = (cat) => {
    onSelectCategory?.(cat);
    onNavigate?.('menu');
  };

  const hoursText = handiState?.openTime && handiState?.closeTime
    ? `${handiState.openTime} - ${handiState.closeTime}`
    : '11:30 AM - 11:00 PM';

  return (
    <footer id="footer-section" className="relative mt-auto paper-surface pt-14 text-[#4B5563]">
      {/* Torn-paper top edge */}
      <svg
        viewBox="0 0 1440 48"
        preserveAspectRatio="none"
        className="absolute -top-[1px] left-0 h-8 w-full sm:h-11 rotate-180"
        aria-hidden="true"
      >
        <path
          d="M0,24 L52,14 L106,28 L164,12 L222,26 L284,14 L348,28 L412,16 L478,24 L544,12 L610,28 L676,16 L742,26 L808,14 L876,24 L942,14 L1008,28 L1076,16 L1142,26 L1208,12 L1274,24 L1342,16 L1404,28 L1440,18 L1440,48 L0,48 Z"
          fill="#FFFFFF"
        />
      </svg>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 pt-4">
        {/* Top Newsletter Row */}
        <div className="flex flex-col gap-6 border-b border-gray-300/70 pb-10 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-8">
            <div className="shrink-0">
              <BrandLogo />
            </div>
            <span className="hidden sm:block h-10 w-px bg-gray-300" />
            <div>
              <h3 className="text-lg font-extrabold text-[#141414]">Subscription News</h3>
              <p className="text-xs text-[#6B7280]">
                Subscribe for fresh dum handi alerts & weekly specials.
              </p>
            </div>
          </div>

          <form
            onSubmit={handleSubscribe}
            className="flex w-full max-w-md items-center gap-2.5"
          >
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter Email Address"
              className="h-11 flex-1 rounded-full bg-white px-5 text-xs text-[#141414] placeholder-gray-400 shadow-xs focus:outline-none focus:ring-2 focus:ring-[#D61C1C]/30"
            />
            <button
              type="submit"
              className="h-11 shrink-0 rounded-full bg-[#141414] px-7 text-xs font-semibold text-white hover:bg-[#D61C1C] transition-colors cursor-pointer"
            >
              Subscribe
            </button>
          </form>
        </div>

        {/* Middle 4-Column Info Grid */}
        <div className="grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-4">
          {/* Col 1: Brand blurb + phone + hours */}
          <div className="space-y-4">
            <p className="text-xs leading-relaxed text-[#555]">
              Slow-cooked saffron basmati & Nati-style seeraga samba biryanis crafted fresh every hour in Vignana Nagar, Bengaluru.
            </p>
            <div>
              <div className="text-xs font-bold text-[#141414]">Book A Table</div>
              <a
                href="tel:+919845012345"
                className="text-xs font-bold text-[#D61C1C] hover:underline"
              >
                +91-98450-12345
              </a>
            </div>
            <div>
              <div className="text-xs font-bold text-[#141414]">Opening Hours</div>
              <div className="text-xs font-bold text-[#D61C1C]">{hoursText}</div>
            </div>
          </div>

          {/* Col 2: Quick Links */}
          <div>
            <h4 className="mb-4 text-sm font-extrabold text-[#141414]">Quick Links</h4>
            <ul className="space-y-2.5 text-xs">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate?.('home')}
                  className="hover:text-[#D61C1C] transition-colors cursor-pointer"
                >
                  Home
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => handleMenuClick('All Food')}
                  className="hover:text-[#D61C1C] transition-colors cursor-pointer"
                >
                  Menu
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate?.('tables')}
                  className="hover:text-[#D61C1C] transition-colors cursor-pointer"
                >
                  Reserve a Table
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate?.('catering')}
                  className="hover:text-[#D61C1C] transition-colors cursor-pointer"
                >
                  Catering
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onOpenTracker?.()}
                  className="hover:text-[#D61C1C] transition-colors cursor-pointer"
                >
                  Track Order
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate?.('owner')}
                  className="hover:text-[#D61C1C] transition-colors cursor-pointer"
                >
                  Owner Portal
                </button>
              </li>
            </ul>
          </div>

          {/* Col 3: Our Menu */}
          <div>
            <h4 className="mb-4 text-sm font-extrabold text-[#141414]">Our Menu</h4>
            <ul className="space-y-2.5 text-xs">
              {(categories.length > 0
                ? categories.slice(0, 6)
                : ['Biryanis', 'Starters', 'Curries', 'Breads', 'Combos', 'Desserts & Beverages']
              ).map((cat) => (
                <li key={cat}>
                  <button
                    type="button"
                    onClick={() => handleMenuClick(cat)}
                    className="hover:text-[#D61C1C] transition-colors cursor-pointer"
                  >
                    {cat}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Col 4: Get In Touch */}
          <div>
            <h4 className="mb-4 text-sm font-extrabold text-[#141414]">Get In Touch</h4>
            <ul className="space-y-3.5 text-xs">
              <li className="flex items-start gap-3">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#D61C1C] text-white">
                  <MapPin className="h-3.5 w-3.5" />
                </span>
                <span className="leading-relaxed">
                  No. 35, 8th Cross, Vignana Nagar, Bengaluru - 560075
                </span>
              </li>
              <li className="flex items-center gap-3">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#D61C1C] text-white">
                  <Phone className="h-3.5 w-3.5" />
                </span>
                <a href="tel:+919845012345" className="hover:text-[#D61C1C]">
                  +91-98450-12345
                </a>
              </li>
              <li className="flex items-center gap-3">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#D61C1C] text-white">
                  <Mail className="h-3.5 w-3.5" />
                </span>
                <a
                  href="mailto:orders@tejasbiryanizone.com"
                  className="hover:text-[#D61C1C] break-all"
                >
                  orders@tejasbiryanizone.com
                </a>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Bottom Copyright Strip */}
      <div className="border-t border-gray-300/60 py-5">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 text-[11px] text-[#6B7280] sm:flex-row sm:px-6">
          <span>Copyright © 2026 Tejas Biryani Zone. All Rights Reserved.</span>
          <div className="flex items-center gap-3">
            <span className="hover:text-[#141414] cursor-pointer">Privacy Policy</span>
            <span>|</span>
            <span className="hover:text-[#141414] cursor-pointer">Terms of Use</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
