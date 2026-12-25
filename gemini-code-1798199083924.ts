import { NextResponse } from "next/server";
import { summarizeResponse } from "@/lib/gemini";
import { appendFormRow } from "@/lib/sheets";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const name = String(body?.name ?? "").trim();
    const email = String(body?.email ?? "").trim();
    const choice = String(body?.choice ?? "").trim();
    const message = String(body?.message ?? "").trim();

    if (!name || !email || !choice || !message) {
      return NextResponse.json(
        { error: "All fields are required." },
        { status: 400 }
      );
    }

    const aiSummary = await summarizeResponse({ name, choice, message });
    const date = new Date().toISOString();

    await appendFormRow({
      date,
      name,
      email,
      choice,
      message,
      aiSummary,
    });

    return NextResponse.json({ ok: true, aiSummary });
  } catch (err) {
    console.error("Submit error:", err);
    return NextResponse.json(
      { error: "Failed to save response." },
      { status: 500 }
    );
  }
}