"use client";

import { useState, FormEvent } from "react";
import Link from "next/link";

interface ResponseItem {
  date: string;
  name: string;
  email: string;
  choice: string;
  message: string;
  aiSummary: string;
}

export default function AdminPage() {
  const [password, setPassword] = useState("");
  const [unlocked, setUnlocked] = useState(false);
  const [authError, setAuthError] = useState("");
  const [loading, setLoading] = useState(false);
  const [rows, setRows] = useState<ResponseItem[]>([]);
  const [search, setSearch] = useState("");

  async function handleLogin(e: FormEvent) {
    e.preventDefault();
    setAuthError("");
    setLoading(true);

    try {
      const res = await fetch("/api/responses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });

      if (!res.ok) {
        setAuthError("Wrong password. Access denied.");
        setUnlocked(false);
        return;
      }

      const data = await res.json();
      setRows(data.responses ?? []);
      setUnlocked(true);
    } catch {
      setAuthError("Unable to verify password.");
    } finally {
      setLoading(false);
    }
  }

  const filtered = rows.filter((r) => {
    const q = search.toLowerCase().trim();
    if (!q) return true;
    return [r.name, r.email, r.choice, r.message, r.aiSummary, r.date].some(
      (field) => field.toLowerCase().includes(q)
    );
  });

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-10 text-slate-900">
      <div className="mx-auto max-w-6xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h1 className="text-2xl font-bold">Admin Panel</h1>
          <Link
            href="/"
            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium hover:bg-slate-100"
          >
            Back to Form
          </Link>
        </div>

        {!unlocked ? (
          <form
            onSubmit={handleLogin}
            className="mx-auto max-w-sm rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4"
          >
            <h2 className="text-lg font-semibold">Enter Admin Password</h2>
            {authError && (
              <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
                {authError}
              </p>
            )}
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-60"
            >
              {loading ? "Checking..." : "Unlock"}
            </button>
          </form>
        ) : (
          <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm font-semibold text-slate-700">
                Total responses: <span className="text-blue-600">{rows.length}</span>
              </p>
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search responses or summaries..."
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm sm:w-80"
              />
            </div>

            <div className="overflow-x-auto">
              <table className="min-w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50">
                    <th className="p-3 font-semibold">Date</th>
                    <th className="p-3 font-semibold">Name</th>
                    <th className="p-3 font-semibold">Email</th>
                    <th className="p-3 font-semibold">Choice</th>
                    <th className="p-3 font-semibold">Message</th>
                    <th className="p-3 font-semibold">AI Summary</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((row, idx) => (
                    <tr key={idx} className="border-b border-slate-100 align-top">
                      <td className="p-3 whitespace-nowrap text-slate-500">
                        {row.date}
                      </td>
                      <td className="p-3 font-medium">{row.name}</td>
                      <td className="p-3">{row.email}</td>
                      <td className="p-3">{row.choice}</td>
                      <td className="p-3 max-w-xs">{row.message}</td>
                      <td className="p-3 max-w-xs text-slate-700">
                        {row.aiSummary}
                      </td>
                    </tr>
                  ))}
                  {filtered.length === 0 && (
                    <tr>
                      <td colSpan={6} className="p-6 text-center text-slate-500">
                        No matching responses.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}