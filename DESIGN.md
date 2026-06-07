---
name: Advice Match & Service Hub
description: The Friendly IT Advisor
colors:
  primary: "#ef4444"
  primary-hover: "#dc2626"
  neutral-bg: "#f7f4ef"
  neutral-ink: "#18181b"
  neutral-border: "#e7dfd4"
  soft-bg: "#fff7ed"
  soft-border: "#fed7aa"
  soft-text: "#9a3412"
typography:
  display:
    fontFamily: "Arial, Helvetica, sans-serif"
    fontSize: "clamp(2.5rem, 6vw, 4rem)"
    fontWeight: 900
    lineHeight: 1.1
    letterSpacing: "-0.02em"
  body:
    fontFamily: "Arial, Helvetica, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.5
    letterSpacing: "normal"
rounded:
  sm: "8px"
  md: "16px"
  lg: "24px"
  full: "999px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "16px"
  lg: "24px"
  xl: "32px"
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "#ffffff"
    rounded: "{rounded.full}"
    padding: "12.8px 18.4px"
  button-primary-hover:
    backgroundColor: "{colors.primary-hover}"
  button-soft:
    backgroundColor: "{colors.soft-bg}"
    textColor: "{colors.soft-text}"
    rounded: "{rounded.full}"
    padding: "12.8px 18.4px"
  card:
    backgroundColor: "rgba(255, 255, 255, 0.88)"
    rounded: "{rounded.lg}"
    padding: "24px"
  input:
    backgroundColor: "#ffffff"
    rounded: "{rounded.md}"
    padding: "12.8px 15.2px"
---

# Design System: Advice Match & Service Hub

## 1. Overview

**Creative North Star: "The Friendly IT Advisor"**

ระบบการออกแบบแอดแอดไวซ์ช่วยเลือก (Advice Match) ได้รับการออกแบบภายใต้แนวคิด "ที่ปรึกษาไอทีที่เป็นมิตรและเข้าถึงง่าย" เพื่อให้บริการคัดเลือกสินค้าและนัดซ่อมคอมพิวเตอร์อย่างราบรื่นสำหรับลูกค้าทั่วไปในท้องถิ่น (Local Customers) ระบบปฏิเสธความเป็นเว็บเทคโนโลยีที่เต็มไปด้วยสเปกและคำศัพท์เทคนิคที่เข้าใจยาก แต่เน้นความอบอุ่น ความเป็นกันเอง และความกระชับฉับไวในการตอบสนอง

**Key Characteristics:**
- **Warm & Vibrant Tone**: การผสมผสานระหว่างสีแดงแบรนด์หลักกับเฉดสีส้ม-ครีมที่นุ่มนวล
- **Tactile Soft Layering**: การใช้ความโค้งมนที่ชัดเจน การ์ดมีมิติลอยตัว (Soft Shadow) สัมผัสได้ง่ายบนหน้าจอมือถือ
- **Conversational Copy**: ใช้ข้อความที่เป็นภาษาพูดที่สุภาพ กระชับ เหมือนคุยกับแอดมินใจดีหน้าร้าน

## 2. Colors

ตัวระบบใช้กลยุทธ์สีแบบ **Committed** โดยมีสีแดง Advice Red เป็นสีหลักประมาณ 10% เพื่อเน้นจุดเด่นในการปิดการขายและ CTA ขณะที่พื้นผิวส่วนใหญ่ถูกระบายด้วยโทนสีครีม-อุ่น (Warm-neutrals) เพื่อความสบายตา

