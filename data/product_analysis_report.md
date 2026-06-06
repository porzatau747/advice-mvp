# Product Feed Analysis — Advice MVP

- ราคากลาง rows: 29,234
- Stock/SN rows: 707
- Unique stock products: 494
- Orderable price-list-only products: 15,329
- Products exported to app: 15,824 รวม service item
- มีราคากลาง match ด้วย Code: 467/494
- มูลค่าทุนตาม stock คร่าวๆ: 449,671 บาท
- มูลค่าขายตามราคากลางคร่าวๆ: 528,363 บาท
- Aging >= 90 วัน: 243 รายการ
- Aging >= 180 วัน: 164 รายการ

## หมวดสินค้า
- accessory: 4875
- component: 3971
- gaming gear: 2244
- printer: 2204
- notebook: 875
- monitor: 718
- network: 631
- pc: 305
- service: 1

## Top 20 สินค้าน่าดันขาย

1. A0064427 — TANK FOR CANON (4C) + น้ำหมึก (Color Fly) | ราคา 230 | ทุน 162 | Aging 341 วัน | Qty 1 | priority 9
2. A0168842 — Cable Charger USB to Lightning REMAX (1M,RC-C121)White | ราคา 75 | ทุน 47 | Aging 341 วัน | Qty 1 | priority 9
3. A0038773 — Cable Extension USB M/F (3M) TOP TECH | ราคา 50 | ทุน 28 | Aging 341 วัน | Qty 1 | priority 9
4. A0090743 — Patch Cord CAT6 UTP Cable 15m. LINK (US-5115LZ) (คละสี) | ราคา 500 | ทุน 307 | Aging 277 วัน | Qty 1 | priority 9
5. A0165398 — OPT-WL ONIKUMA OKAMI BLACK | ราคา 450 | ทุน 335 | Aging 236 วัน | Qty 1 | priority 9
6. A0157664 — Cable HDMI TO DVI 24+1 (2M) VENTION ABFBH | ราคา 260 | ทุน 173 | Aging 222 วัน | Qty 1 | priority 9
7. A0164946 — mATX CASE (NP) COOLER MASTER ELITE 301 LITE BLACK (E301L-KGNN-S00) | ราคา 1,190 | ทุน 1,071 | Aging 341 วัน | Qty 1 | priority 8
8. A0157914 — ATX (NP) ITSONAS COSMIC ARGB (BLACK) | ราคา 1,210 | ทุน 1,101 | Aging 341 วัน | Qty 1 | priority 8
9. A0104472 — Adapter LCD/LED 12V (6.4*4.4mm) 4A PowerMax | ราคา 490 | ทุน 429 | Aging 341 วัน | Qty 1 | priority 8
10. A0118284 — Adapter N/B Lenovo 20V (8.0*7.4MM) 4.5A PowerMax | ราคา 490 | ทุน 429 | Aging 341 วัน | Qty 1 | priority 8
11. A0161605 — PSU (SATA) 330W SEGOTEP QPOWER 330W | ราคา 399 | ทุน 338 | Aging 341 วัน | Qty 1 | priority 8
12. A0136001 — Cable USB 3.0 TO Serial SATA ONTEN US301 | ราคา 260 | ทุน 209 | Aging 341 วัน | Qty 1 | priority 8
13. A0130630 — WI-FI SMART PLUG TP-LINK (TAPO P100) | ราคา 289 | ทุน 241 | Aging 341 วัน | Qty 1 | priority 8
14. A0017218 — Converter SATA TO IDE | ราคา 70 | ทุน 81 | Aging 341 วัน | Qty 1 | priority 8
15. A0001554 — Card PCI TO USB 2.0 | ราคา 20 | ทุน 106 | Aging 341 วัน | Qty 1 | priority 8
16. A0111942 — กระดาษต่อเนื่องไม่มีเส้น 9''x11 2ชั้น 1,000ชุด/กล่อง T.K.S. | ราคา 399 | ทุน 535 | Aging 341 วัน | Qty 1 | priority 8
17. A0049369 — Card PCI TO Serial 2 Port (CA008) 'DTECH' | ราคา 150 | ทุน 308 | Aging 341 วัน | Qty 1 | priority 8
18. A0168565 — ATX CASE (NP) AEROCOOL VOLCAN-G-BK-V1 (BLACK) | ราคา 890 | ทุน 1,060 | Aging 341 วัน | Qty 1 | priority 8
19. A0107693 — Converter AV TO VGA MAGICTECH MT-010 | ราคา 69 | ทุน 303 | Aging 341 วัน | Qty 1 | priority 8
20. A0163284 — LIQUID COOLING ID-COOLING DX 360 MAX (BLACK) | ราคา 3,190 | ทุน 2,780 | Aging 339 วัน | Qty 1 | priority 8

## หมายเหตุการแปลงข้อมูล
- ใช้ Code เป็น SKU และ join ราคากลางกับ stock/aging ด้วย Code
- price ใช้ Sell price จากไฟล์ราคากลาง ถ้าไม่มีจะประเมินจากต้นทุน +18%
- stockQty รวม Qty จากไฟล์แยกคลัง/SN
- clearancePriority คิดจาก Aging, Clearance itemtype, Qty และ margin แบบคร่าวๆ
- ข้อมูลต้นทุน/Aging ถูกใส่ใน specs/promotionNote เพื่อให้ admin เห็นบริบทตอนปิดการขาย
