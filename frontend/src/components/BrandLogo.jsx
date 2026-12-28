import React from 'react';

export default function BrandLogo({ size = 'md' }) {
  const topClass =
    size === 'lg' ? 'text-3xl leading-[0.9]' : 'text-[26px] leading-[0.88]';
  const bottomClass =
    size === 'lg'
      ? 'text-[11px] tracking-[0.26em]'
      : 'text-[10px] tracking-[0.24em]';

  return (
    <span className="inline-flex flex-col items-center select-none">
      <span
        className={`font-display font-bold italic text-[#D61C1C] tracking-tight ${topClass}`}
      >
        Tejas
      </span>
      <span
        className={`font-extrabold uppercase text-[#141414] mt-0.5 ${bottomClass}`}
      >
        BIRYANI
      </span>
    </span>
  );
}
