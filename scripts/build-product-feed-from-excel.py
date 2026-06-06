from __future__ import annotations

import argparse
import csv
import re
import sys
from collections import Counter, defaultdict
from dataclasses import dataclass
from pathlib import Path
from statistics import mean
from typing import Any

from openpyxl import load_workbook

ROOT = Path(__file__).resolve().parents[1]
DEFAULT_PRICE_FILE = ROOT / "data" / "prices.xlsx"
DEFAULT_STOCK_FILE = ROOT / "data" / "stock.xlsx"
FALLBACK_PRICE_FILE = Path(r"C:/Users/Advice_01/AppData/Local/hermes/cache/documents/doc_1846441694d9_ราคากลางร้าน.xlsx")
FALLBACK_STOCK_FILE = Path(r"C:/Users/Advice_01/AppData/Local/hermes/cache/documents/doc_673861877d4b_รายงานสินค้าแยกคลัง_By_SN_Filtered.xlsx")

PRODUCT_FIELDS = [
    "sku",
    "name",
    "category",
    "brand",
    "price",
    "compareAtPrice",
    "stockStatus",
    "stockQty",
    "orderEtaDays",
    "promotionNote",
    "clearancePriority",
    "useCaseTags",
    "targetCustomer",
    "specs",
    "imageUrl",
    "active",
]


def clean_text(value: Any) -> str:
    if value is None:
        return ""
    return re.sub(r"\s+", " ", str(value).strip())


def to_number(value: Any) -> float | None:
    if value in (None, ""):
        return None
    if isinstance(value, (int, float)):
        return float(value)
    text = re.sub(r"[^0-9.\-]", "", str(value))
    if not text:
        return None
    try:
        return float(text)
    except ValueError:
        return None


def resolve_input(path: Path, fallback: Path) -> Path:
    if path.exists():
        return path
    if fallback.exists():
        return fallback
    raise FileNotFoundError(f"Missing Excel input: {path} (fallback also missing: {fallback})")


def rows_from_xlsx(path: Path) -> list[dict[str, Any]]:
    wb = load_workbook(path, read_only=True, data_only=True)
    ws = wb[wb.sheetnames[0]]
    rows = list(ws.iter_rows(values_only=True))
    if not rows:
        return []
    header_idx = 0
    for idx, raw in enumerate(rows[:20]):
        values = [clean_text(v).lower() for v in raw]
        if "code" in values:
            header_idx = idx
            break
    headers = [clean_text(h) for h in rows[header_idx]]
    out = []
    for raw in rows[header_idx + 1:]:
        row = {headers[i]: raw[i] if i < len(raw) else None for i in range(len(headers))}
        if clean_text(row.get("Code")):
            out.append(row)
    return out


def infer_category(itemtype: str, product: str) -> str:
    text = f"{itemtype} {product}".lower()
    if any(k in text for k in ["notebook", "nb-", " laptop"]):
        return "notebook"
    if any(k in text for k in ["printer", "ink", "toner", "scanner"]):
        return "printer"
    if any(k in text for k in ["monitor", "led", "lcd"]):
        return "monitor"
    if any(k in text for k in ["mouse", "keyboard", "headset", "speaker", "controller", "gaming", "chair", "desk", "webcam"]):
        return "gaming gear"
    if any(k in text for k in ["ssd", "hdd", "ram", "vga", "mainboard", "cpu", "case", "power supply", "psu", "cooler", "adapter", "battery"]):
        return "component"
    if any(k in text for k in ["pc", "computer", "desktop", "aio"]):
        return "pc"
    if any(k in text for k in ["router", "switch", "lan", "wifi", "network"]):
        return "network"
    return "accessory"


def infer_brand(product: str) -> str | None:
    candidates = [
        "ACER", "ASUS", "LENOVO", "HP", "DELL", "MSI", "EPSON", "CANON", "BROTHER", "AOC", "SAMSUNG", "LG",
        "NUBWO", "ONIKUMA", "FANTECH", "LOGITECH", "RAZER", "KINGSTON", "WD", "SEAGATE", "GIGABYTE", "TP-LINK",
        "APC", "EGA", "SIGNO", "RAIDMAX", "INTEL", "AMD", "ZOTAC", "GALAX", "VIEWSONIC", "HIKVISION",
    ]
    upper = product.upper()
    for brand in candidates:
        if brand in upper:
            return brand.title() if brand not in {"HP", "LG", "WD", "MSI", "AOC", "APC", "AMD"} else brand
    return None


