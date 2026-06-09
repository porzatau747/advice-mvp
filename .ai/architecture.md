# System Architecture: Advice Match & Service Hub

This document defines the database schemas, matching engines, lead classification algorithms, notification adapters, and synchronization systems in the codebase.

---

## 1. Database Schema Specifications

The project maintains two schemas: `prisma/schema.prisma` (local SQLite target) and `prisma/schema.postgres.prisma` (production PostgreSQL/Neon target).

### A. Product Model
Stores inventory normalized from Central Advice prices and shop stock balances.
- `id` (String, PK): Unique identifier. Defaults to `cuid()`.
- `sku` (String, Unique): The Advice product code (e.g., `A0145576`).
- `name` (String): Cleaned product name.
- `category` (String): Normalized category (`notebook`, `pc`, `printer`, `monitor`, `gaming gear`, `component`, `network`, `accessory`).
- `brand` (String, Nullable): Brand name (e.g., `Lenovo`, `Epson`).
- `price` (Int): Calculated retail price in Baht.
- `compareAtPrice` (Int, Nullable): Original retail price before discount.
- `stockStatus` (String): Active statuses:
  - `in_stock`: Available locally (qty >= 2).
  - `low_stock`: Qty = 1.
  - `order_1_2_days`: Available from central depot, delivered in 1-2 days.
  - `out_of_stock`: Unavailable.
- `stockQty` (Int): Current quantities available locally.
- `orderEtaDays` (Int, Nullable): Arrival duration in days if back-ordered.
- `promotionNote` (String, Nullable): Clearance details and margin logs.
- `clearancePriority` (Int): Clearance urgency (0 to 9) based on aging.
- `useCaseTags` (String): Space-separated list of target tags for matching.
- `targetCustomer` (String): Space-separated string of audience types.
- `specs` (String, Nullable): Technical specifications and system logs.
- `imageUrl` (String, Nullable): Product image location.
- `active` (Boolean): Activation flag (defaults to `true`).

### B. Lead Model
Stores intake requests from the customer wizard questionnaire.
- `id` (String, PK): Unique lead identifier (`cuid()`).
- `flowType` (String): The source form flow (`buying`, `repair`, `promo`, `reserve`, `pickup`).
- `customerName` (String): Customer's name.
- `phone` (String, Nullable): Contact phone number.
- `contactChannel` (String, Nullable): Alternative contact details (LINE, Messenger).
- `budgetMin` / `budgetMax` (Int, Nullable): Chosen budget boundaries.
- `useCase` (String, Nullable): Customer's intended use cases.
- `targetCustomer` (String, Nullable): Chosen user profile.
- `deviceType` (String, Nullable): Chosen hardware class.
- `symptom` (String, Nullable): Technical issue symptoms.
- `preferredTiming` (String, Nullable): Preferred callback time.
- `deliveryPreference` (String, Nullable): Shipping method.
- `area` (String, Nullable): Customer location for pickups.
- `appointmentDate` / `appointmentTime` (String, Nullable): Appointment times.
- `note` (String, Nullable): Optional note text.
- `recommendedProducts` (String, Nullable): JSON string of matched products.
- `leadScore` (Int): Evaluated lead urgency score (0-100).
- `leadTemperature` (String): urgency rating (**Hot**, **Warm**, **Cold**).
- `suggestedReply` (String): Thai reply draft generated for the admin.
- `nextAction` (String): Calculated administrative follow-up action.
- `telegramSentAt` (DateTime, Nullable): Log of notification delivery times.

### C. Setting & SyncLog Models
- **Setting**: Key-value pairs storing system settings (e.g., `promotion_note`).
- **SyncLog**: Tracking logs from product sync executions.

---

## 2. Core Scoring & matching Engines

```
    Normalized Request Input (RecommendationInput)
                         │
                         ▼
┌──────────────────────────────────────────────────┐
│             Category Alias Mapping               │
│  Resolves: 'โน้ตบุ๊ก' -> 'notebook', etc.        │
└────────────────────────┬─────────────────────────┘
                         │
                         ▼
┌──────────────────────────────────────────────────┐
│              Product Filtering                   │
│  Excludes: 'out_of_stock' items                  │
└────────────────────────┬─────────────────────────┘
                         │
                         ▼
┌──────────────────────────────────────────────────┐
│             Scoring Calculations                 │
│  - Category Alias Match           : +34 pts      │
│  - Use Case Tag Match             : +18 pts      │
│  - Budget Limit Fit               : +26 / +12 pts│
│  - Stock Weight (in/low/order)    : +20 to -40   │
│  - Clearance Level Priority       : +0 to +14 pts│
│  - Active Promotion Note          : +6 pts       │
└────────────────────────┬─────────────────────────┘
                         │
                         ▼
┌──────────────────────────────────────────────────┐
│             Product Selection Selector           │
│  1. เหมาะที่สุด (Best Score)                     │
│  2. คุ้มสุดวันนี้ (Best Price in Budget)          │
│  3. เพิ่มงบแล้วจบกว่า (Budget Stretch <= 1.25)     │
└──────────────────────────────────────────────────┘
```

### A. Product matching Engine (`src/lib/matching.ts`)
Calculates matching weights for each product to find the best recommendations:
1. **Category Resolve**: Translates input strings (`deviceType` + `useCase` + `symptom`) into normalized target categories:
   - `notebook`, `pc`, `printer`, `monitor`, `gaming gear`, `service`.
