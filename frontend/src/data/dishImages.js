// Resolves each menu item to an existing local image asset (or backend item.imageUrl).
// Drop additional studio white-background photos into /public/images/dishes/ and add them here.

const EXISTING_PHOTOS = [
  { match: ['naan', 'roti', 'parotta', 'bread'], src: '/images/dishes/garlic-naan.jpg', mode: 'studio' },
  { match: ['jamun', 'meetha', 'sweet', 'dessert', 'chocolate'], src: '/images/dishes/gulab-jamun.jpg', mode: 'studio' },
  { match: ['biryani', 'rice', 'combo', 'bucket'], src: '/images/biriyani-hero-image.png', mode: 'bowl' },
];

const CATEGORY_PHOTOS = {
  Breads: { src: '/images/dishes/garlic-naan.jpg', mode: 'studio' },
  'Desserts & Beverages': { src: '/images/dishes/gulab-jamun.jpg', mode: 'studio' },
  Biryanis: { src: '/images/biriyani-hero-image.png', mode: 'bowl' },
  Combos: { src: '/images/biriyani-hero-image.png', mode: 'bowl' },
  Starters: { src: '/images/hero-banner.png', mode: 'photo' },
  Curries: { src: '/images/hero-banner.png', mode: 'photo' },
};

export function resolveDishImage(item) {
  if (item?.imageUrl) {
    return { src: item.imageUrl, mode: 'photo' };
  }
  const name = (item?.name || '').toLowerCase();
  for (const rule of EXISTING_PHOTOS) {
    if (rule.match.some((kw) => name.includes(kw))) {
      return { src: rule.src, mode: rule.mode };
    }
  }
  return CATEGORY_PHOTOS[item?.category] || { src: '/images/hero-banner.png', mode: 'photo' };
}
