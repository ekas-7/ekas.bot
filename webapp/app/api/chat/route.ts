import { NextRequest, NextResponse } from "next/server";
import path from "path";
import fs from "fs";

const DATA_DIR = path.resolve(process.cwd(), "../scrappedjson/data");

async function loadAllJson() {
  try {
    const files = await fs.promises.readdir(DATA_DIR);
    const jsonFiles = files.filter((f) => f.endsWith(".json"));
    const data: any[] = [];
    for (const f of jsonFiles) {
      try {
        const content = await fs.promises.readFile(path.join(DATA_DIR, f), "utf-8");
        data.push({ file: f, parsed: JSON.parse(content) });
      } catch (e) {
        // ignore parse errors
      }
    }
    return data;
  } catch (e) {
    return [];
  }
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const message = body?.message ?? "";
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) return NextResponse.json({ error: "OPENAI_API_KEY not set" }, { status: 500 });

  const dataset = await loadAllJson();
  const systemPrompt = `You are Ekas Guidance Bot. Use the provided dataset (JSON files) to answer user questions where helpful. Keep answers concise, friendly, and first-person as Ekas.`;

  const prompt = `${systemPrompt}\n\nDataset summary (first 5 files): ${JSON.stringify(dataset.slice(0, 5))}\n\nUser: ${message}`;

  try {
    const resp = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: prompt },
        ],
        max_tokens: 600,
        temperature: 0.7,
      }),
    });

    const j = await resp.json();
    const reply = j?.choices?.[0]?.message?.content ?? j?.error?.message ?? null;
    return NextResponse.json({ reply });
  } catch (e: any) {
    return NextResponse.json({ error: e?.message ?? String(e) }, { status: 500 });
  }
}

export const runtime = "edge";
