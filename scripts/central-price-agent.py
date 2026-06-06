from __future__ import annotations

import argparse
import os
import shutil
import subprocess
import sys
from datetime import datetime, timedelta
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
WEEKLY_ROOT = Path(r"D:/por/project app/weekly-content-planner")
WEEKLY_SCRAPER = WEEKLY_ROOT / "apps" / "scraping-worker" / "src" / "stock-scraper.ts"
WEEKLY_PRICE = WEEKLY_ROOT / "data" / "prices.xlsx"
WEEKLY_STOCK = WEEKLY_ROOT / "data" / "stock.xlsx"
LOCAL_PRICE = ROOT / "data" / "prices.xlsx"
LOCAL_STOCK = ROOT / "data" / "stock.xlsx"
PRICE_CSV = ROOT / "data" / "central_prices.csv"
LOG_DIR = ROOT / "data" / "sync-logs"


def load_env_file(path: Path) -> None:
    if not path.exists():
        return
    for raw in path.read_text(encoding="utf-8", errors="ignore").splitlines():
        line = raw.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        key, value = line.split("=", 1)
        key = key.strip()
        value = value.strip().strip('"').strip("'")
        os.environ.setdefault(key, value)


def age_days(path: Path) -> float | None:
    if not path.exists():
        return None
    age = datetime.now() - datetime.fromtimestamp(path.stat().st_mtime)
    return age.total_seconds() / 86400


def run(cmd: list[str], cwd: Path, timeout: int, env: dict[str, str] | None = None) -> subprocess.CompletedProcess[str]:
    executable = shutil.which(cmd[0], path=(env or os.environ).get("PATH"))
    if executable:
        cmd = [executable, *cmd[1:]]
    print("RUN", " ".join(cmd))
    return subprocess.run(cmd, cwd=str(cwd), text=True, capture_output=True, timeout=timeout, env=env)


def print_result(label: str, result: subprocess.CompletedProcess[str]) -> None:
    stdout = (result.stdout or "").strip()
    stderr = (result.stderr or "").strip()
    print(f"{label}_exit={result.returncode}")
    if stdout:
        print(f"{label}_stdout_tail=" + stdout[-2000:])
    if stderr:
        print(f"{label}_stderr_tail=" + stderr[-2000:])


def ensure_price_and_stock(args: argparse.Namespace) -> bool:
    LOG_DIR.mkdir(parents=True, exist_ok=True)
    current_age = age_days(WEEKLY_PRICE)
    price_is_fresh = current_age is not None and current_age < args.max_price_age_days
    should_scrape = args.force_price_refresh or not price_is_fresh

    print(f"weekly_price_exists={WEEKLY_PRICE.exists()}")
    print(f"weekly_price_age_days={current_age:.2f}" if current_age is not None else "weekly_price_age_days=missing")
    print(f"max_price_age_days={args.max_price_age_days}")
    print(f"should_scrape_price={should_scrape}")

    if not WEEKLY_SCRAPER.exists():
        raise FileNotFoundError(f"Missing weekly scraper: {WEEKLY_SCRAPER}")

    mode = "all" if should_scrape else "stock"
    # Stock is refreshed every run. Central price is refreshed only when cache is older than max_price_age_days.
    result = run(
        ["npx", "tsx", "apps/scraping-worker/src/stock-scraper.ts", f"--mode={mode}"],
        cwd=WEEKLY_ROOT,
        timeout=args.scrape_timeout_minutes * 60,
    )
    log_path = LOG_DIR / f"branch-{mode}-scrape-{datetime.now():%Y%m%d-%H%M%S}.log"
    log_path.write_text((result.stdout or "") + "\n--- STDERR ---\n" + (result.stderr or ""), encoding="utf-8")
    print(f"scrape_mode={mode}")
    print(f"scrape_log={log_path}")
    print_result("scrape", result)
    if result.returncode != 0:
        return False

    if not WEEKLY_PRICE.exists():
        raise FileNotFoundError(f"Price Excel not found after scrape/cache check: {WEEKLY_PRICE}")
    if not WEEKLY_STOCK.exists():
        raise FileNotFoundError(f"Stock Excel not found: {WEEKLY_STOCK}")

    LOCAL_PRICE.parent.mkdir(parents=True, exist_ok=True)
    shutil.copy2(WEEKLY_PRICE, LOCAL_PRICE)
    shutil.copy2(WEEKLY_STOCK, LOCAL_STOCK)
    print(f"copied_price={LOCAL_PRICE} size={LOCAL_PRICE.stat().st_size}")
    print(f"copied_stock={LOCAL_STOCK} size={LOCAL_STOCK.stat().st_size}")
    return True


