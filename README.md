# แอดไวซ์ช่วยเลือก — Advice Match & Service Hub

Lead Closing Web App สำหรับร้าน Advice สามร้อยยอด ช่วยลูกค้าเลือกสินค้าไอที เช็กอาการซ่อม ดูโปร จองสินค้า และนัดรับ-ส่งเครื่องซ่อม แล้วส่ง Lead ให้แอดมินปิดการขายต่อ

## Phase 1 MVP ที่ทำในโปรเจคนี้

- Home Page ภาษาไทย
- Flow ช่วยเลือกโน้ตบุ๊ก / คอม
- Flow เช็กอาการคอม / ปริ้นเตอร์
- Flow โปรคุ้มวันนี้
- Flow จองสินค้า / สั่งของรับพรุ่งนี้
- Flow นัดรับ-ส่งเครื่องซ่อม
- Product Feed Adapter แบบ mock/manual ผ่าน Prisma seed
- Product Matching Engine เลือก 3 ตัวเลือก: เหมาะที่สุด / คุ้มสุดวันนี้ / เพิ่มงบแล้วจบกว่า
- Lead Form + Lead Scoring Hot/Warm/Cold
- Suggested Reply ภาษาไทยสำหรับแอดมิน
- Telegram Alert เมื่อมี Lead ใหม่ ถ้าตั้งค่า token/chat id
- Admin Lead View ที่ `/admin`

## ติดตั้ง

```bash
cd "D:/por/project/advice mvp"
npm install
```

## ตั้งค่า .env

คัดลอกจาก `.env.example` หรือใช้ `.env` ที่มีอยู่แล้ว:

```env
DATABASE_URL="file:./dev.db"
TELEGRAM_BOT_TOKEN=
TELEGRAM_CHAT_ID=
NEXT_PUBLIC_FACEBOOK_PAGE_URL=https://www.facebook.com/AdviceSamroiyod
NEXT_PUBLIC_LINE_OA_URL=
ADMIN_API_KEY=
STORE_NAME="Advice สามร้อยยอด"
STORE_PHONE=
```

หมายเหตุ: Phase 1 ใช้ SQLite ผ่าน Prisma เพื่อให้รัน local ได้ทันที ถ้าจะ production ให้ใช้ Neon PostgreSQL ตามขั้นตอน Netlify ด้านล่าง

## Deploy บน Netlify + Neon

> สำคัญ: ถ้าเคยแคปหน้าจอที่มี connection string/รหัสผ่าน ให้กด `Reset password` ใน Neon แล้วใช้ connection string ใหม่ก่อน deploy จริง

### Netlify Environment Variables

ใส่ใน Netlify → Site configuration → Environment variables:

```env
DATABASE_URL=postgresql://...neon.../neondb?sslmode=require&channel_binding=require
ADMIN_API_KEY=รหัสยาวสำหรับเข้า /admin
TELEGRAM_BOT_TOKEN=token ของ bot
TELEGRAM_CHAT_ID=chat id ที่รับ lead
NEXT_PUBLIC_FACEBOOK_PAGE_URL=https://www.facebook.com/AdviceSamroiyod
NEXT_PUBLIC_LINE_OA_URL=
STORE_NAME=Advice สามร้อยยอด
STORE_PHONE=
```

ห้าม commit ค่า secret จริงลง Git หรือส่งซ้ำในแชต

### Build settings บน Netlify

โปรเจคมี `netlify.toml` แล้ว โดย Netlify จะใช้ build command นี้:

```bash
npm run prisma:generate:pg && npm run build:netlify
```

คำสั่งนี้จะ generate Prisma Client ด้วย PostgreSQL schema แล้ว build Next.js

### เตรียม Neon database ครั้งแรก

บนเครื่อง local ให้ตั้ง `DATABASE_URL` เป็น connection string Neon ชุดใหม่ แล้วรัน:

```bash
npm run db:push:pg
npm run import:products
```

หลังจากนั้น deploy Netlify ได้

## Local vs Production schema

