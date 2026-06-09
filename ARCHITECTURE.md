# Architecture Overview: Advice Match & Service Hub

## Scope

- **Project**: แอดไวซ์ช่วยเลือก — Advice Match & Service Hub
- **Inspection Date**: 2026-06-09
- **Inspected By**: Antigravity (using `senior-architect-agent` skill)
- **Intake Scope**: Full codebase review of the project
- **Final Documented Scope**: Core architecture, component responsibilities, data flow, and integration boundaries
- **Pass Level**: Focus Mode (focused on core components and data flows)
- **Pass Reason**: The system has a specific focus on lead generation, scraping scripts integration, and Telegram notification flow.
- **Inspection Source**: Read code files under `src/app`, `src/lib`, `prisma/schema.prisma`, and `scripts/`.
- **Existing Architecture Context Reused**: README.md, PLAN_FROM_GOOGLE_DOC.txt.

---

## Confirmed Facts

- **Fact**: The web application is built on Next.js 16 (App Router) with Tailwind CSS v4 and TypeScript.
  - **Evidence**: `package.json` config, file structure.
  - **Evidence strength**: Direct
  - **Verify first**: No
- **Fact**: Database management is handled via Prisma ORM 6.19.0.
  - **Evidence**: `package.json`, `prisma/schema.prisma`, `src/lib/prisma.ts`.
  - **Evidence strength**: Direct
  - **Verify first**: No
- **Fact**: A dual database architecture is supported: SQLite (`dev.db`) for local development, and Neon PostgreSQL (`schema.postgres.prisma`) for production.
  - **Evidence**: `package.json` scripts (`prisma:generate:pg`, `db:push:pg`), `netlify.toml`, `README.md`.
  - **Evidence strength**: Direct
  - **Verify first**: No
- **Fact**: The product matching logic uses a custom mathematical scoring engine calculating relevance based on user input, availability, clearance priority, promotion status, and budget alignment.
  - **Evidence**: `src/lib/matching.ts` (`matchProducts`).
  - **Evidence strength**: Direct
  - **Verify first**: No
- **Fact**: Notifications are pushed asynchronously to Telegram using the Telegram Bot API.
  - **Evidence**: `src/lib/telegram.ts` (`sendTelegramMessage`).
  - **Evidence strength**: Direct
  - **Verify first**: No

---

## Reasonable Inferences

- **Inference**: The Admin Lead View (`/admin`) checks the `ADMIN_API_KEY` for rudimentary authentication.
  - **Evidence**: `src/app/admin/login/page.tsx` and `src/lib/admin-auth.ts`.
  - **Evidence strength**: Inferred
  - **Verify first**: No
- **Inference**: Product inventory updates are done offline/locally by pulling from a sibling project (`weekly-content-planner`) via the `central-price-agent.py` script and then imported.
  - **Evidence**: `scripts/central-price-agent.py`.
  - **Evidence strength**: Inferred
  - **Verify first**: Yes (Check if scheduler runs this Python agent regularly on the host machine).

---

## Assumptions

- **Assumption**: The hosting environment (Netlify) supports outbound connections to the Telegram API.
  - **Reason**: Telegram messages are sent directly from the Netlify Next.js Serverless/Edge Functions when a lead is created.
  - **Evidence strength**: Assumed
  - **Verify first**: Yes (Validate on actual Netlify deployment).

---

## System Summary

"แอดไวซ์ช่วยเลือก" (Advice Match & Service Hub) is a mobile-first, conversion-driven Lead Closing Web App for the **Advice Sam Roi Yot** store. The primary business goal is to transform user interest in hardware products or repairs into highly actionable sales leads delivered to the store owner's Telegram channel with an automated, customized Thai reply draft prepared by code.

---

## Main Components

| Component | Responsibility | Status | Evidence | Evidence Strength | Verify First |
| --- | --- | --- | --- | --- | --- |
| **Web Front-end** | Provides a step-by-step wizard for Notebook choice, Repairs checking, Promotions, and Booking. | Implemented | `src/app/page.tsx` | Direct | No |
| **Admin Panel** | Displays leads, urgency status, and allows admins to login and copy recommended reply drafts. | Implemented | `src/app/admin/page.tsx` | Direct | No |
| **Product Feed Adapter** | normalizes inventory inputs and updates SQLite/Postgres. | Implemented | `src/lib/product-csv.ts`, `scripts/import-products.ts` | Direct | No |
| **Product Matching Engine** | Assigns scores to items and recommends 3 options: "Best Fit", "Best Value", "Stretch Budget". | Implemented | `src/lib/matching.ts` | Direct | No |
| **Lead Scoring System** | Scores leads (0-100) and classifies them as Hot/Warm/Cold based on phone, budget, urgency. | Implemented | `src/lib/lead-scoring.ts` | Direct | No |
| **Telegram Alert Agent** | Pushes formatted lead cards to the admin's Telegram chat. | Implemented | `src/lib/telegram.ts` | Direct | No |
| **Suggested Reply Generator** | Formulates a friendly, polite Thai response for the store manager to copy/paste. | Implemented | `src/lib/reply-generator.ts` | Direct | No |
| **Central Price Agent** | Local Python script that scrapes central price indexes, normalizes them, and syncs to Neon DB. | Implemented | `scripts/central-price-agent.py` | Direct | Yes |

