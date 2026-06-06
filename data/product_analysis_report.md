# Product Feed Analysis — Advice MVP

- ราคากลาง rows: 160
- Stock/SN rows: 116
- Unique stock products: 95
- Orderable price-list-only products: 83
- Products exported to app: 179 รวม service item
- มีราคากลาง match ด้วย Code: 77/95
- มูลค่าทุนตาม stock คร่าวๆ: 61,237 บาท
- มูลค่าขายตามราคากลางคร่าวๆ: 80,486 บาท
- Aging >= 90 วัน: 71 รายการ
- Aging >= 180 วัน: 30 รายการ

## หมวดสินค้า
- gaming gear: 90
- accessory: 28
- printer: 25
- component: 13
- monitor: 12
- network: 5
- notebook: 5
- service: 1

## Top 20 สินค้าน่าดันขาย

1. A0139543 — CONTROLLER NUBWO NX-J1 BLACK | ราคา 450 | ทุน 273 | Aging 274 วัน | Qty 1 | priority 9
2. A0165398 — OPT-WL ONIKUMA OKAMI BLACK | ราคา 490 | ทุน 335 | Aging 215 วัน | Qty 1 | priority 9
3. A0152538 — Car Camera 3.0 LUMIRA LCDV-045 | ราคา 1,100 | ทุน 879 | Aging 320 วัน | Qty 1 | priority 8
4. A0161605 — PSU (SATA) 330W SEGOTEP QPOWER 330W | ราคา 450 | ทุน 338 | Aging 320 วัน | Qty 1 | priority 8
5. A0107693 — Converter AV TO VGA MAGICTECH MT-010 | ราคา 358 | ทุน 303 | Aging 320 วัน | Qty 1 | priority 8
6. A0130630 — WI-FI SMART PLUG TP-LINK (TAPO P100) | ราคา 290 | ทุน 241 | Aging 320 วัน | Qty 1 | priority 8
7. A0167833 — KB-WL ONIKUMA AKI (BLUE SW/BT) | ราคา 1,490 | ทุน 1,185 | Aging 241 วัน | Qty 1 | priority 8
8. A0164598 — Monitor 23.8 ACER Vero RS242Y G0bpamix (IPS, VGA, HDMI, SPK) 120Hz | ราคา 2,990 | ทุน 2,615 | Aging 190 วัน | Qty 1 | priority 8
9. A0163415 — KB-WL EGA CIY CMK7 (BLUE SW/BT) | ราคา 1,790 | ทุน 1,318 | Aging 320 วัน | Qty 1 | priority 7
10. A0130632 — Switching Hub TP-LINK (LS1008) 8 Port (5'') | ราคา 390 | ทุน 252 | Aging 320 วัน | Qty 1 | priority 7
11. A0123454 — WEBCAM LOGITECH (C270) | ราคา 890 | ทุน 510 | Aging 317 วัน | Qty 1 | priority 7
12. A0147763 — OPT-WL FANTECH WGC2 PLUS BLACK | ราคา 750 | ทุน 490 | Aging 265 วัน | Qty 1 | priority 7
13. A0135114 — CONTROLLER OKER U-706 BLACK | ราคา 250 | ทุน 105 | Aging 253 วัน | Qty 1 | priority 7
14. A0173004 — KB-WL EGA CMK9 BLACK/GREEN (BLUE SW/BT) | ราคา 1,190 | ทุน 840 | Aging 241 วัน | Qty 1 | priority 7
15. A0173011 — OPT-WL EGA M16 WHITE (BT) | ราคา 390 | ทุน 235 | Aging 219 วัน | Qty 1 | priority 7
16. A0168622 — KB MOFII LOVE ME ILLUMINATE GREEN | ราคา 420 | ทุน 295 | Aging 215 วัน | Qty 1 | priority 7
17. A0174050 — OPT AOC MS170 BLACK | ราคา 250 | ทุน 155 | Aging 212 วัน | Qty 1 | priority 7
18. A0169722 — HEADSET FANTECH CAPTAIN HG30 WHITE (7.1) | ราคา 990 | ทุน 695 | Aging 191 วัน | Qty 1 | priority 7
19. A0142953 — HEADSET FANTECH HG20 RGB GAMING (7.1) | ราคา 690 | ทุน 495 | Aging 183 วัน | Qty 1 | priority 7
20. A0173339 — RTX5060/8GB PALIT DUAL (OC/D7) | ราคา 11,990 | ทุน 10,445 | Aging 177 วัน | Qty 1 | priority 7

## หมายเหตุการแปลงข้อมูล
- ใช้ Code เป็น SKU และ join ราคากลางกับ stock/aging ด้วย Code
- price ใช้ Sell price จากไฟล์ราคากลาง ถ้าไม่มีจะประเมินจากต้นทุน +18%
- stockQty รวม Qty จากไฟล์แยกคลัง/SN
- clearancePriority คิดจาก Aging, Clearance itemtype, Qty และ margin แบบคร่าวๆ
- ข้อมูลต้นทุน/Aging ถูกใส่ใน specs/promotionNote เพื่อให้ admin เห็นบริบทตอนปิดการขาย
