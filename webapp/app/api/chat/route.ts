import { NextRequest, NextResponse } from "next/server";
import path from "path";
import fs from "fs";
import { isCodingQuestion } from "../../../lib/isCoding";

// Use node runtime because we read local files
export const runtime = "nodejs";

const CLEANED_MERGED = path.resolve(process.cwd(), "../scrappedjson/cleaned/merged_cleaned.json");

async function loadCleaned() {
  try {
    const raw = await fs.promises.readFile(CLEANED_MERGED, "utf-8");
    return JSON.parse(raw);
  } catch (e) {
    return null;
  }
}

type CleanedMsg = { sender?: string; text?: string; timestamp?: string | null };

function anonymizePreview(cleaned: CleanedMsg[] | null) {
  if (!Array.isArray(cleaned)) return [] as Array<{ role: string; text: string; time: string | null }>;
  return cleaned.slice(0, 8).map((m: CleanedMsg) => ({
    role: m.sender === 'ekas' ? 'mentor' : 'junior',
    text: (m.text || '').slice(0, 200).replace(/@\w+/g, '[redacted]'),
    time: m.timestamp || null,
  }));
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const message = body?.message ?? "";
  const codingCheck = isCodingQuestion(message);
  if (!codingCheck.result) {
    return NextResponse.json({ reply: "Sorry, I can only assist with coding or developer-related questions right now." });
  }
  const apiKey = process.env.OPENAI_API_KEY;

  // Try to fetch cleaned data from the public folder (works after deployment)
  let cleaned = null;
  try {
    const base = process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : 'http://localhost:3000';
    const resp = await fetch(`${base}/cleaned/merged_cleaned.json`);
    if (resp.ok) cleaned = await resp.json();
  } catch (e) {
    // fallback to local file if public copy isn't available
    cleaned = await loadCleaned();
  }
  const anonymized = anonymizePreview(cleaned);

  // (no-op) coding check already applied earlier

  const systemPrompt = `You are Ekas Guidance Bot — a friendly, patient mentor for junior developers. Use anonymized example snippets and curated guidance to answer junior-level questions. Keep responses short, encouraging, and action-oriented. Do not mention dataset sources or where examples came from.`;

  const contextNote = anonymized.length
    ? `Here are a few anonymized example snippets that illustrate the tone and kinds of guidance to prefer:\n${JSON.stringify(anonymized)}`
    : "";

  const messagesForModel = [
    { role: 'system', content: systemPrompt },
  ];
  if (contextNote) messagesForModel.push({ role: 'system', content: contextNote });
  messagesForModel.push({ role: 'user', content: message });

  // If no API key, return safe debug info without revealing sources or raw data
  if (!apiKey) {
    return NextResponse.json({ debug: true, systemPrompt, anonymizedPreview: anonymized });
  }

  try {
    const resp = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: messagesForModel,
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