---

## Architectural Diagrams

### 1. System Integration Boundary

```mermaid
flowchart TD
    subgraph Sibling Project [weekly-content-planner]
        Scraper[stock-scraper.ts] -->|Scrapes Advice Store| ExcelCache[(prices.xlsx / stock.xlsx)]
     flowchart
    end

    subgraph Advice MVP Local Environment
        SyncAgent[central-price-agent.py] -->|1. Reads Cache| ExcelCache
        SyncAgent -->|2. normalizes data & writes| LocalCSV[data/products.csv]
        SyncAgent -->|3. Pushes to db| DB[(dev.db / Neon PostgreSQL)]
    end

    subgraph Live Next.js Web App
        User[Client Browser] <-->|Interacts| NextApp[Next.js App Router]
        NextApp <-->|Queries/Writes| DB
        NextApp -->|Pushes Leads| Telegram[Telegram Bot API]
    end
    
    Telegram -.->|Delivers alert to| Admin[Admin Telegram App]
```

### 2. Lead Generation & Processing Flow

```mermaid
sequenceDiagram
    autonumber
    actor Client as Customer (Web UI)
    participant API as Next.js API (/api/leads)
    participant Engine as Matching Engine & Scoring
    participant DB as Database (Prisma)
    participant Tele as Telegram API
    actor Admin as Store Admin (Telegram)

    Client->>API: Submit Answers & Contact Info
    Note over API,Engine: Calculate Lead urgency (Hot/Warm/Cold)<br/>& Select 3 recommended products
    API->>Engine: Run matching & scoring
    Engine-->>API: Recommendations + Urgency + Suggested Reply
    API->>DB: Save Lead record (with recommendations)
    API->>Tele: Send Alert message (formatted details + suggested reply)
    Tele-->>Admin: Pushes alert notification
    API-->>Client: Show success page & Direct Contact button
```

---

## Key Directories & Files

- `prisma/`: Database configurations and seeding instructions.
  - [schema.prisma](file:///d:/por/project/advice%20mvp/prisma/schema.prisma): Local SQLite database schema.
  - [schema.postgres.prisma](file:///d:/por/project/advice%20mvp/prisma/schema.postgres.prisma): Production Neon PostgreSQL schema.
- `src/app/`: Next.js pages, APIs, and routes.
  - [page.tsx](file:///d:/por/project/advice%20mvp/src/app/page.tsx): Main questionnaire/flow page.
  - [api/leads/route.ts](file:///d:/por/project/advice%20mvp/src/app/api/leads/route.ts): Endpoint processing lead creation and telegram notification.
  - [api/recommendations/route.ts](file:///d:/por/project/advice%20mvp/src/app/api/recommendations/route.ts): Endpoint calculating product recommendations.
- `src/lib/`: Core service logic.
  - [matching.ts](file:///d:/por/project/advice%20mvp/src/lib/matching.ts): Matching logic and score calculations.
  - [lead-scoring.ts](file:///d:/por/project/advice%20mvp/src/lib/lead-scoring.ts): Score calculator for lead categorization.
  - [telegram.ts](file:///d:/por/project/advice%20mvp/src/lib/telegram.ts): Telegram message dispatcher.
- `scripts/`: Data synchronization agents.
  - [central-price-agent.py](file:///d:/por/project/advice%20mvp/scripts/central-price-agent.py): Automation sync worker.

---

## Open Questions

1. **Telegram Command Handler**: The plan mentions "Telegram Commands" (e.g. daily summaries, watcher, commands). Are these implemented in a separate bot repository, or will they be added here in a future phase?
2. **Scraper Scheduling**: Is `central-price-agent.py` scheduled via a cron job on Netlify/GitHub Actions, or run manually on a local server?

---

## Risks

- **SQLite Database Locking**: If multiple customers create leads simultaneously while SQLite is being written to, it could hit concurrency limits. Using Neon PostgreSQL in production mitigates this risk.
- **Telegram Bot Rate Limiting**: If there is sudden high traffic, Telegram Bot API limits could defer notifications.
- **Sync Script Dependency**: The Python central price sync script depends directly on `weekly-content-planner` being located at `D:/por/project app/weekly-content-planner` on the same machine. This makes cloud deployment of the scraper itself difficult without containerization/relocation.

---

## Validation Gate

1. **Claim traceability**: Yes, every claim is traceable to the source code files.
2. **Scope alignment**: Yes, the architecture overview represents the current scope of the Advice MVP project.
3. **Handoff readiness**: Yes, key directories, risks, and next steps are highlighted.
4. **Pass level stated**: Yes, Focus Mode.
5. **Inspection scope justified**: Yes, codebase inspection of Next.js and python scripts.
6. **Skipped areas named**: Hermes AI Agent integration (not yet implemented in code; plan is mock only).

---

## Next Steps

1. Verify environment credentials in Netlify.
2. Migrate local database to PostgreSQL / Neon when moving to staging.
3. Setup cron or scheduled task to run `central-price-agent.py` periodically on the local scraping host.
