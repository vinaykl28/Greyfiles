"use client";

import React, { useState } from "react";
import { track } from "@/lib/track";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/**
 * Secret Dispatch email capture with explicit consent.
 * Posts to /api/waitlist.
 */
export function EmailSignup({
  source,
  cta = "Join Dispatch",
  requireConsent = false,
  successMessage = "You are on the Secret Dispatch. Confidential updates and new case alerts will arrive when a file opens.",
}: {
  source: string;
  cta?: string;
  requireConsent?: boolean;
  successMessage?: string;
}) {
  const [email, setEmail] = useState("");
  const [consent, setConsent] = useState(!requireConsent);
  const [status, setStatus] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [error, setError] = useState("");
  const id = `email-${source}`;
  const consentId = `consent-${source}`;

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!EMAIL_RE.test(email.trim())) {
      setStatus("error");
      setError("Please enter a valid email address.");
      return;
    }
    if (requireConsent && !consent) {
      setStatus("error");
      setError("Please confirm you wish to receive Secret Dispatch updates.");
      return;
    }
    setStatus("sending");
    try {
      const res = await fetch("/api/waitlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), source, consent: true }),
      });
      if (!res.ok) throw new Error();
      track("email_signup", { source });
      setStatus("done");
    } catch {
      setStatus("error");
      setError("Something went wrong on our side. Please try again in a moment.");
    }
  };

  if (status === "done") {
    return (
      <p role="status" className="fade-in text-sm text-ivory/85">
        {successMessage}
      </p>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className="w-full space-y-4">
      <div>
        <label htmlFor={id} className="sr-only">
          Email address
        </label>
        <div className="flex items-end gap-4 border-b border-hairline-strong focus-within:border-ivory">
          <input
            id={id}
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email address"
            aria-invalid={status === "error" && !EMAIL_RE.test(email.trim())}
            aria-describedby={error ? `${id}-error` : undefined}
            className="min-w-0 flex-1 bg-transparent py-3 text-[15px] text-ivory placeholder:text-silver/60 focus:outline-none"
          />
          <button
            type="submit"
            disabled={status === "sending"}
            className="shrink-0 py-3 text-[12px] font-medium uppercase tracking-[0.16em] text-ivory/85 hover:text-ivory disabled:opacity-50"
          >
            {status === "sending" ? "Sending…" : cta}
          </button>
        </div>
      </div>

      {requireConsent && (
        <label htmlFor={consentId} className="flex cursor-pointer items-start gap-3 text-xs leading-relaxed text-silver">
          <input
            id={consentId}
            type="checkbox"
            checked={consent}
            onChange={(e) => setConsent(e.target.checked)}
            className="mt-0.5 h-3.5 w-3.5 shrink-0 accent-[#641e2b]"
          />
          <span>
            I agree to receive confidential case announcements and occasional mini-mysteries from Greyfiles. Unsubscribe anytime.
          </span>
        </label>
      )}

      {error && (
        <p id={`${id}-error`} role="alert" className="text-[13px] text-[#c9798a]">
          {error}
        </p>
      )}
    </form>
  );
}
