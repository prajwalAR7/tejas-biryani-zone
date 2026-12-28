<div align="center">

# **Tejas Biryani Zone — Backend API**

### *Production-style Spring Boot 4 REST service for ordering, KOT ops, payments, delivery GPS & Excel accounting.*

<p>
  <img src="https://img.shields.io/badge/Java-21-ED8B00?style=for-the-badge&logo=openjdk&logoColor=white" alt="Java 21" />
  <img src="https://img.shields.io/badge/Spring_Boot-4.2.0-6DB33F?style=for-the-badge&logo=springboot&logoColor=white" alt="Spring Boot 4.2.0" />
  <img src="https://img.shields.io/badge/PostgreSQL-JPA-316192?style=for-the-badge&logo=postgresql&logoColor=white" alt="PostgreSQL" />
  <img src="https://img.shields.io/badge/Maven_Wrapper-3.9.9-C71A36?style=for-the-badge&logo=apachemaven&logoColor=white" alt="Maven 3.9.9" />
  <img src="https://img.shields.io/badge/Apache_POI-5.3.0-217346?style=for-the-badge&logo=microsoftexcel&logoColor=white" alt="Apache POI" />
  <img src="https://img.shields.io/badge/Razorpay-1.4.6-0C2451?style=for-the-badge&logo=razorpay&logoColor=3395FF" alt="Razorpay" />
</p>

