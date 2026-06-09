# Project Map: Advice Match & Service Hub

This document catalogs code files, endpoints, environments, and integration tools to map system boundaries.

---

## 1. Directory Tree & Roles

```
.
├── prisma/                          # Database configuration
│   ├── dev.db                       # Active SQLite local database file
│   ├── schema.prisma                # Local schema file (SQLite provider)
│   ├── schema.postgres.prisma       # Production schema file (PostgreSQL provider)
│   └── seed.ts                      # Populates initial mock products
│
├── data/                            # File storage folder
│   ├── products.csv                 # Clean product database feed
│   └── central_prices.csv           # Raw extracted price lists
│
├── scripts/                         # Batch processors & Sync agents
│   ├── central-price-agent.py       # Scrapes, normalizes, and syncs price feeds
│   ├── build-product-feed-from-excel.py  # normalizes source Excel files to CSV formats
│   ├── import-products.ts           # Imports raw CSV data to DB via Prisma
│   ├── test-logic.ts                # logic tests for scoring and matching
│   └── test-admin-import.ts         # Verifies product import mechanisms
│
├── src/
│   ├── app/                         # App Router Pages & Handlers
│   │   ├── page.tsx                 # Main wizard UI questionnaire page
│   │   ├── layout.tsx               # Entry shell, styling imports, fonts
│   │   ├── globals.css              # Style definitions, Tailwind v4 imports
│   │   │
│   │   ├── admin/                   # Administrative Panel Dashboard
│   │   │   ├── page.tsx             # Lead management dashboard (requires cookies)
│   │   │   └── login/
│   │   │       └── page.tsx         # Password login screen
│   │   │
│   │   └── api/                     # Backend endpoint routes
│   │       ├── leads/               # lead logs queries (GET) and creation (POST)
│   │       ├── products/            # Returns active product details (GET)
│   │       ├── recommendations/     # Calculates matches on parameters (POST)
│   │       └── admin/               # Admin summaries, logins, logouts
│   │
│   └── lib/                         # Core library files (Business logic)
│       ├── prisma.ts                # Singleton config for Prisma database client
│       ├── types.ts                 # Type contracts for leads and recommendations
│       ├── admin-auth.ts            # Admin security checks & keys
│       ├── matching.ts              # Scoring engine weight matching calculators
│       ├── lead-scoring.ts          # Thermal priority rating classifier
│       ├── reply-generator.ts       # Thai auto-reply composer
│       ├── product-feed.ts          # Upsertion wrappers and product lists
│       ├── product-csv.ts           # Utility parsing CSV files to typed objects
│       └── telegram.ts              # Telegram bot webhook interfaces
│
└── package.json                     # Dependency manifests & scripts
```

---

## 2. API Endpoint Catalog

All routes are located under `src/app/api/`.

### A. Lead Creation & Fetch (`/api/leads`)
- **POST**: Creates a lead record. It evaluates parameters against the Zod schema, generates recommended matches, computes thermal ratings and suggestions, saves the lead, and sends an alert message to Telegram.
  - *Payload*: `RecommendationInput` + `customerName` + `phone` or `contactChannel` (Zod validation).
- **GET**: Returns the latest 100 lead records.

### B. Live recommendations (`/api/recommendations`)
- **POST**: Matches products on the fly during user inputs without saving lead records.
  - *Payload*: `RecommendationInput` parameters.

### C. Active inventory (`/api/products`)
- **GET**: Returns the active product list, sorted by clearancePriority (desc) and price (asc).

### D. Administrative operations (`/api/admin/...`)
- **POST `/api/admin/login`**: Authenticates credentials and sets the cookie named `advice_admin_key`.
- **POST `/api/admin/logout`**: Deletes the administrative session cookie.
- **GET `/api/admin/summary`**: Returns metrics (active count, leads count, hot count) and the latest 20 lead cards. *Authorization required*.

---

## 3. Automation Scripts Entry Points

NPM scripts map to execution triggers:

- **Local Dev Server**: `npm run dev` starts the application locally.
- **Scraper Synchronizer**: `npm run sync:central-price` triggers `central-price-agent.py` to synchronize inventory.
- **Logic Tests**: `npm run test:logic` runs type assertions on matching and scoring engines.
- **Bulk CSV Importer**: `npm run import:products` parses `data/products.csv` and updates SQLite/Postgres.
- **Admin Import Check**: `npm run test:admin-import` verifies database imports.