def infer_tags(category: str, itemtype: str, product: str, aging: int) -> str:
    text = f"{itemtype} {product}".lower()
    tags = [category]
    if category == "notebook":
        tags += ["notebook", "เรียน", "ทำงาน", "office", "พกพา"]
    elif category == "printer":
        tags += ["printer", "ปริ้นเตอร์", "บ้าน", "ออฟฟิศ", "นักเรียน"]
    elif category == "monitor":
        tags += ["monitor", "จอ", "ทำงาน", "เรียน", "gaming"]
    elif category == "gaming gear":
        tags += ["gaming", "อุปกรณ์เสริม", "เกม", "keyboard", "mouse", "headset"]
    elif category == "component":
        tags += ["upgrade", "อัปเกรด", "ซ่อม", "คอมช้า", "ssd", "ram"]
    elif category == "pc":
        tags += ["pc", "office", "ร้านค้า", "โรงเรียน", "ทำงาน"]
    elif category == "network":
        tags += ["wifi", "network", "ร้านค้า", "ออฟฟิศ"]
    else:
        tags += ["accessory", "อุปกรณ์เสริม", "โปรคุ้ม"]
    if "clearance" in text or aging >= 90:
        tags += ["clearance", "aging", "โปรคุ้ม", "ลดราคา", "ดันขาย"]
    return " ".join(dict.fromkeys(tags))


def target_customer(category: str) -> str:
    return {
        "notebook": "ผู้ปกครอง นักเรียน พนักงานออฟฟิศ เจ้าของร้าน",
        "printer": "ผู้ปกครอง ออฟฟิศ โรงเรียน เจ้าของร้าน",
        "monitor": "พนักงานออฟฟิศ นักเรียน เกมเมอร์",
        "gaming gear": "นักเรียน เกมเมอร์ ผู้ปกครอง คนซื้อพร้อมเครื่อง",
        "component": "ลูกค้าซ่อมคอม ลูกค้าอัปเกรด พนักงานออฟฟิศ",
        "pc": "ออฟฟิศ โรงเรียน ร้านค้า เจ้าของกิจการ",
        "network": "ร้านค้า ออฟฟิศ บ้านที่ต้องการ WiFi",
    }.get(category, "ลูกค้าหน้าร้าน Advice สามร้อยยอด")


def priority_from(age: int, qty: int, margin_rate: float | None, itemtype: str) -> int:
    score = 0
    if age >= 180:
        score += 5
    elif age >= 120:
        score += 4
    elif age >= 90:
        score += 3
    elif age >= 60:
        score += 2
    elif age >= 30:
        score += 1
    if qty <= 1:
        score += 1
    if "clearance" in itemtype.lower():
        score += 2
    if margin_rate is not None and margin_rate >= 0.25:
        score += 1
    return max(0, min(score, 9))


def baht(n: float | int | None) -> str:
    if n is None:
        return "-"
    return f"{int(round(n)):,}"


