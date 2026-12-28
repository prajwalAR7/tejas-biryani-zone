import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, Flame, Clock, Truck, CalendarDays, MapPin } from 'lucide-react';

function TomatoSlice({ className = '' }) {
  return (
    <img
      src="/images/garnish/tomato-slice.png"
      alt=""
      aria-hidden="true"
      className={`pointer-events-none select-none rounded-full object-cover drop-shadow-[0_14px_22px_rgba(70,35,10,0.26)] ${className}`}
    />
  );
}

function LettuceSprig({ className = '' }) {
  return (
    <svg
      viewBox="0 0 150 150"
      className={`pointer-events-none select-none drop-shadow-[0_14px_20px_rgba(32,74,18,0.3)] ${className}`}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="letGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#7FD147" />
          <stop offset="55%" stopColor="#52A82C" />
          <stop offset="100%" stopColor="#2F7318" />
        </linearGradient>
      </defs>
      <path
        d="M126 122 C96 126 52 114 26 90 C14 78 24 62 34 62 C24 46 40 30 56 38 C58 16 84 10 96 28 C114 18 130 36 120 56 C136 66 130 88 116 94 C130 106 132 120 126 122 Z"
        fill="url(#letGrad)"
      />
      <path
        d="M116 118 C90 112 60 94 42 70 C36 62 52 52 62 58 C68 40 88 38 96 52 C110 50 118 70 108 86 C118 100 120 114 116 118 Z"
        fill="#86D84F"
        opacity="0.72"
      />
      <path
        d="M120 118 C96 94 78 70 64 40 M98 96 C78 92 60 88 46 80 M92 74 C98 62 106 52 112 40"
        stroke="#DCF7B8"
        strokeWidth="3.5"
        fill="none"
        strokeLinecap="round"
        opacity="0.88"
      />
    </svg>
  );
}

function TinyRedChili({ className = '' }) {
  return (
    <svg
      viewBox="0 0 80 60"
      className={`pointer-events-none select-none drop-shadow-[0_8px_12px_rgba(110,18,18,0.28)] ${className}`}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="chGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#EF4444" />
          <stop offset="65%" stopColor="#DC2626" />
          <stop offset="100%" stopColor="#991B1B" />
        </linearGradient>
      </defs>
      <path
        d="M58 14 C56 30 40 46 14 48 C10 48 10 44 14 42 C32 34 44 24 52 12 Z"
        fill="url(#chGrad)"
      />
      <path d="M50 18 C42 29 30 38 18 42" stroke="#FCA5A5" strokeWidth="2" fill="none" strokeLinecap="round" opacity="0.6" />
      <path d="M52 12 C56 8 62 5 68 4" stroke="#3F8E2C" strokeWidth="3.2" fill="none" strokeLinecap="round" />
    </svg>
  );
}

function GreenChiliRings({ className = '' }) {
  return (
    <svg
      viewBox="0 0 130 140"
      className={`pointer-events-none select-none drop-shadow-[0_12px_16px_rgba(40,86,18,0.26)] ${className}`}
      aria-hidden="true"
    >
      <ellipse cx="94" cy="30" rx="22" ry="18" fill="#4D9E28" />
      <ellipse cx="94" cy="30" rx="14" ry="11" fill="#8CD45A" />
      <circle cx="94" cy="30" r="5" fill="#ECFCCB" />
      <ellipse cx="66" cy="70" rx="22" ry="14" fill="none" stroke="#65B832" strokeWidth="5.5" transform="rotate(-22 66 70)" />
      <ellipse cx="52" cy="88" rx="18" ry="11" fill="none" stroke="#7AD147" strokeWidth="4.5" transform="rotate(-10 52 88)" />
      <ellipse cx="32" cy="112" rx="19" ry="15" fill="#4B9A26" />
      <ellipse cx="32" cy="112" rx="11" ry="8.5" fill="#8CD45A" />
    </svg>
  );
}