### Primary
- **Advice Red** (#ef4444): สีหลักของแบรนด์ ใช้เน้นปุ่มส่ง Lead (Primary CTA), ป้ายบอกสถานะเร่งด่วน (Hot Lead) และจุดดึงดูดสายตาหลัก
- **Advice Red Deep** (#dc2626): สีหลักเมื่อปุ่มถูก Hover/Active

### Neutral
- **Warm Off-white** (#f7f4ef): สีพื้นหลังหลักของหน้าเว็บแอป (Background) มอบความรู้สึกเป็นธรรมชาติและเป็นมิตร แตกต่างจากสีขาวนวลแบบ AI ทั่วไป
- **Stone Ink** (#18181b): สีตัวหนังสือหลัก มอบคอนทราสต์ที่สูง (>= 4.5:1) อ่านง่ายชัดเจนบนทุกพื้นผิว
- **Warm Border Gray** (#e7dfd4): สีเส้นขอบสำหรับการ์ดและฟิลด์กรอกข้อมูล เพื่อให้มีเส้นแบ่งที่เป็นระเบียบไม่แข็งกระด้าง
- **Pure White Surface** (rgba(255, 255, 255, 0.88)): สีพื้นหลังของการ์ดหลัก เพื่อสร้างลำดับความสว่างขึ้นมาจากหน้าจอ

### Named Rules
**The 10% Action Rule.** สีแดงหลักจะถูกใช้ไม่เกิน 10% ของพื้นผิวหน้าจอ เพื่อคงความสำคัญและประสิทธิภาพของปุ่มคำกระตุ้นการตัดสินใจ (CTA) ไว้สูงสุด

## 3. Typography

**Display Font:** Arial, Helvetica, sans-serif
**Body Font:** Arial, Helvetica, sans-serif

ระบบเลือกใช้ฟอนต์ Sans-serif ทั่วไปที่มีในอุปกรณ์ระบบสัมผัสทุกเครื่อง เพื่อให้มั่นใจเรื่องความเร็วในการโหลดหน้าเว็บ (Performance) และการจัดรูปแบบตัวหนังสือที่ไม่เกิดข้อผิดพลาด

### Hierarchy
- **Display** (weight: 900, size: clamp(2.5rem, 6vw, 4rem), line-height: 1.1): ใช้สำหรับพาดหัวหลักหน้าแรก (Home Hero Title)
- **Headline** (weight: 900, size: 1.5rem / 24px, line-height: 1.3): ใช้สำหรับพาดหัวส่วนคำถามหลักหรือผลลัพธ์แนะนำ
- **Title** (weight: 700, size: 1.125rem / 18px, line-height: 1.4): ใช้สำหรับหัวข้อการ์ดสินค้าหรือชื่อกลุ่มอาการซ่อม
- **Body** (weight: 400, size: 1rem / 16px, line-height: 1.5): ใช้สำหรับข้อความบรรยายรายละเอียดสินค้าและหมายเหตุ จำกัดความยาวสูงสุด 65-75 ตัวอักษรต่อบรรทัดเพื่อไม่ให้อ่านยาก
- **Label** (weight: 700, size: 0.9rem / 14.4px, letter-spacing: normal): ใช้สำหรับชื่อฟิลด์อินพุต ป้ายสถานะสินค้า และปุ่มกด

### Named Rules
**The No-All-Caps Rule.** ห้ามเขียนประโยคยาวๆ ด้วยอักษรภาษาอังกฤษพิมพ์ใหญ่ทั้งหมด (All-caps) ให้พิมพ์แบบปกติตามไวยากรณ์สากลเพื่อให้ผู้สูงอายุและคนทั่วไปสามารถอ่านบนหน้าจอมือถือได้ง่ายที่สุด

## 4. Elevation

ตัวระบบเน้นความลอยตัวแบบมีมิติอ่อนโยน (Soft Layering) เพื่อให้การ์ดข้อมูลเด่นชัดขึ้นมาจากสีพื้นหลังครีม โดยไม่รบกวนสายตาหรือบังการแสดงผลข้อมูล

### Shadow Vocabulary
- **Ambient Card Glow** (`box-shadow: 0 14px 50px rgba(82, 58, 30, 0.08)`): ใช้กับกล่องการ์ดข้อมูลและฟลอว์ เพื่อยกมิติให้การ์ดลอยขึ้นมาจากพื้นหลังสีครีมอย่างเป็นธรรมชาติ

### Named Rules
**The Active Response Rule.** ในตอนเริ่มต้นองค์ประกอบจะแบนราบ (Flat) หรือมีเงาบางๆ และเงาจะฟุ้งและเด่นชัดขึ้นเฉพาะเมื่อองค์ประกอบนั้นถูกกดหรือได้รับความสนใจ (Focus/Hover) เพื่อแสดงถึงการโต้ตอบ

## 5. Components

### Buttons
- **Shape:** โค้งมนกลมสูงสุดแบบเม็ดยา (pill, radius: 999px)
- **Primary:** พื้นหลังสีแดง Advice Red (#ef4444) ตัวหนังสือสีขาว ความหนา 700 ขนาดการเว้นระยะ (padding: 12.8px 18.4px)
- **Hover / Focus:** สีพื้นหลังจะเข้มขึ้นเป็น Advice Red Deep (#dc2626) เมื่อนำเมาส์ไปชี้หรือกดเลือก
- **Soft Button:** พื้นหลังสีส้มอ่อน (#fff7ed) เส้นขอบสีส้มบาง (#fed7aa) ตัวหนังสือสีส้มเข้ม (#9a3412) สำหรับปุ่มเลือกดูสินค้าแนะนำ

### Cards / Containers
- **Corner Style:** มุมมนโค้งชัดเจน (radius: 24px)
- **Background:** สีขาวกึ่งโปร่งใส (rgba(255, 255, 255, 0.88))
- **Shadow Strategy:** ใช้เงา Ambient Card Glow เพื่อแสดงถึงวัตถุที่สามารถคลิก/อ่านต่อได้
- **Border:** ขอบอุ่นบาง 1px (#e7dfd4) เพื่อเพิ่มความคมชัด
- **Internal Padding:** ขนาดปานกลางถึงใหญ่ (padding: 24px)

### Inputs / Fields
- **Style:** ขอบมนเรียบ (radius: 16px) ขอบสีเทาอุ่น 1px (#e7dfd4) พื้นหลังสีขาว
- **Focus:** ขอบขยายความเข้มขึ้นเมื่อมีการคลิกพิมพ์ พร้อมการตอบสนองที่ชัดเจน
- **Error / Disabled:** กรณีมีข้อผิดพลาด เส้นขอบจะแสดงสีแดงแบรนด์ และพื้นหลังจะเปลี่ยนเป็นสีแดงอ่อน

### Navigation
- **Style:** ลิงก์ย้อนกลับแสดงขนาดปานกลาง (size: 14px) พร้อมไอคอนลูกศรชี้ซ้าย สีแดง Advice Red ด้านบนสุดของหน้า

## 6. Do's and Don'ts

### Do:
- **Do** ใช้สีพื้นหลังสีครีม (#f7f4ef) คู่กับการ์ดสีขาว (rgba(255, 255, 255, 0.88)) เสมอเพื่อรักษาโครงสร้างมิติของ "The Friendly IT Advisor"
- **Do** ใช้ปุ่มทรงมนกลม (radius: 999px) บนองค์ประกอบคำสั่งที่ชัดเจน เช่น ปุ่มส่ง Lead หรือปุ่มเริ่มแนะนำ
- **Do** แสดงป้ายบอกสถานะสต๊อกให้ชัดเจนเป็นภาษาไทย (เช่น "มีของ", "เหลือน้อย") บนการ์ดสินค้าแนะนำ

### Don't:
- **Don't** ใช้เส้นแถบสีหนาๆ (Side-stripe border เช่น `border-left-width > 1px`) ที่ขอบการ์ดหรือกล่องสถานะสินค้าเด็ดขาด
- **Don't** นำเข้าและใช้ระบบการไล่ระดับสีตัวอักษร (Gradient text) บนหน้าพาดหัว เพื่อหลีกเลี่ยงการดูเหมือน AI เทมเพลตทั่วไป
- **Don't** สร้างกล่องการ์ดซ้อนการ์ด (Nested cards) บนหน้าต่างผลการจับคู่สินค้า ให้แยกวางเป็นส่วนบล็อกอิสระ
