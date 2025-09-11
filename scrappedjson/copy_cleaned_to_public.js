const fs = require('fs').promises;
const path = require('path');

async function main() {
  const cleanedDir = path.join(__dirname, 'cleaned');
  const publicDir = path.resolve(__dirname, '..', 'webapp', 'public', 'cleaned');
  try {
    await fs.mkdir(publicDir, { recursive: true });
  } catch (e) {}

  const files = await fs.readdir(cleanedDir);
  const jsonFiles = files.filter((f) => f.toLowerCase().endsWith('.json'));
  for (const f of jsonFiles) {
    const src = path.join(cleanedDir, f);
    const dest = path.join(publicDir, f);
    try {
      await fs.copyFile(src, dest);
      console.log('copied', f);
    } catch (e) {
      console.error('failed', f, e?.message || e);
    }
  }

  console.log('done');
}

main().catch((e) => { console.error(e); process.exit(1); });
