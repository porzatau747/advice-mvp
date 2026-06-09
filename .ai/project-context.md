# Project Context: Advice Match & Service Hub

This document serves as the high-level onboarding briefing for the **Advice Match & Service Hub** (แอดไวซ์ช่วยเลือก) project, tailored for developers and AI agents.

## 1. Project Intent & Purpose

- **Primary Goal**: Help customers of the **Advice Sam Roi Yot** (แอดไวซ์ สามร้อยยอด) store select IT hardware (notebooks, desktops), diagnose technical issues (computer/printer repairs), check hot promotions, book items, and schedule pickup/delivery.
- **Lead Capture**: Rather than a shopping catalog or e-commerce store with carts and checkouts, this is a **Lead Closing Web App**. It converts user inputs into highly qualified leads delivered directly to the store manager's Telegram chat.
- **Sales Copilot**: Each lead is enriched with a calculated urgency score (Hot/Warm/Cold), recommended hardware products from the shop's database, and a polite, pre-formatted customer response in Thai for the store manager to copy-paste.

---

## 2. Product Philosophy

- **No User Registration**: Customers should not need to sign up or create accounts.
- **No Online Payment (Phase 1)**: Transactions are finalized off-platform by the admin after receipt of the Telegram lead.
- **Mobile-First Design**: The client application is structured as a single-page step-by-step wizard optimized for mobile screens (Facebook links, LINE OA Rich Menu, QR Codes).
- **Anti-Overengineering**: Avoid large dashboards, analytics charts, and complex state management. Prioritize high-speed matching, lead scoring, and instant dispatches.

---

## 3. High-Level System Architecture

The project is structured as a monorepo Next.js app hosting both client-side components and serverless API endpoints, integrated with local automation scripts.

```
                    ┌────────────────────────┐
                    │  Customer Browser UI   │
                    └───────────┬────────────┘
                                │ JSON
                                ▼
                   ┌──────────────────────────┐
                   │   Next.js API Handlers   │
                   │  (/api/leads, /api/recs) │
                   └────────────┬─────────────┘
                                │
          ┌─────────────────────┼─────────────────────┐
          ▼                     ▼                     ▼
┌───────────────────┐ ┌───────────────────┐ ┌───────────────────┐
│  Matching Engine  │ │  Lead Classifier  │ │ Telegram Dispatch │
│    (matching.ts)  │ │ (lead-scoring.ts) │ │   (telegram.ts)   │
└─────────┬─────────┘ └─────────┬─────────┘ └─────────┬─────────┘
          │                     │                     │
          └─────────────────────┼─────────────────────┘
                                ▼
                     ┌─────────────────────┐
                     │  Prisma Client DB   │
                     │ (SQLite / Postgres) │
                     └─────────────────────┘
```

- **Client Front-End**: Next.js App Router UI (`src/app/page.tsx`).
- **Serverless Backend APIs**: Next.js API routes (`src/app/api/...`).
- **Persistence Layer**: Prisma ORM (`prisma/`) targeting SQLite locally and Neon PostgreSQL in production.
- **Data Sync Pipeline**: Python sync agents (`scripts/`) normalize inventory lists and push updates to the database.

---

## 4. Key Workflows

### A. Customer Lead Intake
1. A customer answers questions on the Web UI (e.g., selects "Notebook", selects "เรียน ทำงาน" use case, inputs a budget of "20,000 บาท").
2. The UI calls `/api/recommendations` to preview matched items, or `/api/leads` to submit their final request.
3. The `/api/leads` handler:
   - Validates contact details (ensures either phone or contact handle is supplied).
   - Retrieves active products from the DB.
   - Executes the **Product Matching Engine** to pick the top 3 items.
   - Runs the **Lead Urgency Score Classifier** to determine Hot/Warm/Cold status.
   - Triggers the **Suggested Reply Generator** to formulate the Thai response message.
   - Saves the lead details to the database.
   - Dispatches a formatted card to the Telegram Bot API.

### B. Offline Inventory Sync
1. A cron job or script runner triggers `scripts/central-price-agent.py`.
2. The agent reads the stock Excel sheets (`prices.xlsx` and `stock.xlsx`) parsed by the local scraping worker of the sibling project `weekly-content-planner`.
3. It normalizes this data to create brand names, category tags, stock status, and clearance priority ratings.
4. It exports this normalized feed as `data/products.csv`.
5. It runs the bulk importer `scripts/import-products.ts` via Prisma to update the local SQLite database or the remote Neon PostgreSQL database.