def export_central_price_csv() -> None:
    # Reuse openpyxl only here to avoid adding another JS dependency path.
    from openpyxl import load_workbook
    import csv

    wb = load_workbook(LOCAL_PRICE, read_only=True, data_only=True)
    ws = wb[wb.sheetnames[0]]
    rows = list(ws.iter_rows(values_only=True))
    header_idx = 0
    for i, row in enumerate(rows[:20]):
        values = [str(v).strip().lower() if v is not None else "" for v in row]
        if "code" in values:
            header_idx = i
            break
    headers = [str(v).strip() if v is not None else "" for v in rows[header_idx]]
    keep = ["Code", "Product", "Sell price", "Itemtype"]
    indexes = {name: headers.index(name) for name in keep if name in headers}
    with PRICE_CSV.open("w", newline="", encoding="utf-8-sig") as f:
        writer = csv.DictWriter(f, fieldnames=keep)
        writer.writeheader()
        count = 0
        for row in rows[header_idx + 1:]:
            code = row[indexes["Code"]] if "Code" in indexes and indexes["Code"] < len(row) else ""
            if not str(code or "").strip():
                continue
            writer.writerow({name: row[idx] if idx < len(row) else "" for name, idx in indexes.items()})
            count += 1
    print(f"central_price_csv={PRICE_CSV} rows={count}")


def build_feed() -> bool:
    result = run([sys.executable, "scripts/build-product-feed-from-excel.py", str(LOCAL_PRICE), str(LOCAL_STOCK)], ROOT, timeout=600)
    print_result("build_feed", result)
    return result.returncode == 0


def neon_env() -> dict[str, str] | None:
    env = os.environ.copy()
    neon_url = env.get("NEON_DATABASE_URL") or env.get("DATABASE_URL")
    if not neon_url or not neon_url.startswith("postgres"):
        return None
    env["DATABASE_URL"] = neon_url
    return env


def push_to_neon(args: argparse.Namespace) -> bool:
    if args.skip_neon:
        print("skip_neon=true")
        return True
    env = neon_env()
    if env is None:
        print("neon_status=missing_postgres_database_url")
        print("Set NEON_DATABASE_URL in local .env, or DATABASE_URL to a Neon postgresql connection string.")
        return False
    gen = run(["npm", "run", "prisma:generate:pg"], ROOT, timeout=300, env=env)
    print_result("prisma_generate_pg", gen)
    if gen.returncode != 0:
        engine = ROOT / "node_modules" / ".prisma" / "client" / "query_engine-windows.dll.node"
        combined = f"{gen.stdout}\n{gen.stderr}"
        if "EPERM" in combined and engine.exists():
            print("prisma_generate_pg_warning=eperm_file_lock_using_existing_client")
        else:
            return False
    push = run(["npm", "run", "db:push:pg"], ROOT, timeout=600, env=env)
    print_result("db_push_pg", push)
    if push.returncode != 0:
        return False
    imp = run(["npm", "run", "import:products"], ROOT, timeout=600, env=env)
    print_result("import_products_neon", imp)
    return imp.returncode == 0


def main() -> int:
    parser = argparse.ArgumentParser(description="Advice central price sync agent: scrape every category every 3 days, cache Excel, build feed, and push to Neon.")
    parser.add_argument("--max-price-age-days", type=float, default=3.0)
    parser.add_argument("--scrape-timeout-minutes", type=int, default=240)
    parser.add_argument("--force-price-refresh", action="store_true")
    parser.add_argument("--skip-neon", action="store_true", help="Build local outputs only; do not push schema/import to Neon.")
    parser.add_argument("--dry-run", action="store_true", help="Validate cache decision and env without scraping/build/import.")
    args = parser.parse_args()

    load_env_file(ROOT / ".env")
    load_env_file(WEEKLY_ROOT / ".env")
    print(f"agent_started_at={datetime.now().isoformat(timespec='seconds')}")

    if args.dry_run:
        current_age = age_days(WEEKLY_PRICE)
        print(f"dry_run=true")
        print(f"weekly_price_exists={WEEKLY_PRICE.exists()}")
        print(f"weekly_price_age_days={current_age:.2f}" if current_age is not None else "weekly_price_age_days=missing")
        print(f"would_scrape_price={args.force_price_refresh or current_age is None or current_age >= args.max_price_age_days}")
        print(f"neon_env_present={neon_env() is not None}")
        return 0

    ok = ensure_price_and_stock(args)
    if not ok:
        return 1
    export_central_price_csv()
    if not build_feed():
        return 1
    if not push_to_neon(args):
        return 1
    print(f"agent_finished_at={datetime.now().isoformat(timespec='seconds')}")
    print("central_price_agent_status=success")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
