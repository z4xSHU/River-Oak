"use client";

import { useState, useEffect, FormEvent } from "react";

const serif = { fontFamily: "Georgia, 'Times New Roman', serif" };

type Application = {
  id: string;
  business_name: string;
  annual_revenue: string;
  years_operating: string;
  primary_challenge: string;
  success_vision: string;
  contact_email: string;
  status: string;
  submitted_at: string;
};

type LogEntry = {
  id: string;
  ip_address: string;
  action: string;
  detail: string | null;
  created_at: string;
};

export default function AdminPage() {
  const [password, setPassword] = useState("");
  const [loggedIn, setLoggedIn] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [applications, setApplications] = useState<Application[]>([]);
  const [logs, setLogs] = useState<LogEntry[]>([]);

  async function fetchData() {
    const res = await fetch("/api/admin/applications");
    if (res.status === 401) {
      setLoggedIn(false);
      return;
    }
    const data = await res.json();
    setApplications(data.applications ?? []);
    setLogs(data.logs ?? []);
    setLoggedIn(true);
  }

  useEffect(() => {
    fetchData();
  }, []);

  async function handleLogin(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const res = await fetch("/api/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    });
    setLoading(false);

    if (res.status === 429) {
      setError("Too many failed attempts. Try again in 15 minutes.");
      return;
    }
    if (!res.ok) {
      setError("Incorrect password.");
      return;
    }
    await fetchData();
  }

  if (!loggedIn) {
    return (
      <section className="min-h-screen flex items-center justify-center px-6">
        <form onSubmit={handleLogin} className="w-full max-w-sm space-y-4">
          <h1 style={serif} className="text-2xl font-bold text-[#1B2A3A] text-center mb-6">
            River Oak — Admin
          </h1>
          <input
            type="password"
            className="input"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          {error && <p className="text-sm text-red-600">{error}</p>}
          <button
            type="submit"
            disabled={loading}
            className="w-full px-6 py-3 bg-[#1B2A3A] text-white rounded-md font-medium disabled:opacity-50"
          >
            {loading ? "Checking…" : "Log In"}
          </button>
        </form>
      </section>
    );
  }

  return (
    <section className="max-w-5xl mx-auto px-6 sm:px-10 py-12">
      <h1 style={serif} className="text-2xl font-bold text-[#1B2A3A] mb-8">
        Applications ({applications.length})
      </h1>

      <div className="space-y-4 mb-16">
        {applications.length === 0 && (
          <p className="text-neutral-500 text-sm">No applications yet.</p>
        )}
        {applications.map((a) => (
          <div key={a.id} className="border border-neutral-200 rounded-lg p-5 bg-white">
            <div className="flex justify-between items-start mb-2">
              <h2 className="font-semibold text-[#1B2A3A]">{a.business_name}</h2>
              <span className="text-xs text-neutral-400">
                {new Date(a.submitted_at).toLocaleString()}
              </span>
            </div>
            <p className="text-sm text-neutral-600 mb-1">
              <strong>Revenue:</strong> {a.annual_revenue} &nbsp;|&nbsp;{" "}
              <strong>Years:</strong> {a.years_operating}
            </p>
            <p className="text-sm text-neutral-600 mb-1">
              <strong>Contact:</strong> {a.contact_email}
            </p>
            <p className="text-sm text-neutral-700 mt-2">
              <strong>Challenge:</strong> {a.primary_challenge}
            </p>
          </div>
        ))}
      </div>

      <h2 style={serif} className="text-lg font-bold text-[#1B2A3A] mb-4">
        Recent Security Log
      </h2>
      <div className="text-xs font-mono text-neutral-500 space-y-1 bg-white border border-neutral-200 rounded-lg p-4 max-h-64 overflow-y-auto">
        {logs.map((l) => (
          <div key={l.id}>
            [{new Date(l.created_at).toLocaleString()}] {l.action} — {l.ip_address}
          </div>
        ))}
      </div>
    </section>
  );
}
