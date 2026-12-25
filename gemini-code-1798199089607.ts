import { NextResponse } from "next/server";
import { getFormRows } from "@/lib/sheets";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const password = String(body?.password ?? "");
    const expected = process.env.ADMIN_PASSWORD;

    if (!expected || password !== expected) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const responses = await getFormRows();
    return NextResponse.json({
      total: responses.length,
      responses,
    });
  } catch (err) {
    console.error("Admin fetch error:", err);
    return NextResponse.json(
      { error: "Failed to load responses." },
      { status: 500 }
    );
  }
}