export default function HomePage({ handiState, onExploreMenu, onGoBookings }) {
  const highlightsRef = useRef(null);
  const [scrollY, setScrollY] = useState(0);
  const [highlightsVisible, setHighlightsVisible] = useState(false);

  // Smooth scroll-linked parallax for the poster hero (respects reduced motion)
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    let rafId = null;
    const onScroll = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(() => {
        setScrollY(Math.min(window.scrollY, 700));
        rafId = null;
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, []);

  // Scroll-reveal observer for the highlights section below the fold
  useEffect(() => {
    const el = highlightsRef.current;
    if (!el) return undefined;
    if (typeof IntersectionObserver === 'undefined') {
      const id = window.requestAnimationFrame(() => setHighlightsVisible(true));
      return () => window.cancelAnimationFrame(id);
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setHighlightsVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.16 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const status = handiState?.handiStatus || 'FRESH_DUM_READY';
  const statusLabel = {
    FRESH_DUM_READY: 'Fresh Dum Handi Ready',
    HIGH_RUSH: 'High Rush · ~25 min Prep',
    SOLD_OUT: 'Batch Sold Out',
  }[status] || 'Fresh Dum Handi Ready';

  return (
    <div className="w-full">
      {/* Poster Hero Section with staggered reload animations & scroll parallax */}
      <section className="relative overflow-hidden poster-surface py-6 sm:py-8 lg:py-10 min-h-[calc(100vh-106px)] flex flex-col justify-between">
        {/* Decorative Floating Culinary Accents (parallax wrappers + mount/float inner) */}
        <div
          className="pointer-events-none absolute -right-5 top-3 sm:right-2 sm:top-4 lg:right-8 will-change-transform"
          style={{ transform: `translate3d(0, ${scrollY * -0.16}px, 0) rotate(${scrollY * 0.03}deg)` }}
        >
          <div className="anim-pop-float-a" style={{ animationDelay: '380ms, 1.15s' }}>
            <TomatoSlice className="h-20 w-20 sm:h-28 sm:w-28 lg:h-32 lg:w-32" />
          </div>
        </div>

        <div
          className="pointer-events-none hidden sm:block absolute -left-5 top-[50%] lg:left-6 will-change-transform"
          style={{ transform: `translate3d(0, ${scrollY * 0.14}px, 0) rotate(${scrollY * -0.025}deg)` }}
        >
          <div className="anim-pop-float-b" style={{ animationDelay: '460ms, 1.3s' }}>
            <TomatoSlice className="h-20 w-20 lg:h-28 lg:w-28" />
          </div>
        </div>

        <div
          className="pointer-events-none hidden sm:block absolute right-10 top-[46%] lg:right-20 will-change-transform"
          style={{ transform: `translate3d(0, ${scrollY * -0.22}px, 0)` }}
        >
          <div className="anim-pop-float-a" style={{ animationDelay: '520ms, 1.4s' }}>
            <TinyRedChili className="h-12 w-16 rotate-12" />
          </div>
        </div>

        <div
          className="pointer-events-none hidden md:block absolute left-[28%] bottom-5 will-change-transform"
          style={{ transform: `translate3d(0, ${scrollY * 0.12}px, 0)` }}
        >
          <div className="anim-pop-float-b" style={{ animationDelay: '580ms, 1.5s' }}>
            <TinyRedChili className="h-10 w-14 -rotate-45" />
          </div>
        </div>

        <div
          className="pointer-events-none hidden md:block absolute right-4 bottom-2 lg:right-12 will-change-transform"
          style={{ transform: `translate3d(0, ${scrollY * -0.1}px, 0)` }}
        >
          <div className="anim-pop-float-a" style={{ animationDelay: '500ms, 1.2s' }}>
            <GreenChiliRings className="h-28 w-28 lg:h-36 lg:w-36" />
          </div>
        </div>

        {/* Center Poster Stack */}
        <div className="relative z-10 mx-auto w-full max-w-5xl px-4 sm:px-6 flex flex-col items-center">
          {/* Eyebrow + CHICKEN + BIRYANI locked to matching poster width */}
          <div className="relative flex flex-col items-center select-none w-full max-w-[600px]">
            {/* Lettuce tucked tightly over top-left of CHICKEN / eyebrow */}
            <div
              className="pointer-events-none absolute -left-5 top-0 z-20 sm:-left-10 sm:-top-1 lg:-left-14 will-change-transform"
              style={{ transform: `translate3d(0, ${scrollY * -0.14}px, 0)` }}
            >
              <div className="anim-pop-float-b" style={{ animationDelay: '340ms, 1.1s' }}>
                <LettuceSprig className="h-20 w-20 sm:h-28 sm:w-28 lg:h-32 lg:w-32 -rotate-6" />
              </div>
            </div>

            <p
              className="anim-fade-down relative z-10 text-center text-[11px] sm:text-[13px] font-bold uppercase tracking-[0.26em] sm:tracking-[0.34em] text-[#9E5F2C] whitespace-nowrap"
              style={{ animationDelay: '60ms' }}
            >
              Biryani Makes Everything Better
            </p>

            <h1
              className="anim-fade-up relative z-10 mt-0.5 text-center font-black uppercase text-[#5A310B] leading-[0.86] tracking-[0.02em] text-[clamp(3.2rem,9.2vw,5.9rem)] w-full"
              style={{ animationDelay: '140ms' }}
            >
              Chicken
            </h1>

            {/* Tall condensed BIRYANI with subtle scroll depth */}
            <div
              aria-hidden="true"
              className="relative z-0 -mt-1 sm:-mt-2 w-full will-change-transform"
              style={{ transform: `translate3d(0, ${scrollY * 0.1}px, 0)` }}
            >
              <div
                className="anim-poster-word text-center font-poster-tall poster-biryani-text uppercase leading-[0.84] text-[clamp(5.4rem,16vw,10.8rem)] tracking-[0.03em]"
                style={{ animationDelay: '220ms' }}
              >
                Biryani
              </div>
            </div>
          </div>

          {/* Center Overhead Round Biryani Bowl with enter settle + gentle scroll lift/rotate */}
          <div
            className="relative z-20 -mt-[2.8rem] sm:-mt-[4.8rem] lg:-mt-[5.4rem] flex justify-center will-change-transform"
            style={{ transform: `translate3d(0, ${scrollY * -0.06}px, 0) rotate(${scrollY * 0.018}deg)` }}
          >
            <button
              type="button"
              onClick={onExploreMenu}
              className="anim-bowl-enter group relative h-[270px] w-[270px] sm:h-[365px] sm:w-[365px] lg:h-[405px] lg:w-[405px] rounded-full bg-[#1C1714] p-2 shadow-[0_28px_55px_rgba(58,28,8,0.38)] transition-transform duration-500 hover:shadow-[0_36px_70px_rgba(58,28,8,0.45)] cursor-pointer"
              style={{ animationDelay: '300ms' }}
              aria-label="Explore our Biryani Menu"
            >
              <div className="h-full w-full overflow-hidden rounded-full ring-2 ring-[#2C241E]">
                <img
                  src="/images/biriyani-hero-image.png"
                  alt="Tejas Special Chicken Dum Biryani"
                  className="h-full w-full object-cover object-center scale-[1.04] transition-transform duration-700 group-hover:scale-[1.1] group-hover:rotate-3"
                />
              </div>

              <span className="pointer-events-none absolute bottom-5 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-[#141414]/88 px-5 py-2 text-[11px] font-bold uppercase tracking-wider text-white opacity-0 translate-y-2 shadow-lg backdrop-blur-xs transition-all duration-300 group-hover:opacity-100 group-hover:translate-y-0">
                Explore Menu →
              </span>
            </button>
          </div>
        </div>

        {/* Bottom Editorial Caption & Actions */}
        <div className="relative z-20 mx-auto mt-6 sm:mt-4 w-full max-w-6xl px-4 sm:px-6 grid items-end gap-4 sm:grid-cols-12">
          <div
            className="anim-fade-up sm:col-span-5 text-center sm:text-left"
            style={{ animationDelay: '460ms' }}
          >
            <div className="font-script text-2xl sm:text-[28px] font-bold leading-none text-[#B96228]">
              True love = Biryani
            </div>
            <p className="mt-1.5 text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.09em] leading-snug text-[#4E3828]">
              The spice of life can
              <br />
              often be found in a
              <br />
              plate of biryani.
            </p>
          </div>

          <div
            className="anim-fade-up sm:col-span-7 flex flex-wrap items-center justify-center sm:justify-end gap-2.5"
            style={{ animationDelay: '560ms' }}
          >
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#DAC7B2] bg-white/80 px-3.5 py-2 text-[11px] font-semibold text-[#4E3828]">
              <span
                className={`h-2 w-2 rounded-full ${
                  status === 'SOLD_OUT'
                    ? 'bg-[#D61C1C]'
                    : status === 'HIGH_RUSH'
                      ? 'bg-amber-500'
                      : 'bg-emerald-500 animate-pulse'
                }`}
              />
              {statusLabel}
            </span>

            <button
              type="button"
              onClick={onExploreMenu}
              className="group inline-flex items-center gap-2 rounded-full bg-[#D61C1C] px-6 py-2.5 text-xs sm:text-sm font-semibold text-white shadow-[0_10px_24px_rgba(214,28,28,0.3)] hover:bg-[#B51616] transition-all active:scale-95 cursor-pointer"
            >
              Explore Menu
              <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
            </button>

            <button
              type="button"
              onClick={onGoBookings}
              className="inline-flex items-center gap-2 rounded-full border border-[#5A310B]/30 bg-white/75 px-5 py-2.5 text-xs sm:text-sm font-semibold text-[#5A310B] hover:border-[#5A310B] hover:bg-white transition-all active:scale-95 cursor-pointer"
            >
              <CalendarDays className="h-4 w-4" />
              Book a Table
            </button>
          </div>
        </div>
      </section>

      {/* Scroll-revealed Brand Highlights Strip */}
      <section ref={highlightsRef} className="bg-white py-14 sm:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="grid gap-6 md:grid-cols-3">
            <div
              className={`scroll-reveal rounded-2xl border border-gray-100 bg-[#FAFAFA] p-6 transition-shadow hover:-translate-y-1 hover:shadow-lg ${
                highlightsVisible ? 'is-visible' : ''
              }`}
              style={{ transitionDelay: '0ms' }}
            >
              <span className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-[#D61C1C]/10 text-[#D61C1C]">
                <Flame className="h-5 w-5" />
              </span>
              <h3 className="mt-4 font-dish text-xl font-bold text-[#141414]">
                Fresh Dum Every Hour
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-[#6B7280]">
                Slow-cooked saffron basmati and Nati-style seeraga samba rice sealed in traditional handis all day.
              </p>
            </div>

            <div
              className={`scroll-reveal rounded-2xl border border-gray-100 bg-[#FAFAFA] p-6 transition-shadow hover:-translate-y-1 hover:shadow-lg ${
                highlightsVisible ? 'is-visible' : ''
              }`}
              style={{ transitionDelay: '120ms' }}
            >
              <span className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-[#F5A623]/15 text-[#B4690E]">
                <Clock className="h-5 w-5" />
              </span>
              <h3 className="mt-4 font-dish text-xl font-bold text-[#141414]">
                Quick Prep & Live KOT
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-[#6B7280]">
                Orders hit our kitchen instantly with live preparation status updates and accurate pickup/delivery times.
              </p>
            </div>

            <div
              className={`scroll-reveal rounded-2xl border border-gray-100 bg-[#FAFAFA] p-6 transition-shadow hover:-translate-y-1 hover:shadow-lg ${
                highlightsVisible ? 'is-visible' : ''
              }`}
              style={{ transitionDelay: '240ms' }}
            >
              <span className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-[#141414]/10 text-[#141414]">
                <Truck className="h-5 w-5" />
              </span>
              <h3 className="mt-4 font-dish text-xl font-bold text-[#141414]">
                Vignana Nagar Delivery
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-[#6B7280]">
                Piping hot delivery across Vignana Nagar, HAL, and Marathahalli — plus catering buckets for every event.
              </p>
            </div>
          </div>

          <div
            className={`scroll-reveal mt-10 flex flex-col items-center justify-between gap-4 rounded-3xl border border-[#EFE5D8] bg-[#FAF6F1] px-6 py-6 sm:flex-row sm:px-8 ${
              highlightsVisible ? 'is-visible' : ''
            }`}
            style={{ transitionDelay: '340ms' }}
          >
            <div className="flex items-start sm:items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#D61C1C] text-white">
                <MapPin className="h-4 w-4" />
              </span>
              <div>
                <div className="text-sm font-extrabold text-[#141414]">
                  Craving hot biryani right now?
                </div>
                <div className="text-xs text-[#6B7280]">
                  No. 35, 8th Cross, Vignana Nagar, Bengaluru - 560075
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={onExploreMenu}
              className="group shrink-0 inline-flex items-center gap-2 rounded-full bg-[#141414] px-7 py-3 text-xs font-semibold text-white hover:bg-[#D61C1C] transition-colors active:scale-95 cursor-pointer"
            >
              View Full Menu
              <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1" />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
