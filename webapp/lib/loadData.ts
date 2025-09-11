import fs from "fs";
import path from "path";

export async function loadDataDir(dir?: string) {
  const DATA_DIR = dir ?? path.resolve(process.cwd(), "../scrappedjson/data");
  try {
    const files = await fs.promises.readdir(DATA_DIR);
    const json = [] as any[];
    for (const f of files) {
      if (!f.endsWith(".json")) continue;
      try {
        const content = await fs.promises.readFile(path.join(DATA_DIR, f), "utf-8");
        json.push({ file: f, parsed: JSON.parse(content) });
      } catch (e) {
        // skip
      }
    }
    return json;
  } catch (e) {
    return [];
  }
}

export default loadDataDir;
