#!/usr/bin/env python3
"""holon bench: mount + focus time at ~1k / ~10k nodes (median of 3).
Run with the card-proto venv python (playwright):
  ~/workspace/card-proto/venv/bin/python tests/bench.py
"""
import json
import pathlib
import statistics
from playwright.sync_api import sync_playwright

HERE = pathlib.Path(__file__).resolve().parent
URL = (HERE / "bench.html").as_uri()
SIZES = [1000, 10000]

with sync_playwright() as p:
    b = p.chromium.launch()
    page = b.new_page()
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.goto(URL)
    page.wait_for_function("typeof window.runBench === 'function'")
    for n in SIZES:
        runs = [page.evaluate(f"window.runBench({n})") for _ in range(3)]
        med = {
            "nodes": runs[0]["nodes"],
            "arcs": runs[0]["arcs"],
            "root_arcs": runs[0]["root_arcs"],
            "mount_ms": statistics.median(r["mount_ms"] for r in runs),
            "focus_ms": statistics.median(r["focus_ms"] for r in runs),
        }
        print(json.dumps({"requested": n, **med}))
    print("page_errors:", errors)
    b.close()