**[Project Root](../README.md)** · **[Frontend Docs](../frontend/README.md)** · **[Environment](#-environment-env)** · **[API Reference](#-rest-api-reference)** · **[Commands](#-build--run)**

</div>

---

## Key Numbers

| Metric | Count |
| :--- | :---: |
| **Base Package** | `com.tejasbiryani` |
| **Artifact ID** | `tejas-biryani-zone-backend` |
| **REST Controllers** | `12` |
| **Services** | `11` |
| **JPA Entities** | `12` |
| **Repositories** | `10` |
| **DTO Modules** | `9` |
| **Lombok (managed)** | `1.18.48` |

---

## Package Layout

```text
backend/
├── .env.example                            # Required keys template (zero values)
├── .gitattributes                          # /mvnw LF · /mvnw.cmd CRLF
├── .gitignore                              # Ignores .env, target/, IDE files & crash logs
├── mvnw / mvnw.cmd / .mvn/                 # Bundled Maven Wrapper
├── pom.xml                                 # Build & dependency config
└── src/
    ├── main/java/com/tejasbiryani/
    │   ├── TejasBiryaniZoneApplication.java
    │   ├── config/                         # CorsConfig, DataSeeder
    │   ├── controller/                     # 12 REST controllers under /api/*
    │   ├── dto/                            # 9 request/response DTO classes
    │   ├── entity/                         # 12 PostgreSQL JPA entities
    │   ├── exception/                      # BadRequest, ResourceNotFound, GlobalExceptionHandler
    │   ├── repository/                     # 10 Spring Data JPA repositories
    │   └── service/                        # 11 business logic services
    ├── main/resources/
    │   └── application.properties          # Strict ${VAR} bindings (imports .env)
    └── test/java/com/tejasbiryani/
        └── TejasBiryaniZoneApplicationTests.java
```

---

## Environment (`.env`)

> **Zero hardcoded fallbacks:** Every key in `application.properties` and every Java `@Value` annotation uses strict `${VAR}` references — no `:default` values are exposed in source control.

```powershell
Copy-Item backend\.env.example backend\.env
```

Spring Boot loads `backend/.env` natively — no extra dependency required:

```properties
spring.config.import=optional:file:.env[.properties],optional:file:backend/.env[.properties]
```

> **Tip:** Do **not** wrap values in quotes inside `backend/.env` because `[.properties]` preserves literal quotes.

<details>
<summary><b>View all 18 required environment variables</b></summary>

<br />

| Variable | Description |
| :--- | :--- |
| `SERVER_PORT` | HTTP server port (e.g. `8080`) |
| `DB_URL` | PostgreSQL JDBC URL (e.g. `jdbc:postgresql://localhost:5432/tejas_biryani_db`) |
| `DB_USERNAME` | PostgreSQL username |
| `DB_PASSWORD` | PostgreSQL password |
| `JPA_DDL_AUTO` | Hibernate schema strategy (`update`, `validate`, etc.) |
| `CORS_ALLOWED_ORIGINS` | Comma-separated allowed frontend origins (e.g. `http://localhost:5173,https://tejas-biriyani.vercel.app`) |
| `JWT_SECRET` | Auth token signing secret |
| `OWNER_PIN` | Owner portal PIN |
| `KITCHEN_PIN` | Kitchen portal PIN |
| `RAZORPAY_KEY_ID` | Razorpay API key ID |
| `RAZORPAY_KEY_SECRET` | Razorpay API key secret |
| `RAZORPAY_WEBHOOK_SECRET` | Razorpay webhook verification secret |
| `OWNER_PHONE` | Owner notification target phone |
| `ADMIN_PHONE` | Admin notification target phone |
| `BRANCH_NAME` | Branch name displayed on receipts & dashboard |
| `BRANCH_ADDRESS` | Branch street address |
| `BRANCH_PHONE` | Branch contact phone |
| `BRANCH_GSTIN` | Branch GST identification number |

</details>

---

## Domain Model

| Entity | Role |
| :--- | :--- |
| `AppUser` | Customer, owner, admin & rider accounts with saved addresses |
| `MenuItem` · `MenuVariant` | Catalog dishes, veg flags, stock state & portion pricing |
| `ChargesConfig` | Packaging, GST & delivery fee rules |
| `CustomerOrder` · `OrderItem` | Order lifecycle, payment verification, promos & line items |
| `KitchenOperationState` | Live handi status banner & store operating hours |
| `CateringBooking` | Bulk catering estimates, guest counts & approval status |
| `TableReservation` | Dine-in table reservations by date & party size |
| `RiderLocationHistory` | Timestamped rider GPS coordinates for live tracking |
| `OrderNotification` | Owner/admin alerts & live notification feed |
| `MonthlyLedgerEntry` | Month-wise accounting records powering Excel/CSV exports |

---

## REST API Reference

Base path: `/api`

<details open>
<summary><b>Expand all 12 controllers</b></summary>

<br />

| Controller | Base Path | Endpoints |
| :--- | :--- | :--- |
| `AuthController` | `/api/auth` | `POST /register`, `POST /login`, `GET /me`, `POST /me/addresses`, `GET /users/delivery-boys` |
| `MenuController` | `/api/menu` | `GET /`, `GET /categories`, `GET /grouped`, `GET /test-item`, `GET /{id}`, `POST /`, `PUT /{id}`, `PATCH /{id}/availability`, `DELETE /{id}` |
| `CartController` | `/api/cart` | `POST /quote`, `POST /validate`, `POST /apply-promo`, `GET /charges-config`, `PUT /charges-config`, `POST /quick-test-chocolate` |
| `OrderController` | `/api/orders` | `POST /`, `GET /`, `GET /months`, `GET /code/{orderCode}`, `GET /by-phone/{phone}`, `GET /{id}`, `PATCH /{id}/cancel`, `POST /{id}/repeat`, `GET /{id}/receipt`, `PATCH /{id}/delivery-stage`, `DELETE /{id}` |
| `BillingController` | `/api/billing` | `POST /manual-bills` |
| `PaymentController` | `/api/payments` | `POST /razorpay/create-order`, `POST /razorpay/verify`, `POST /simulate-success`, `POST /cash-counter/confirm`, `GET /{orderId}/status`, `POST /{orderId}/refund`, `POST /webhook/razorpay`, `PATCH /{orderId}/verify` |
| `KitchenController` | `/api/kitchen` | `GET /queue`, `PATCH /orders/{id}/status`, `PATCH /orders/{id}/prep-time`, `GET /handi-status`, `PUT /handi-status`, `GET /store-hours`, `PUT /store-hours`, `GET /summary` |
| `DeliveryController` | `/api/delivery` | `POST /orders/{orderId}/location`, `GET /orders/{orderId}/tracking`, `GET /my-orders` |
| `AlertController` | `/api/alerts` | `GET /live-feed`, `GET /notifications`, `PATCH /{orderId}/read` |
| `BookingController` | `/api/bookings` | `POST /catering/estimate`, `POST /catering`, `GET /catering`, `PATCH /catering/{id}/status`, `POST /tables`, `GET /tables`, `PATCH /tables/{id}/status`, `DELETE /tables/{id}` |
| `LedgerController` | `/api/ledger` | `GET /months`, `GET /month/{monthKey}`, `GET /month/{monthKey}/summary`, `GET /export/xlsx`, `GET /export/xlsx/{monthKey}`, `GET /export/csv/{monthKey}`, `POST /sync/{orderId}`, `GET /yearly/{year}`, `GET /audit-check` |
| `OwnerController` | `/api` | `POST /owner/auth/verify-pin`, `GET /owner/dashboard/overview`, `GET /owner/analytics/top-items`, `GET /owner/analytics/payment-breakdown`, `GET /owner/analytics/order-types`, `GET /owner/branch-info`, `GET /health` |

</details>

---

## Build & Run

Run from `backend/`:

```powershell
.\mvnw.cmd -B clean test-compile   # Clean compile main & test sources
.\mvnw.cmd spring-boot:run         # Start the REST API
.\mvnw.cmd test                    # Execute tests (needs PostgreSQL + .env)
.\mvnw.cmd package -DskipTests     # Build executable JAR
```

### Quick Troubleshooting
- **Stale `pom.xml` red squiggles in IDE:** run `Java: Clean Java Language Server Workspace` (VS Code / Antigravity) or `Maven → Update Project (Force Update)` (Eclipse / STS).
- **Unresolved `${...}` on startup:** confirm `backend/.env` exists and every key from `.env.example` is populated.

---

<div align="center"><sub><b>Tejas Biryani Zone</b> · `com.tejasbiryani:tejas-biryani-zone-backend`</sub></div>
