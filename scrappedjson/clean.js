const fs = require('fs').promises;
const path = require('path');

const DATA_DIR = path.join(__dirname, 'data');
const OUT_DIR = path.join(__dirname, 'cleaned');

function normalizeSender(s) {
  if (!s) return 'unknown';
  s = String(s).toLowerCase().trim();
  if (s === 'me' || s === 'ekas' || s === 'i' || s === 'you') return 'ekas';
  if (s === 'other' || s === 'them' || s === 'user') return 'other';
  return s;
}

function cleanText(t) {
  if (t === null || t === undefined) return '';
  let s = String(t);
  // Normalize newlines and whitespace
  s = s.replace(/\r\n|\r/g, '\n');
  s = s.replace(/[ \t]+/g, ' ');
  s = s.replace(/\n{2,}/g, '\n');
  s = s.trim();
  return s;
}

function parseTimestamp(ts) {
  if (!ts) return null;
  // If already ISO-like
  try {
    const d = new Date(ts);
    if (!isNaN(d.getTime())) return d.toISOString();
  } catch (e) {}

  // Try dd/mm/yyyy, hh:mm (common exported format)
  const m = String(ts).match(/(\d{1,2})\/(\d{1,2})\/(\d{4}),?\s*(\d{1,2}):(\d{2})/);
  if (m) {
    const day = parseInt(m[1], 10);
    const month = parseInt(m[2], 10) - 1;
    const year = parseInt(m[3], 10);
    const hour = parseInt(m[4], 10);
    const minute = parseInt(m[5], 10);
    const d = new Date(year, month, day, hour, minute);
    if (!isNaN(d.getTime())) return d.toISOString();
  }

  // fallback: return original string
  return String(ts);
}

function isNoise(text) {
  if (!text) return true;
  const t = text.toLowerCase();
  const noiseStarts = [
    'reacted to',
    'you replied to',
    'this story is hidden',
    'message unavailable',
    'this content may have been deleted',
    'reacted',
  ];
  for (const n of noiseStarts) if (t.includes(n)) return true;
  return false;
}

async function ensureOutDir() {
  try {
    await fs.mkdir(OUT_DIR, { recursive: true });
  } catch (e) {}
}

async function cleanFile(filePath) {
  const name = path.basename(filePath);
  const raw = await fs.readFile(filePath, 'utf-8');
  let parsed;
  try {
    parsed = JSON.parse(raw);
  } catch (e) {
    console.warn('Skipping', name, '— invalid JSON');
    return null;
  }

  if (!Array.isArray(parsed)) {
    console.warn('Skipping', name, '— not an array');
    return null;
  }

  const seen = new Set();
  const cleaned = [];
  for (const item of parsed) {
    const sender = normalizeSender(item.sender ?? item.from ?? item.who);
    const rawText = item.text ?? item.message ?? '';
    const text = cleanText(rawText);
    if (isNoise(text)) continue;
    const timestamp = parseTimestamp(item.timestamp ?? item.time ?? item.date);

    const key = `${sender}||${text}||${timestamp}`;
    if (seen.has(key)) continue;
    seen.add(key);

    cleaned.push({ sender, text, timestamp });
  }

  // write out
  const outPath = path.join(OUT_DIR, name.replace(/\.json$/i, '') + '.clean.json');
  await fs.writeFile(outPath, JSON.stringify(cleaned, null, 2), 'utf-8');
  return { file: name, count: cleaned.length, out: outPath };
}

async function main() {
  await ensureOutDir();
  const files = await fs.readdir(DATA_DIR);
  const jsonFiles = files.filter((f) => f.toLowerCase().endsWith('.json'));
  const results = [];
  const merged = [];
  for (const f of jsonFiles) {
    const full = path.join(DATA_DIR, f);
    const r = await cleanFile(full);
    if (r) {
      results.push(r);
      const content = JSON.parse(await fs.readFile(r.out, 'utf-8'));
      for (const c of content) merged.push({ file: f, ...c });
    }
  }

  const mergedPath = path.join(OUT_DIR, 'merged_cleaned.json');
  await fs.writeFile(mergedPath, JSON.stringify(merged, null, 2), 'utf-8');

  console.log('Cleaned files:');
  for (const r of results) console.log(` - ${r.file} -> ${r.out} (${r.count} messages)`);
  console.log(`Merged -> ${mergedPath} (${merged.length} messages)`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
