# Open Financial MCP Benchmark (50 Verified SEC EDGAR & STOCK Act Questions)

An open, reproducible 50-question evaluation suite for testing **Model Context Protocol (MCP)** servers and AI financial agents on real **SEC EDGAR** (`Form 4`, `13F-HR`, `Form 144`), **US Congress STOCK Act PTR**, and **OGE Form 278-T** disclosures.

- **License:** CC-BY-4.0 (`CITATION.cff` included)
- **Live Free MCP Endpoint:** `https://fizland.com/api/mcp` (`$0`, zero API key, 35 read-only tools)
- **Dataset:** [`benchmark-50.json`](./benchmark-50.json) — 5 categories × 10 deterministic questions:
  1. `form4_forensics` (10) — Code P open-market buys vs 10b5-1 / trust transfers / RSU grants
  2. `sec_13f_institutional` (10) — Active vs Passive 13F managers, HHI, fund overlap
  3. `congress_stock_act` (10) — Spouse (`SP`), `[OT]` non-stock assets, 45-day lag
  4. `cross_signal_event_study` (10) — Point-in-time `public_at + 1` event studies & Triple Buy signals
  5. `events_form144_oge_macro` (10) — Form 144 proposed sales (`intentOnly`), OGE 278-T, macro pulse

## Quick Validation

```bash
node --experimental-strip-types scripts/open-mcp-benchmark.ts --validate --file benchmark-50.json
```

## Official Fizland Links

- Terminal: https://fizland.com/
- AI & MCP Hub: https://fizland.com/docs/ai
- Official MCP Registry: `io.github.fizland-com/fizland-mcp`
- Open SEC Datasets: https://github.com/fizland-com/open-sec-datasets
