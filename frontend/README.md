<div align="center">

<img src="./public/teja-favicon.png" alt="Tejas Biryani Zone" width="84" height="84" />

# **Tejas Biryani Zone — Frontend**

### *Editorial React 19 + Vite storefront, booking flow, live order tracker & operations consoles.*

<p>
  <a href="https://tejas-biriyani.vercel.app/"><img src="https://img.shields.io/badge/Live_Demo-Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white" alt="Live Demo on Vercel" /></a>
  <img src="https://img.shields.io/badge/React-19.3-20232A?style=for-the-badge&logo=react&logoColor=61DAFB" alt="React 19" />
  <img src="https://img.shields.io/badge/Vite-8.4-646CFF?style=for-the-badge&logo=vite&logoColor=white" alt="Vite 8" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-v4-38B2AC?style=for-the-badge&logo=tailwindcss&logoColor=white" alt="Tailwind CSS v4" />
  <img src="https://img.shields.io/badge/Axios-1.22-5A29E4?style=for-the-badge&logo=axios&logoColor=white" alt="Axios" />
  <img src="https://img.shields.io/badge/Oxlint-0_Errors-22C55E?style=for-the-badge" alt="Oxlint" />
</p>

**[Live App](https://tejas-biriyani.vercel.app/)** · **[Project Root](../README.md)** · **[Backend Docs](../backend/README.md)** · **[Screenshots](#-live-demo)** · **[Views](#-views--components)** · **[Design System](#-design-system)** · **[Setup](#-setup--commands)**

</div>

---

## Live Demo

<p align="center">
  <b>Live Deployment:</b> <a href="https://tejas-biriyani.vercel.app/">https://tejas-biriyani.vercel.app/</a>
</p>

<table>
  <tr>
    <td width="50%" align="center">
      <img src="./public/assets/Home.png" alt="Home Page" /><br />
      <sub><b>Home</b> — Warm parchment poster hero with scroll parallax</sub>
    </td>
    <td width="50%" align="center">
      <img src="./public/assets/Menu.png" alt="Menu Page" /><br />
      <sub><b>Menu</b> — Torn-paper filter banner & 4-column card grid</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <img src="./public/assets/Reserve-a-table.png" alt="Reserve a Table Page" /><br />
      <sub><b>Reserve a Table</b> — Dine-in booking with confirmation code</sub>
    </td>
    <td width="50%" align="center">
      <img src="./public/assets/Catering.png" alt="Catering Page" /><br />
      <sub><b>Catering</b> — Party bucket quote estimator & inquiry form</sub>
    </td>
  </tr>
</table>

---

## Design System

<p>
  <img src="https://img.shields.io/badge/Canvas-%23FFFFFF-FFFFFF?style=flat-square&labelColor=141414" alt="#FFFFFF" />
  <img src="https://img.shields.io/badge/Brand_Red-%23D61C1C-D61C1C?style=flat-square&labelColor=141414" alt="#D61C1C" />
  <img src="https://img.shields.io/badge/Saffron_Gold-%23F5A623-F5A623?style=flat-square&labelColor=141414" alt="#F5A623" />
  <img src="https://img.shields.io/badge/Ink-%23141414-141414?style=flat-square&labelColor=555555" alt="#141414" />
  <img src="https://img.shields.io/badge/Poster_Cream-%23EFE7DC-EFE7DC?style=flat-square&labelColor=5A310B" alt="#EFE7DC" />
  <img src="https://img.shields.io/badge/Poster_Orange-%23D15B0A-D15B0A?style=flat-square&labelColor=5A310B" alt="#D15B0A" />
</p>

- **Typography:** `Fredoka` (stacked brand mark) · `Playfair Display` italic (dish titles & section accents) · `Anton` (tall Home poster headline) · `Dancing Script` (poster tagline) · `Plus Jakarta Sans` (body UI)
- **Motion:** Pure CSS keyframe choreography, `requestAnimationFrame` scroll parallax & `IntersectionObserver` scroll reveals — with full `prefers-reduced-motion` support

---

## Views & Components

### Pages (`activeView` in `App.jsx`)

| Route | Component | What It Does |
| :--- | :--- | :--- |
| `home` | `HomePage.jsx` | Poster-style **Chicken Biryani** hero, top-down bowl, transparent tomato cutouts, ambient float, parallax & highlight cards |
| `menu` | `HeroBanner.jsx` + `MenuSection.jsx` | Torn-paper header with category pills, search & `All / Veg / Non-Veg` toggles, 4-column card grid, favorites (`localStorage`) & `Load More` |
| `tables` | `CateringTablesSection.jsx` (`mode="tables"`) | Dedicated dine-in table reservation page |
| `catering` | `CateringTablesSection.jsx` (`mode="catering"`) | Dedicated bulk catering & party bucket quote calculator + booking form |
| `delivery` | `DeliveryPortal.jsx` | Role-gated Delivery Rider Console with live GPS sharing, test ping & stage controls |
| `owner` | `OwnerPortal.jsx` | Role-gated Command Center: live alerts, manual cash bills, analytics, KOT board, handi banner, Excel/CSV ledger & menu CRUD |

### Shared UI & Modals

- **`BrandLogo.jsx`** — Italic red `Tejas` over uppercase `BIRYANI`
- **`Navbar.jsx`** — Utility top strip + sticky main nav (`Home · Menu · Reserve a Table · Catering · Track Order · Pages ▾`)
- **`Footer.jsx`** — Torn-paper newsletter bar + 4-column footer
- **`DishQuickViewModal.jsx`** — Portion variant, spice level & quantity picker
- **`CartDrawer.jsx`** — Live quote, promo codes, GPS reverse-geocoding, Razorpay checkout, UPI QR scanner & receipt
- **`OrderTrackerModal.jsx`** — Lookup by order code/phone, 5-step milestone timeline & 8s GPS polling
- **`AuthModal.jsx`** — Customer sign-in/sign-up & staff login with dev quick-fills
- **`CustomerAccountModal.jsx`** — Saved addresses & order history

<details>
<summary><b>Directory layout & API modules (<code>src/api/</code>)</b></summary>

<br />

```text
frontend/
├── .env.example                 # VITE_API_BASE_URL template
├── .gitignore                   # Ignores .env, dist/, node_modules/
├── index.html                   # Google Fonts, circular favicon & Razorpay script
├── public/
│   ├── assets/                  # Live demo screenshots (Home, Menu, Tables, Catering)
│   ├── favicon.png              # 128×128 circular biryani favicon
│   └── images/                  # Hero bowl, dishes/, garnish/ & UPI scanner
└── src/
    ├── api/
    │   ├── apiClient.js         # Shared Axios instance + Bearer token interceptor
    │   ├── authDeliveryApi.js   # Auth, addresses, manual billing, alerts & tracking
    │   ├── cartOrderApi.js      # Quotes, promos, charges config, orders & receipts
    │   ├── kitchenOwnerApi.js   # KOT, handi banner, hours, bookings, analytics & health
    │   ├── menuApi.js           # Grouped menu, categories, availability & CRUD
    │   └── paymentLedgerApi.js  # Razorpay, UPI/cash verify, refunds & export URLs
    ├── components/              # Pages, layout chrome, portals & modals
    └── data/                    # fallbackMenu.js & dishImages.js
```

</details>

---

## Setup & Commands

```powershell
# Optional: override backend URL (defaults to http://localhost:8080)
Copy-Item frontend\.env.example frontend\.env

cd frontend
npm install
npm run dev        # Start dev server on http://localhost:5173
npm run lint       # Run oxlint
npm run build      # Build production bundle into dist/
npm run preview    # Preview production bundle locally
```

> **Windows tip:** If PowerShell execution policy blocks `npm`, use `npm.cmd` (e.g. `npm.cmd run dev`).
> When the backend is unreachable, the storefront automatically switches to **Preview** mode powered by `src/data/fallbackMenu.js`.

---

<div align="center"><sub><b>Tejas Biryani Zone</b> · *Crafted with React 19, Vite 8 & Tailwind CSS v4*</sub></div>
