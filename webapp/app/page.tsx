"use client";

import { useState, useRef } from "react";

type Message = {
  role: "user" | "assistant" | "system";
  content: string;
};

export default function Home() {
  const [messages, setMessages] = useState<Message[]>([
    { role: "system", content: "You are Ekas Guidance Bot — respond like Ekas: friendly, concise, and helpful." },
    { role: "assistant", content: "Hi, I'm Ekas Guidance Bot. Ask me anything about the data or Instagram bot setup." },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement | null>(null);

  async function sendMessage(e?: React.FormEvent) {
    e?.preventDefault();
    const text = input.trim();
    if (!text) return;
    const userMsg: Message = { role: "user", content: text };
    setMessages((m) => [...m, userMsg]);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text }),
      });
      const data = await res.json();
      const reply: Message = { role: "assistant", content: data?.reply ?? "(no response)" };
      setMessages((m) => [...m, reply]);
    } catch (err) {
      setMessages((m) => [...m, { role: "assistant", content: "Error: could not reach API." }]);
    } finally {
      setLoading(false);
      inputRef.current?.focus();
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100 p-6 sm:p-12">
      <main className="mx-auto max-w-2xl bg-white dark:bg-gray-800 shadow-md rounded-lg p-6">
        <h1 className="text-2xl font-semibold mb-4">Ekas Guidance Bot</h1>
        <div className="space-y-3 mb-4">
          {messages.map((m, i) => (
            <div key={i} className={`p-3 rounded ${m.role === "user" ? "bg-blue-50 text-blue-900 self-end" : m.role === "assistant" ? "bg-gray-100 dark:bg-gray-700" : "text-sm text-gray-500 italic"}`}>
              <div className="whitespace-pre-wrap">{m.content}</div>
            </div>
          ))}
        </div>

        <form onSubmit={sendMessage} className="flex gap-2">
          <input
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Type a message as Ekas..."
            className="flex-1 px-3 py-2 rounded border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900"
          />
          <button disabled={loading} className="px-4 py-2 bg-blue-600 text-white rounded disabled:opacity-60">
            {loading ? "..." : "Send"}
          </button>
        </form>

        <div className="text-xs text-gray-500 mt-3">Using local scraped JSON as context. Configure OPENAI_API_KEY in the project environment.</div>
      </main>
    </div>
  );
}
