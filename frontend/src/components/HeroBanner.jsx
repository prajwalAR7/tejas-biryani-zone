import React from 'react';
import { Search } from 'lucide-react';

function CorianderGarnish() {
  return (
    <svg
      viewBox="0 0 180 180"
      className="pointer-events-none absolute -left-4 bottom-6 h-24 w-24 sm:h-36 sm:w-36 opacity-95 drop-shadow-md select-none"
      aria-hidden="true"
    >
      <g transform="rotate(-18 90 90)">
        <path d="M88 155 C86 118 88 86 92 48" stroke="#2F6F28" strokeWidth="4" fill="none" strokeLinecap="round" />
        <path d="M88 122 C66 114 52 104 38 88" stroke="#377D2F" strokeWidth="3" fill="none" strokeLinecap="round" />
        <path d="M90 102 C110 92 126 78 138 58" stroke="#377D2F" strokeWidth="3" fill="none" strokeLinecap="round" />
        <path d="M92 48 C70 30 78 12 92 22 C104 8 120 26 98 48 Z" fill="#47A034" />
        <path d="M38 88 C16 82 14 60 32 64 C30 46 52 50 48 76 Z" fill="#52AD3A" />
        <path d="M138 58 C134 34 156 32 154 50 C172 48 168 72 144 68 Z" fill="#3D912D" />
        <path d="M72 88 C48 78 44 56 64 58 C68 42 86 52 78 78 Z" fill="#3C8D2B" />
        <path d="M108 106 C122 92 146 94 142 114 C156 120 144 138 118 124 Z" fill="#4FA638" />
        <path d="M68 128 C44 126 38 148 58 148 C62 162 84 152 76 132 Z" fill="#398529" />
      </g>
    </svg>
  );
}

function RedChiliesGarnish() {
  return (
    <svg
      viewBox="0 0 210 150"
      className="pointer-events-none absolute -right-4 top-4 h-24 w-32 sm:h-32 sm:w-44 opacity-95 drop-shadow-md select-none"
      aria-hidden="true"
    >
      <g transform="rotate(-12 115 78)">
        <path
          d="M170 46 C158 58 122 88 54 114 C46 117 42 111 49 104 C94 74 132 50 162 34 Z"
          fill="#B91515"
        />
        <path
          d="M168 44 C156 54 122 80 62 104"
          stroke="#EF4444"
          strokeWidth="3.5"
          fill="none"
          strokeLinecap="round"
          opacity="0.7"
        />
        <path
          d="M162 34 C174 26 188 22 198 18"
          stroke="#2E6F24"
          strokeWidth="5"
          fill="none"
          strokeLinecap="round"
        />
      </g>
      <g transform="rotate(14 115 74)">
        <path
          d="M176 48 C164 62 124 88 46 106 C36 108 33 101 41 94 C88 64 130 42 168 32 Z"
          fill="#DC2626"
        />
        <path
          d="M170 44 C154 54 118 76 58 94"
          stroke="#F87171"
          strokeWidth="4"
          fill="none"
          strokeLinecap="round"
          opacity="0.75"
        />
        <path
          d="M168 32 C178 24 192 22 204 20"
          stroke="#3B872F"
          strokeWidth="5.5"
          fill="none"
          strokeLinecap="round"
        />
      </g>
    </svg>
  );
}

export default function HeroBanner({
  categories = ['All Food'],
  selectedCategory,
  onSelectCategory,
  search,
  onSearchChange,
  dietFilter,
  onDietFilterChange,
}) {
  return (
    <section className="relative overflow-hidden paper-surface pt-10 pb-16 sm:pt-12 sm:pb-20">
      <CorianderGarnish />
      <RedChiliesGarnish />

      <div className="relative z-10 mx-auto max-w-5xl px-4 text-center sm:px-6">
        <div className="mx-auto max-w-xl">
          <h1 className="text-3xl font-extrabold tracking-tight text-[#141414] sm:text-[42px] leading-tight">
            Our Tasty{' '}
            <span className="font-dish text-[#D61C1C]">Biryanis</span>
          </h1>
          <p className="mt-2.5 text-sm leading-relaxed text-[#6B7280]">
            Handcrafted slow-dum biryanis, crispy Bengaluru starters, rich curries, and sweet finishes — cooked fresh at Vignana Nagar every day.
          </p>
        </div>

        {/* Category Filter Pills */}
        <div className="mt-7 flex flex-wrap items-center justify-center gap-2.5">
          {categories.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => onSelectCategory(cat)}
                className={`rounded-full border px-5 py-2 text-[12px] font-semibold transition-all cursor-pointer ${
                  active
                    ? 'border-[#D61C1C] bg-[#D61C1C] text-white shadow-[0_6px_16px_rgba(214,28,28,0.24)]'
                    : 'border-gray-200 bg-white text-[#444] hover:border-[#D61C1C] hover:text-[#D61C1C]'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {/* Search & Diet Filter Row */}
        <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search dishes..."
              className="w-60 rounded-full border border-gray-200 bg-white py-2 pl-9 pr-4 text-xs text-[#141414] placeholder-gray-400 shadow-xs focus:border-[#D61C1C] focus:outline-none"
            />
          </div>

          {['ALL', 'VEG', 'NON_VEG'].map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => onDietFilterChange(f)}
              className={`rounded-full border px-3.5 py-2 text-[11px] font-semibold transition-all cursor-pointer ${
                dietFilter === f
                  ? 'border-[#141414] bg-[#141414] text-white'
                  : 'border-gray-200 bg-white text-[#555] hover:border-[#141414]'
              }`}
            >
              {f === 'ALL' ? 'All' : f === 'VEG' ? 'Veg' : 'Non-Veg'}
            </button>
          ))}
        </div>
      </div>

      {/* Torn-paper / organic wave bottom edge */}
      <svg
        viewBox="0 0 1440 54"
        preserveAspectRatio="none"
        className="absolute bottom-0 left-0 h-8 w-full sm:h-11"
        aria-hidden="true"
      >
        <path
          d="M0,26 L48,18 L92,30 L146,16 L204,28 L260,14 L322,30 L388,18 L442,26 L508,14 L574,30 L640,18 L708,28 L774,14 L842,26 L910,16 L976,30 L1042,18 L1106,28 L1172,14 L1238,26 L1308,18 L1374,30 L1440,20 L1440,54 L0,54 Z"
          fill="#FFFFFF"
        />
      </svg>
    </section>
  );
}