- Local dev: `prisma/schema.prisma` ใช้ SQLite (`file:./dev.db`)
- Production/Netlify: `prisma/schema.postgres.prisma` ใช้ PostgreSQL/Neon

## สร้าง database และ seed/import products

```bash
npx prisma generate
npx prisma db push
npm run seed
npm run import:products
```

สินค้าใช้งานจริงรอบ MVP แก้ได้ที่:

```text
data/products.csv
```

## Central price sync agent

ใช้เมื่อต้องให้ระบบดึงราคากลางจากเว็บหลังบ้านแบบอัตโนมัติ:

```bash
npm run sync:central-price
```

พฤติกรรม:

- ใช้เครื่องมือเดิมจาก `D:/por/project app/weekly-content-planner/apps/scraping-worker/src/stock-scraper.ts`
- ถ้า `weekly-content-planner/data/prices.xlsx` ยังใหม่กว่า 3 วัน จะใช้ไฟล์ cache เป็นราคากลางหลัก ไม่ scrape ใหม่
- ถ้าไฟล์ราคากลางเก่ากว่า 3 วัน หรือใช้ `npm run sync:central-price:force` จะ scrape ทุกหมวดใหม่แบบ timeout ยาว
- copy `prices.xlsx` และ `stock.xlsx` มาไว้ใน `data/`
- export `data/central_prices.csv`, `data/products.csv`, `data/product_analysis_report.md`
- ถ้าตั้ง `NEON_DATABASE_URL` หรือ `DATABASE_URL` เป็น PostgreSQL จะ push schema และ import products เข้า Neon

ทดสอบแบบไม่ scrape/ไม่ import:

```bash
npm run sync:central-price:dry-run
```

ตั้งค่า local `.env` สำหรับ agent:

```env
NEON_DATABASE_URL=postgresql://...neon.../neondb?sslmode=require&channel_binding=require
```

> ถ้า local `DATABASE_URL` ยังเป็น SQLite ให้ใช้ `NEON_DATABASE_URL` แทน เพื่อไม่ทำให้ local dev พัง


## รัน dev server

```bash
npm run dev
```

เปิด:

```text
http://localhost:3000
```

Admin:

```text
http://localhost:3000/admin
```

ถ้าตั้ง `ADMIN_API_KEY` แล้ว ให้เปิด `/admin/login` และกรอกค่านั้นก่อนดู Lead

## ทดสอบ Recommendation API

```bash
curl -X POST http://localhost:3000/api/recommendations \
  -H "Content-Type: application/json" \
  -d '{"deviceType":"notebook","useCase":"เรียน ทำงาน","budgetMax":20000,"targetCustomer":"ผู้ปกครอง"}'
```

## ทดสอบส่ง Lead

```bash
curl -X POST http://localhost:3000/api/leads \
  -H "Content-Type: application/json" \
  -d '{"flowType":"buying","customerName":"ลูกค้าทดสอบ","phone":"0812345678","deviceType":"notebook","useCase":"เรียน ทำงาน","budgetMax":20000,"preferredTiming":"วันนี้"}'
```

ถ้าไม่ได้ตั้ง Telegram ระบบจะบันทึก Lead และข้ามการส่ง Telegram โดยตอบ `skipped: true`

## ทดสอบ logic

```bash
npm run test:logic
```

## Build production

```bash
npm run build
npm run start
```

## งานที่ยังเป็น mock ใน Phase 1

- Product feed ยังเป็น mock/manual seed ไม่ได้เชื่อมโปรเจคสต็อกจริง
- รูปสินค้าใช้ placeholder/ยังไม่ผูก CDN
- Telegram ส่งได้เมื่อใส่ token/chat id แต่ยังไม่มี command bot เต็มรูปแบบ
- Admin ยังเป็น lead view เบื้องต้น ยังไม่มี auth จริง

## พร้อมเชื่อมต่อ Phase 2

- Adapter สำหรับข้อมูลสต็อกจริง
- Sync log เพิ่มละเอียดขึ้น
- Product price/stock watcher
- Telegram follow-up reminder
- รายงานรายวันจาก Lead/Pain Point
