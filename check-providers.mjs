/**
 * FilmKu Provider Checker
 * Run: node check-providers.mjs
 * 
 * Tests every active provider and reports which ones can fetch films.
 */

import { readFileSync, existsSync } from 'fs';
import { createRequire } from 'module';
import { fileURLToPath, pathToFileURL } from 'url';
import path from 'path';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const require = createRequire(import.meta.url);

// ── minimal providerContext (same as the app) ──────────────────────────────
let axios, cheerio;
try {
  axios = (await import('axios')).default;
  cheerio = await import('cheerio');
} catch {
  console.error('❌  Missing dependencies. Run: npm install');
  process.exit(1);
}

function makeCtx() {
  return {
    axios: axios.create({ timeout: 12000, headers: { 'User-Agent': 'Mozilla/5.0' } }),
    cheerio,
    commonHeaders: { 'User-Agent': 'Mozilla/5.0' },
    openWebView: async () => null,
  };
}

// ── load manifest ──────────────────────────────────────────────────────────
const manifest = JSON.parse(readFileSync(path.join(__dirname, 'manifest.json'), 'utf8'));
const active = manifest.filter(p => !p.disabled);

console.log(`\n🎬  FilmKu Provider Checker`);
console.log(`    Testing ${active.length} active providers...\n`);

const results = { ok: [], slow: [], fail: [] };

for (const provider of active) {
  const { value, display_name } = provider;
  const postsPath = path.join(__dirname, 'providers-dist', value, 'posts.js');

  if (!existsSync(postsPath)) {
    console.log(`⚠️   [${display_name}] posts.js not found — skip`);
    results.fail.push({ name: display_name, reason: 'missing posts.js' });
    continue;
  }

  process.stdout.write(`⏳  [${display_name}] testing...`);

  const start = Date.now();
  try {
    const mod = require(postsPath);
    const ctx = makeCtx();

    // load catalog to get a real filter
    const catPath = path.join(__dirname, 'providers-dist', value, 'catalog.js');
    let filter = '';
    if (existsSync(catPath)) {
      const cat = require(catPath);
      filter = cat.catalog?.[0]?.filter ?? '';
    }

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 12000);

    const posts = await mod.getPosts({
      filter,
      page: 1,
      providerValue: value,
      signal: controller.signal,
      providerContext: ctx,
    });

    clearTimeout(timer);
    const ms = Date.now() - start;
    const count = Array.isArray(posts) ? posts.length : 0;

    if (count > 0) {
      const tag = ms < 5000 ? '✅' : '🐢';
      console.log(`\r${tag}  [${display_name}] ${count} films in ${ms}ms`);
      results[ms < 8000 ? 'ok' : 'slow'].push({ name: display_name, count, ms });
    } else {
      console.log(`\r⚠️   [${display_name}] connected but 0 films (${ms}ms)`);
      results.fail.push({ name: display_name, reason: '0 films returned' });
    }
  } catch (err) {
    const ms = Date.now() - start;
    const reason = err?.message?.slice(0, 60) ?? 'unknown error';
    console.log(`\r❌  [${display_name}] FAIL — ${reason}`);
    results.fail.push({ name: display_name, reason });
  }
}

// ── summary ────────────────────────────────────────────────────────────────
console.log('\n' + '─'.repeat(60));
console.log(`\n📊  SUMMARY\n`);

if (results.ok.length) {
  console.log(`✅  WORKING (${results.ok.length})`);
  results.ok.forEach(r => console.log(`    • ${r.name} — ${r.count} films, ${r.ms}ms`));
}
if (results.slow.length) {
  console.log(`\n🐢  SLOW BUT WORKING (${results.slow.length})`);
  results.slow.forEach(r => console.log(`    • ${r.name} — ${r.count} films, ${r.ms}ms`));
}
if (results.fail.length) {
  console.log(`\n❌  FAILED (${results.fail.length})`);
  results.fail.forEach(r => console.log(`    • ${r.name} — ${r.reason}`));
}

// ── generate updated manifest ──────────────────────────────────────────────
const workingValues = new Set([
  ...results.ok.map(r => active.find(p => p.display_name === r.name)?.value),
  ...results.slow.map(r => active.find(p => p.display_name === r.name)?.value),
].filter(Boolean));

const updatedManifest = manifest.map(p => ({
  ...p,
  disabled: !workingValues.has(p.value),
}));

import { writeFileSync } from 'fs';
writeFileSync(
  path.join(__dirname, 'manifest.working.json'),
  JSON.stringify(updatedManifest, null, 2)
);

console.log(`\n💾  Saved working providers → manifest.working.json`);
console.log(`    To apply: copy it over manifest.json\n`);
