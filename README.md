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

หมายเหตุ: Phase 1 ใช้ SQLite ผ่าน Prisma เพื่อให้รัน local ได้ทันที ถ้าจะ production ค่อยย้ายเป็น PostgreSQL ใน Phase 2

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
