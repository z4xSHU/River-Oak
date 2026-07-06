"use client";

import { useState, FormEvent } from "react";
import { useRouter } from "next/navigation";

const initialState = {
  businessName: "",
  annualRevenue: "",
  yearsOperating: "",
  primaryChallenge: "",
  successVision: "",
  priorAdvisors: "",
  contactEmail: "",
  website: "", // honeypot — left empty by real users, hidden via CSS below
};

export default function ApplicationForm() {
  const router = useRouter();
  const [form, setForm] = useState(initialState);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  function update(field: keyof typeof initialState, value: string) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  function validateClientSide(): boolean {
    const next: Record<string, string> = {};
    if (form.businessName.trim().length < 2) next.businessName = "Please enter your business name.";
    if (form.annualRevenue.trim().length < 1) next.annualRevenue = "Please provide an approximate figure.";
    if (form.yearsOperating.trim().length < 1) next.yearsOperating = "Please let us know how long you've operated.";
    if (form.primaryChallenge.trim().length < 10) next.primaryChallenge = "Please add a bit more detail.";
    if (form.successVision.trim().length < 10) next.successVision = "Please add a bit more detail.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.contactEmail)) next.contactEmail = "Please enter a valid email address.";

    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setServerError(null);

    if (!validateClientSide()) return;
    if (submitting) return; // submit-lock — prevents double submission

    setSubmitting(true);
    try {
      const res = await fetch("/api/apply", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      if (res.status === 429) {
        setServerError("You've reached the submission limit. Please try again in a little while.");
        setSubmitting(false);
        return;
      }

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setServerError(data.error ?? "Something went wrong. Please try again.");
        setSubmitting(false);
        return;
      }

      router.push("/thank-you");
    } catch {
      setServerError("Something went wrong. Please check your connection and try again.");
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6" noValidate>
      {/* Honeypot field — invisible to real users, catches basic bots */}
      <div className="hidden" aria-hidden="true">
        <label htmlFor="website">Leave this field empty</label>
        <input
          id="website"
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={form.website}
          onChange={(e) => update("website", e.target.value)}
        />
      </div>

      <Field
        label="What does your business do, and how long have you been operating?"
        error={errors.businessName}
      >
        <input
          maxLength={120}
          value={form.businessName}
          onChange={(e) => update("businessName", e.target.value)}
          className="input"
          placeholder="Business name and a one-line description"
        />
      </Field>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        <Field label="Approximate annual revenue" error={errors.annualRevenue}>
          <input
            maxLength={60}
            value={form.annualRevenue}
            onChange={(e) => update("annualRevenue", e.target.value)}
            className="input"
            placeholder="e.g. ₹1.2 Crore / year"
          />
        </Field>

        <Field label="Years in operation" error={errors.yearsOperating}>
          <input
            maxLength={40}
            value={form.yearsOperating}
            onChange={(e) => update("yearsOperating", e.target.value)}
            className="input"
            placeholder="e.g. 6 years"
          />
        </Field>
      </div>

      <Field
        label="What is the single biggest challenge your business faces right now?"
        error={errors.primaryChallenge}
      >
        <textarea
          maxLength={2000}
          rows={4}
          value={form.primaryChallenge}
          onChange={(e) => update("primaryChallenge", e.target.value)}
          className="input"
        />
      </Field>

      <Field
        label="What does success look like for your business in three years?"
        error={errors.successVision}
      >
        <textarea
          maxLength={2000}
          rows={4}
          value={form.successVision}
          onChange={(e) => update("successVision", e.target.value)}
          className="input"
        />
      </Field>

      <Field label="Have you worked with external advisors before? (optional)">
        <textarea
          maxLength={2000}
          rows={3}
          value={form.priorAdvisors}
          onChange={(e) => update("priorAdvisors", e.target.value)}
          className="input"
        />
      </Field>

      <Field label="Contact email" error={errors.contactEmail}>
        <input
          type="email"
          maxLength={200}
          value={form.contactEmail}
          onChange={(e) => update("contactEmail", e.target.value)}
          className="input"
          placeholder="you@company.com"
        />
      </Field>

      {serverError && (
        <p className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-md px-4 py-3">
          {serverError}
        </p>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="w-full sm:w-auto px-8 py-3 bg-[#1B2A3A] text-white rounded-md font-medium tracking-wide hover:bg-[#26374A] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {submitting ? "Submitting…" : "Submit Application"}
      </button>

      <p className="text-sm text-neutral-500">
        Every application is read personally. You&apos;ll hear from us within 48 hours.
      </p>
    </form>
  );
}

function Field({
  label,
  error,
  children,
}: {
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label className="block text-sm font-medium text-neutral-800 mb-2">{label}</label>
      {children}
      {error && <p className="text-sm text-red-600 mt-1">{error}</p>}
    </div>
  );
}