def build(price_file: Path, stock_file: Path) -> tuple[list[dict[str, Any]], list[dict[str, Any]], str]:
    price_rows = rows_from_xlsx(price_file)
    stock_rows = rows_from_xlsx(stock_file)
    price_by_code = {}
    for row in price_rows:
        code = clean_text(row.get("Code"))
        price_by_code[code] = {
            "itemtype": clean_text(row.get("Itemtype")),
            "product": clean_text(row.get("Product")),
            "cost": to_number(row.get("Cost")),
            "sell_price": to_number(row.get("Sell price")),
        }

    grouped: dict[str, dict[str, Any]] = {}
    for row in stock_rows:
        code = clean_text(row.get("Code"))
        info = grouped.setdefault(
            code,
            {
                "code": code,
                "itemtype": clean_text(row.get("Itemtype")),
                "product": clean_text(row.get("Product")),
                "qty": 0,
                "agings": [],
                "stores": set(),
                "costs": [],
                "sns": [],
            },
        )
        qty = int(to_number(row.get("Qty")) or 0)
        info["qty"] += qty
        aging = to_number(row.get("Aging"))
        if aging is not None:
            info["agings"].append(int(aging))
        cost = to_number(row.get("Cost"))
        if cost is not None:
            info["costs"].append(cost)
        store = clean_text(row.get("Store"))
        if store:
            info["stores"].add(store)
        sn = clean_text(row.get("Sn"))
        if sn:
            info["sns"].append(sn)

    products: list[dict[str, Any]] = []
    enriched: list[dict[str, Any]] = []
    for code, stock in sorted(grouped.items()):
        central = price_by_code.get(code, {})
        itemtype = stock["itemtype"] or central.get("itemtype", "")
        product_name = stock["product"] or central.get("product", "")
        cost_values = stock["costs"] or ([central.get("cost")] if central.get("cost") else [])
        avg_cost = mean(cost_values) if cost_values else None
        central_cost = central.get("cost")
        sell_price = central.get("sell_price")
        if sell_price is None:
            base_cost = avg_cost or central_cost or 0
            sell_price = max(base_cost, round(base_cost * 1.18))
        max_aging = max(stock["agings"] or [0])
        avg_aging = mean(stock["agings"] or [0])
        qty = int(stock["qty"])
        margin = sell_price - (avg_cost or central_cost or 0)
        margin_rate = (margin / sell_price) if sell_price else None
        category = infer_category(itemtype, product_name)
        stock_status = "in_stock" if qty >= 2 else "low_stock"
        priority = priority_from(max_aging, qty, margin_rate, itemtype)
        margin_text = f"กำไรคร่าวๆ {baht(margin)} บาท" if margin > 0 else "เช็กต้นทุนก่อนเสนอโปร"
        promo = f"มีหน้าร้าน {qty} ชิ้น | Aging สูงสุด {max_aging} วัน | {margin_text}"
        if priority >= 6:
            promo = "ควรดันขาย/ทำโปร: " + promo
        elif max_aging >= 90:
            promo = "สินค้าเริ่มค้างสต๊อก: " + promo
        specs = f"Code {code}; Itemtype {itemtype}; Cost {baht(avg_cost or central_cost)}; Avg aging {avg_aging:.0f} วัน; Store {','.join(sorted(stock['stores'])) or '-'}"
        row = {
            "sku": code,
            "name": product_name,
            "category": category,
            "brand": infer_brand(product_name) or "",
            "price": int(round(sell_price or 0)),
            "compareAtPrice": "",
            "stockStatus": stock_status,
            "stockQty": qty,
            "orderEtaDays": "",
            "promotionNote": promo,
            "clearancePriority": priority,
            "useCaseTags": infer_tags(category, itemtype, product_name, max_aging),
            "targetCustomer": target_customer(category),
            "specs": specs,
            "imageUrl": "",
            "active": "true",
        }
        products.append(row)
        enriched.append({
            **row,
            "itemtype": itemtype,
            "cost": round(avg_cost or central_cost or 0, 2),
            "sell_price": int(round(sell_price or 0)),
            "margin": round(margin, 2),
            "margin_rate": round((margin_rate or 0) * 100, 1),
            "max_aging": max_aging,
            "avg_aging": round(avg_aging, 1),
            "stores": ",".join(sorted(stock["stores"])),
            "sn_count": len(stock["sns"]),
            "has_central_price": code in price_by_code,
        })

    orderable_count = 0
    for code, central in sorted(price_by_code.items()):
        if code in grouped:
            continue
        itemtype = central.get("itemtype", "")
        product_name = central.get("product", "")
        sell_price = central.get("sell_price") or round((central.get("cost") or 0) * 1.18)
        if not product_name or not sell_price:
            continue
        category = infer_category(itemtype, product_name)
        products.append({
            "sku": code,
            "name": product_name,
            "category": category,
            "brand": infer_brand(product_name) or "",
            "price": int(round(sell_price)),
            "compareAtPrice": "",
            "stockStatus": "order_1_2_days",
            "stockQty": 0,
            "orderEtaDays": 2,
            "promotionNote": "ไม่มีในสต๊อกหน้าร้านตอนนี้ ใช้เป็นตัวเลือกสั่งของ/เช็กราคา 1–2 วัน",
            "clearancePriority": 0,
            "useCaseTags": infer_tags(category, itemtype, product_name, 0) + " สั่งของ ราคากลาง",
            "targetCustomer": target_customer(category),
            "specs": f"Code {code}; Itemtype {itemtype}; ราคากลางจากไฟล์ cache ล่าสุด; Cost {baht(central.get('cost'))}",
            "imageUrl": "",
            "active": "true",
        })
        orderable_count += 1

    service_rows = [
        {
            "sku": "SVC-ADV-SLOW-PC",
            "name": "บริการเช็กคอมช้า / ลง Windows / อัปเกรด SSD",
            "category": "service",
            "brand": "Advice Service",
            "price": 490,
            "compareAtPrice": "",
            "stockStatus": "in_stock",
            "stockQty": 99,
            "orderEtaDays": "",
            "promotionNote": "เริ่มเช็กอาการก่อน แจ้งราคาก่อนซ่อม เหมาะใช้ปิด Lead จากลูกค้าเครื่องช้า",
            "clearancePriority": 0,
            "useCaseTags": "ซ่อม คอมช้า ลง windows ssd ram เปิดไม่ติด service",
            "targetCustomer": "คนเอาเครื่องมาซ่อม พนักงานออฟฟิศ นักเรียน",
            "specs": "Service item สำหรับ flow นัดซ่อม/อัปเกรด",
            "imageUrl": "",
            "active": "true",
        }
    ]
    products.extend(service_rows)

    by_cat = Counter(p["category"] for p in products)
    stock_value_cost = sum(e["cost"] * int(e["stockQty"]) for e in enriched)
    stock_value_sell = sum(e["sell_price"] * int(e["stockQty"]) for e in enriched)
    aging90 = [e for e in enriched if e["max_aging"] >= 90]
    aging180 = [e for e in enriched if e["max_aging"] >= 180]
    top_push = sorted(enriched, key=lambda e: (int(e["clearancePriority"]), e["max_aging"], e["margin"]), reverse=True)[:20]
    report_lines = [
        "# Product Feed Analysis — Advice MVP",
        "",
        f"- ราคากลาง rows: {len(price_rows):,}",
        f"- Stock/SN rows: {len(stock_rows):,}",
        f"- Unique stock products: {len(enriched):,}",
        f"- Orderable price-list-only products: {orderable_count:,}",
        f"- Products exported to app: {len(products):,} รวม service item",
        f"- มีราคากลาง match ด้วย Code: {sum(1 for e in enriched if e['has_central_price']):,}/{len(enriched):,}",
        f"- มูลค่าทุนตาม stock คร่าวๆ: {baht(stock_value_cost)} บาท",
        f"- มูลค่าขายตามราคากลางคร่าวๆ: {baht(stock_value_sell)} บาท",
        f"- Aging >= 90 วัน: {len(aging90):,} รายการ",
        f"- Aging >= 180 วัน: {len(aging180):,} รายการ",
        "",
        "## หมวดสินค้า",
    ]
    for cat, count in by_cat.most_common():
        report_lines.append(f"- {cat}: {count}")
    report_lines += ["", "## Top 20 สินค้าน่าดันขาย", ""]
    for idx, e in enumerate(top_push, 1):
        report_lines.append(
            f"{idx}. {e['sku']} — {e['name']} | ราคา {baht(e['price'])} | ทุน {baht(e['cost'])} | Aging {e['max_aging']} วัน | Qty {e['stockQty']} | priority {e['clearancePriority']}"
        )
    report_lines += [
        "",
        "## หมายเหตุการแปลงข้อมูล",
        "- ใช้ Code เป็น SKU และ join ราคากลางกับ stock/aging ด้วย Code",
        "- price ใช้ Sell price จากไฟล์ราคากลาง ถ้าไม่มีจะประเมินจากต้นทุน +18%",
        "- stockQty รวม Qty จากไฟล์แยกคลัง/SN",
        "- clearancePriority คิดจาก Aging, Clearance itemtype, Qty และ margin แบบคร่าวๆ",
        "- ข้อมูลต้นทุน/Aging ถูกใส่ใน specs/promotionNote เพื่อให้ admin เห็นบริบทตอนปิดการขาย",
    ]
    return products, enriched, "\n".join(report_lines) + "\n"


