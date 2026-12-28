<div align="center">

<img src="./frontend/public/teja-favicon.png" alt="Tejas Biryani Zone" width="96" height="96" />

# **Tejas Biryani Zone**

### *Slow-cooked Vignana Nagar Dum & Donne Biryani — ordered, cooked, tracked & reconciled in one modern full-stack platform.*

<p>
  <a href="https://tejas-biriyani.vercel.app/"><img src="https://img.shields.io/badge/Live_Demo-Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white" alt="Live Demo on Vercel" /></a>
  <img src="https://img.shields.io/badge/Java-21-ED8B00?style=for-the-badge&logo=openjdk&logoColor=white" alt="Java 21" />
  <img src="https://img.shields.io/badge/Spring_Boot-4.2.0-6DB33F?style=for-the-badge&logo=springboot&logoColor=white" alt="Spring Boot 4.2.0" />
  <img src="https://img.shields.io/badge/PostgreSQL-Database-316192?style=for-the-badge&logo=postgresql&logoColor=white" alt="PostgreSQL" />
  <img src="https://img.shields.io/badge/React-19-20232A?style=for-the-badge&logo=react&logoColor=61DAFB" alt="React 19" />
  <img src="https://img.shields.io/badge/Vite-8-646CFF?style=for-the-badge&logo=vite&logoColor=white" alt="Vite 8" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-v4-38B2AC?style=for-the-badge&logo=tailwindcss&logoColor=white" alt="Tailwind CSS v4" />
  <img src="https://img.shields.io/badge/Razorpay-Payments-0C2451?style=for-the-badge&logo=razorpay&logoColor=3395FF" alt="Razorpay" />
</p>

**[Live App](https://tejas-biriyani.vercel.app/)** · **[Screenshots](#-live-demo)** · **[Features](#-what-it-does)** · **[Architecture](#-architecture)** · **[Quick Start](#-quick-start)** · **[Backend Docs](./backend/README.md)** · **[Frontend Docs](./frontend/README.md)**

</div>

---

## Live Demo

<p align="center">
  <b>Live Deployment:</b> <a href="https://tejas-biriyani.vercel.app/">https://tejas-biriyani.vercel.app/</a>
</p>

<table>
  <tr>
    <td width="50%" align="center">
      <img src="./frontend/public/assets/Home.png" alt="Tejas Biryani Zone Home Page" /><br />
      <sub><b>Home</b> — Poster-style hero, parallax & scroll reveals</sub>
    </td>
    <td width="50%" align="center">
      <img src="./frontend/public/assets/Menu.png" alt="Tejas Biryani Zone Menu Page" /><br />
      <sub><b>Menu</b> — Torn-paper filters, 4-col grid & quick-view</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <img src="./frontend/public/assets/Reserve-a-table.png" alt="Tejas Biryani Zone Reserve a Table Page" /><br />
      <sub><b>Reserve a Table</b> — Instant dine-in booking flow</sub>
    </td>
    <td width="50%" align="center">
      <img src="./frontend/public/assets/Catering.png" alt="Tejas Biryani Zone Catering Page" /><br />
      <sub><b>Catering</b> — Party buckets & live cost estimator</sub>
    </td>
  </tr>
</table>

---

## What It Does

| Experience | Highlights |
| :--- | :--- |
| **Customer Storefront** | Animated poster Home page, categorized Menu with search & `All / Veg / Non-Veg` filters, favorites (`localStorage`), and portion/spice quick-view modal |
| **Cart & Checkout** | Server-side cart quoting, promo codes, live GPS reverse-geocoding, **Razorpay** checkout, UPI QR scanner/deep link, cash-counter orders & digital receipts |
| **Live Order Tracking** | Lookup by order code or phone, 5-step delivery milestone timeline, and auto-polling rider GPS |
| **Bookings** | Dedicated **Reserve a Table** and **Party Catering** pages with instant guest-count & package quotes |
| **Admin & Owner Command Center** | Live order alerts, payment verification, manual walk-in cash bills, analytics, KOT board, handi status banner, **Excel/CSV** monthly ledger & menu manager |
| **Delivery Rider Console** | Role-gated assigned orders list, live GPS broadcasting, test ping trigger & delivery stage updates |

---

## Architecture

```mermaid
flowchart LR
    Client["React 19 + Vite UI"] -->|"REST /api/* + Bearer Token"| API["Spring Boot 4.2 API"]
    API -->|"Spring Data JPA"| DB[("PostgreSQL")]
    API -->|"SDK + Webhook"| RZP["Razorpay Gateway"]
    API -->|"Apache POI"| XLSX["Monthly .xlsx / .csv Exports"]
```

```text
tejas-biriyani-zone/
├── backend/                # Spring Boot REST API (com.tejasbiryani) -> backend/README.md
│   ├── .env.example        # Strict env variable template (no hardcoded defaults)
│   ├── .gitattributes      # Line endings for mvnw / mvnw.cmd
│   ├── pom.xml             # Maven build & dependencies (Java 21, Spring Boot 4.2.0)
│   └── src/
├── frontend/               # React + Vite web client -> frontend/README.md
│   ├── .env.example        # API base URL template
│   ├── public/assets/      # Live UI demo screenshots
│   └── src/
├── .gitattributes          # Repo-wide line-ending & binary rules
├── .gitignore              # Secrets, IDE & build ignore rules
└── README.md               # You are here
```

> **Dedicated Guides**
> - **[`backend/README.md`](./backend/README.md)** — Package map, 12 JPA entities, complete REST API catalog, strict `.env` setup & Maven commands.
> - **[`frontend/README.md`](./frontend/README.md)** — UI views & modals, design tokens, Axios API modules, typography, motion & Vite commands.

---

## Quick Start

**Prerequisites:** Java `21` · Node.js `20+` · PostgreSQL (`tejas_biryani_db`)

```powershell
# 1. Backend API
Copy-Item backend\.env.example backend\.env   # Fill values (do NOT wrap in quotes)
cd backend
.\mvnw.cmd test-compile
.\mvnw.cmd spring-boot:run                    # Starts on SERVER_PORT (e.g. :8080)
```

```powershell
# 2. Frontend Client
Copy-Item frontend\.env.example frontend\.env # Optional if changing API URL
cd frontend
npm install
npm run dev                                   # Starts on http://localhost:5173
```

---

## Roadmap

- [x] Refactor backend package (`com.example.demo` → `com.tejasbiryani`) and artifact (`tejas-biryani-zone-backend`)
- [x] Migrate backend config to strict `.env` / `.env.example` with zero `${VAR:default}` fallbacks
- [x] Align Lombok version with Spring Boot `4.2.0` (`1.18.48`)
- [x] Add root & backend `.gitattributes` and remove stale Gradle references
- [x] Launch unified light editorial UI across Home, Menu, Reserve a Table, Catering, Cart, Tracker, Auth, Owner & Rider portals
- [ ] Restyle `CustomerAccountModal` to match the light brand theme
- [ ] Clean up remaining 8 pre-existing `oxlint` warnings
- [ ] Expand automated backend test coverage & add Docker / CI workflow

---

<div align="center">

**No. 35, 8th Cross, Vignana Nagar, Bengaluru — 560075**

<sub>Crafted with care for <b>Tejas Biryani Zone</b> · *True love = Biryani*</sub>

</div>