2. **Scoring Breakdown**:
   - **Category Match**: `+34` if category aliases match product category or useCaseTags.
   - **Use Case Match**: `+18` if input useCase matches product metadata.
   - **Budget Match**:
     - `+26` if price is within budget (`price <= maxBudget` and `price >= minBudget - 1500`).
     - `+12` if slightly above budget limit (`price <= maxBudget * 1.12`).
     - `-18` if out of bounds.
   - **Stock Status**: `in_stock` (`+20`), `low_stock` (`+14`), `order_1_2_days` (`+10`), `out_of_stock` (`-40`).
   - **Clearance Priority**: `min(14, clearancePriority * 2)`.
   - **Active Promotion**: `+6` if `promotionNote` is present.
3. **Selection Criteria**:
   - **เหมาะที่สุด**: Product with the highest absolute match score.
   - **คุ้มสุดวันนี้**: The highest scored product that resides strictly within budget limits.
   - **เพิ่มงบแล้วจบกว่า**: The highest scored product that slightly exceeds budget (`price > maxBudget` and `price <= maxBudget * 1.25`).

### B. Lead Urgency Scoring (`src/lib/lead-scoring.ts`)
Scores leads (0 to 100) to map sales thermal status:
- **Base Weight**: `20`.
- **Contact Qualification**: `+25` if phone or contactChannel is filled.
- **Budget Qualification**: `+15` if max budget `>= 5000`.
- **Urgency Window**: `+20` if preferred timing includes "วันนี้", "ด่วน", or "พรุ่งนี้".
- **Critical Repairs**: `+15` if symptoms contain failure indicators ("เปิดไม่ติด", "เสีย", "จอฟ้า", "ปริ้นไม่ได้").
- **Product recommendations**: `+10` if matched recommendations exist.
- **Thermal Mapping**:
  - **Hot**: Score `>= 75`. Next Action: "ทักกลับทันทีพร้อมเสนอรุ่นหลักและจองสินค้า".
  - **Warm**: Score `>= 45`. Next Action: "ส่งตัวเลือก 2–3 รุ่นและถามข้อมูลปิดการขายเพิ่ม".
  - **Cold**: Score `< 45`. Next Action: "ส่งคำถามคัดกรองเพิ่มและเสนอโปรเบา ๆ".

---

## 3. Communication & Notification Dispatch (`src/lib/telegram.ts`)

- **Format Dispatcher**: Generates text messages based on `flowType` (buying, repair, pickup, etc.).
- **Bot Delivery**: Sends an HTTP POST request to:
  `https://api.telegram.org/bot{TELEGRAM_BOT_TOKEN}/sendMessage`
- **Fallback Handling**: If environment variables are missing, it logs skipped flags (`{ skipped: true }`) without throwing errors.

---

## 4. Suggested Response Generator (`src/lib/reply-generator.ts`)

Produces Thai message drafts according to flow boundaries:
- **Repair Flow**:
  - *Draft*: `"สวัสดีครับ [ชื่อลูกค้า] แอดรับเรื่องอาการ [อาการ] แล้วครับ แนะนำเริ่มจากเช็กอาการเบื้องต้นที่ร้านก่อน ถ้าสะดวก [เวลา] ส่งรูป/คลิปอาการมาเพิ่มได้เลยครับ"`
- **Pickup Flow**:
  - *Draft*: `"สวัสดีครับ [ชื่อลูกค้า] แอดรับคำขอนัดรับ-ส่งเครื่องซ่อมแล้วครับ เดี๋ยวแอดยืนยันพื้นที่และเวลาที่สะดวกกลับไป พร้อมแจ้งค่าใช้จ่ายก่อนเข้ารับครับ"`
- **Product Flow (with recommendations)**:
  - *Draft*: `"สวัสดีครับ [ชื่อลูกค้า] จากโจทย์ที่แจ้งมา แอดแนะนำ [ชื่อสินค้า] ราคา [ราคา] บาท เพราะ [เหตุผล] ถ้าต้องการให้แอดเช็กของ/จองสินค้าให้ พิมพ์เบอร์หรือทักเพจได้เลยครับ"`
- **Default Fallback**:
  - *Draft*: `"สวัสดีครับ [ชื่อลูกค้า] แอดรับข้อมูลแล้วครับ เดี๋ยวช่วยเช็กตัวเลือกที่เหมาะกับงบและการใช้งานให้ครับ"`

---

## 5. Offline Inventory Synchronizer (`scripts/central-price-agent.py`)

A standalone orchestration worker that updates store price books and quantities:
1. **Cache Assessment**: Checks mod-times on local workbook cache files (`prices.xlsx` and `stock.xlsx`) inside a sibling project (`weekly-content-planner`).
2. **Refresher Trigger**: If cached files are older than 3 days, it executes the scraping tool (`apps/scraping-worker/src/stock-scraper.ts` in the sibling project) to pull live data.
3. **Data Normalization (`build-product-feed-from-excel.py`)**:
   - Parses Excel sheets via `openpyxl`.
   - Associates stock rows with prices by `Code` keys.
   - Infers brands, categories, tags, and clearance priority ranks.
   - Saves clean CSV feeds to `data/products.csv`.
4. **Prisma Bulk Import**: Triggers `scripts/import-products.ts` to perform a bulk-replace database migration transaction.