def write_outputs(products: list[dict[str, Any]], enriched: list[dict[str, Any]], report: str) -> None:
    data_dir = ROOT / "data"
    data_dir.mkdir(exist_ok=True)
    with (data_dir / "products.csv").open("w", newline="", encoding="utf-8-sig") as f:
        writer = csv.DictWriter(f, fieldnames=PRODUCT_FIELDS)
        writer.writeheader()
        writer.writerows([{k: p.get(k, "") for k in PRODUCT_FIELDS} for p in products])
    push_fields = ["sku", "name", "category", "price", "stockQty", "cost", "margin", "margin_rate", "max_aging", "clearancePriority", "promotionNote", "itemtype"]
    with (data_dir / "push_candidates.csv").open("w", newline="", encoding="utf-8-sig") as f:
        writer = csv.DictWriter(f, fieldnames=push_fields)
        writer.writeheader()
        for row in sorted(enriched, key=lambda e: (int(e["clearancePriority"]), e["max_aging"], e["margin"]), reverse=True):
            writer.writerow({k: row.get(k, "") for k in push_fields})
    (data_dir / "product_analysis_report.md").write_text(report, encoding="utf-8")


def main() -> int:
    parser = argparse.ArgumentParser(description="Build Advice MVP product feed from central price and stock Excel files.")
    parser.add_argument("price_file", nargs="?", default=str(DEFAULT_PRICE_FILE), help="Price Excel path (default: data/prices.xlsx)")
    parser.add_argument("stock_file", nargs="?", default=str(DEFAULT_STOCK_FILE), help="Stock Excel path (default: data/stock.xlsx)")
    args = parser.parse_args()
    price_file = resolve_input(Path(args.price_file), FALLBACK_PRICE_FILE)
    stock_file = resolve_input(Path(args.stock_file), FALLBACK_STOCK_FILE)
    products, enriched, report = build(price_file, stock_file)
    write_outputs(products, enriched, report)
    print(f"exported_products={len(products)}")
    print(f"unique_stock_products={len(enriched)}")
    print(f"report=data/product_analysis_report.md")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
