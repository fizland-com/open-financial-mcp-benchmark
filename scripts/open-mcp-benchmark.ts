#!/usr/bin/env node
/**
 * Open Financial MCP Benchmark Harness (50 Verified SEC EDGAR & STOCK Act Questions — Master Plan 6.24.4).
 *
 * Usage:
 *   node --experimental-strip-types scripts/open-mcp-benchmark.ts --validate
 *   node --experimental-strip-types scripts/open-mcp-benchmark.ts --run-fizland --origin https://fizland.com
 */

import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

export interface McpBenchmarkQuestion {
  id: string;
  category:
    | "form4_forensics"
    | "sec_13f_institutional"
    | "congress_stock_act"
    | "cross_signal_event_study"
    | "events_form144_oge_macro";
  prompt: string;
  expectedFactCheck: string;
  primaryGovSourceUrl: string;
  antiHallucinationTrap: string;
  targetPlatforms: readonly string[];
  fizlandMcpTool: string;
}

export interface McpBenchmarkDataset {
  version: string;
  license: string;
  totalQuestions: number;
  questions: McpBenchmarkQuestion[];
}

const VALID_GOV_URL_RE = /^https:\/\/(www\.sec\.gov|disclosures-clerk\.house\.gov|efdsearch\.senate\.gov|extapps2\.oge\.gov|www\.federalreserve\.gov)\//i;

export function loadBenchmarkDataset(filePath?: string): McpBenchmarkDataset {
  const defaultPath = resolve(fileURLToPath(new URL("../docs/open-financial-mcp-benchmark-50.json", import.meta.url)));
  return JSON.parse(readFileSync(filePath || defaultPath, "utf8")) as McpBenchmarkDataset;
}

export function validateBenchmarkDataset(ds: McpBenchmarkDataset): { ok: boolean; errors: string[]; byCategory: Record<string, number> } {
  const errors: string[] = [];
  const byCategory: Record<string, number> = {};
  const seenIds = new Set<string>();

  if (ds.questions.length !== 50) {
    errors.push(`Expected 50 questions, got ${ds.questions.length}`);
  }
  for (const q of ds.questions) {
    if (seenIds.has(q.id)) errors.push(`Duplicate id: ${q.id}`);
    seenIds.add(q.id);
    byCategory[q.category] = (byCategory[q.category] ?? 0) + 1;
    if (!VALID_GOV_URL_RE.test(q.primaryGovSourceUrl)) {
      errors.push(`Invalid primaryGovSourceUrl on ${q.id}: ${q.primaryGovSourceUrl}`);
    }
    if (!q.prompt || !q.expectedFactCheck || !q.antiHallucinationTrap) {
      errors.push(`Incomplete fields on ${q.id}`);
    }
  }
  for (const [cat, count] of Object.entries(byCategory)) {
    if (count !== 10) errors.push(`Category ${cat} has ${count} questions (expected 10)`);
  }
  return { ok: errors.length === 0, errors, byCategory };
}

async function main() {
  const args = process.argv.slice(2);
  const ds = loadBenchmarkDataset();
  const validation = validateBenchmarkDataset(ds);

  if (args.includes("--validate") || !args.includes("--run-fizland")) {
    console.log(JSON.stringify({ version: ds.version, license: ds.license, ...validation }, null, 2));
    if (!validation.ok) process.exitCode = 1;
    return;
  }

  const originIdx = args.indexOf("--origin");
  const origin = (originIdx >= 0 && args[originIdx + 1] ? args[originIdx + 1] : "https://fizland.com").replace(/\/+$/, "");
  const res = await fetch(`${origin}/api/mcp`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json, text/event-stream" },
    body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "tools/list", params: {} }),
    signal: AbortSignal.timeout(15_000),
  });
  const json = (await res.json()) as { result?: { tools?: { name: string }[] } };
  const liveTools = new Set((json.result?.tools ?? []).map(t => t.name));
  const covered = ds.questions.filter(q => liveTools.has(q.fizlandMcpTool)).length;
  console.log(JSON.stringify({ origin, liveToolsCount: liveTools.size, benchmarkQuestions: ds.questions.length, toolCoveredQuestions: covered }, null, 2));
}

if (process.argv[1] && import.meta.url === `file://${process.argv[1]}`) {
  main().catch(err => {
    console.error(err);
    process.exit(1);
  });
}
