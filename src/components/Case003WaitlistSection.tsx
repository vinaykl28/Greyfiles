"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import { audioManager } from "@/lib/audio";
import { track } from "@/lib/track";
import { CASE_003 } from "@/content/catalog";
import { SectionHead } from "./ui";

const RELEASE_AT = CASE_003.releaseAtISO
  ? new Date(CASE_003.releaseAtISO).getTime()
  : null;

const BOOT_ITEMS = [
  { id: "perfume", label: "Perfume bottle", note: "Half-empty glass flacon." },
  { id: "jack", label: "Tyre jack", note: "Standard issue, untouched." },
  { id: "spare", label: "Spare tyre", note: "Dusty rim, factory tread." },
  { id: "bags", label: "Old shopping bags", note: "Two folded retail bags." },
  { id: "cloth", label: "Car-cleaning cloth", note: "Damp microfibre rag." },
  { id: "torch", label: "Emergency flashlight", note: "Working cell battery." },
  { id: "toolbox", label: "Small toolbox", note: "Latched shut." },
  {
    id: "thread",
    label: "A silk thread",
    note: "Found coiled beside the toolbox. Why was it inside the boot?",
    anomaly: true,
  },
];

const SUSPECTS_003 = [
  { name: "Reetam Tharoor", role: "Husband · With Sunanda at the hotel" },
  { name: "Meera Kapoor", role: "Chartered Accountant · Close friend" },
  { name: "Raghav Sethi", role: "Communication manager · Knew of suspicions" },
  { name: "Vikram", role: "New driver · Sent the car-boot photo" },
  { name: "Zara Hussain", role: "Foreign Affairs Minister · Alleged affair" },
];

function splitTime(ms: number) {
  const s = Math.max(0, Math.floor(ms / 1000));
  return {
    days: Math.floor(s / 86400),
    hours: Math.floor((s % 86400) / 3600),
    minutes: Math.floor((s % 3600) / 60),
    seconds: s % 60,
  };
}

export function Case003WaitlistSection() {
  const [now, setNow] = useState<number | null>(null);
  const [selectedItem, setSelectedItem] = useState<string>("thread");
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "submitting" | "joined" | "error">("idle");
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!RELEASE_AT) return;
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
      setStatus("error");
      setMessage("That address doesn't look right.");
      return;
    }
    setStatus("submitting");
    try {
      const res = await fetch("/api/waitlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim() }),
      });
      if (!res.ok) throw new Error("Request failed");
      audioManager.playTactile("chime");
      track("waitlist_joined", { case: "003" });
      setStatus("joined");
      setMessage("You're on the list. When Case 003: The Silk Thread opens, you'll hear first.");
      setEmail("");
    } catch {
      setStatus("error");
      setMessage("Couldn't log that right now. Try again in a moment.");
    }
  };

  const t = RELEASE_AT && now ? splitTime(RELEASE_AT - now) : null;
  const activeBoot = BOOT_ITEMS.find((b) => b.id === selectedItem) ?? BOOT_ITEMS[7];

  return (
    <section id="case-003" className="relative bg-ink-2 py-20 sm:py-28 px-5 sm:px-10">
      <div className="max-w-5xl mx-auto">
        <SectionHead
          fileRef={`${CASE_003.code} · ${CASE_003.location.toUpperCase()} · UPCOMING`}
          page="PAGE 05"
          title={CASE_003.title}
          lede={
            <>
              {CASE_003.tagline} On 17 January 2014 at 10:15 AM, Sunanda Tharoor
              was found dead in a New Delhi hotel room—estimated time of death
              11:45 PM the night before.
            </>
          }
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* LEFT: Car-boot photograph & 5 suspects */}
          <div className="lg:col-span-7 space-y-6">
            <div className="paper p-5 sm:p-6 border border-pen/20 space-y-4">
              <div className="flex items-center justify-between border-b border-pen/15 pb-3">
                <div>
                  <div className="font-mono text-[10px] text-pen/60 uppercase">
                    Exhibit · Car-Boot Photograph (25 Dec 2013)
                  </div>
                  <div className="font-serif text-xl text-pen mt-0.5">
                    Sent by driver Vikram to Meera Kapoor
                  </div>
                </div>
                <span className="stamp text-ox text-[9px]">CASE 003</span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {BOOT_ITEMS.map((item) => {
                  const active = item.id === selectedItem;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        audioManager.playTactile("click");
                        setSelectedItem(item.id);
                      }}
                      className={`text-left p-2.5 font-mono text-[11px] border transition-colors ${
                        active
                          ? item.anomaly
                            ? "bg-ox text-paper border-ox"
                            : "bg-pen text-paper border-pen"
                          : item.anomaly
                          ? "border-ox/50 text-ox hover:bg-ox/10"
                          : "border-pen/20 text-pen/80 hover:border-pen/50"
                      }`}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>

              <div className="paper-2 border border-pen/15 p-3.5 font-mono text-xs text-pen/85">
                <span className="text-ox font-medium">{activeBoot.label}:</span>{" "}
                {activeBoot.note}
              </div>
            </div>

            {/* Five People */}
            <div className="border-t border-line pt-4">
              <div className="label mb-3">Five people · One death</div>
              <ul className="divide-y divide-line border-b border-line">
                {SUSPECTS_003.map((s) => (
                  <li
                    key={s.name}
                    className="py-2.5 flex flex-col sm:flex-row sm:items-baseline justify-between gap-1"
                  >
                    <span className="font-serif text-lg text-bone">{s.name}</span>
                    <span className="font-mono text-[11px] text-muted">{s.role}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* RIGHT: Status + Waitlist */}
          <div className="lg:col-span-5 space-y-5 border border-line bg-ink p-5 sm:p-6">
            <div className="overflow-hidden border border-line">
              <Image
                src={CASE_003.image}
                alt={CASE_003.title}
                width={800}
                height={600}
                className="w-full aspect-[4/3] object-cover"
              />
            </div>
            <div className="font-mono text-[11px] tracking-[0.16em] text-lamp uppercase">
              Case Status · Upcoming Physical Box
            </div>
            <p className="text-base text-bone/80 leading-relaxed">
              The Silk Thread is our third physical case file—bringing together
              phone records, hotel documents, financial transactions, and the
              car-boot evidence. Leave your email to be notified when it opens.
            </p>

            {t ? (
              <div
                className="grid grid-cols-4 gap-3 border-t border-b border-line py-4 text-center"
                aria-label="Time until Case 003 opens"
              >
                {[
                  { label: "Days", val: t.days },
                  { label: "Hrs", val: t.hours },
                  { label: "Min", val: t.minutes },
                  { label: "Sec", val: t.seconds },
                ].map((u) => (
                  <div key={u.label}>
                    <div className="font-mono text-2xl text-lamp">
                      {String(u.val).padStart(2, "0")}
                    </div>
                    <div className="label mt-1">{u.label}</div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="label text-lamp border-t border-b border-line py-3">
                Release date · to be announced
              </div>
            )}

            {status === "joined" ? (
              <p className="font-mono text-xs text-lamp py-2">✓ {message}</p>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label htmlFor="waitlist-email" className="label block mb-1">
                    Email address
                  </label>
                  <input
                    id="waitlist-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="field font-mono text-sm text-bone"
                  />
                </div>
                <button
                  type="submit"
                  disabled={status === "submitting"}
                  className="w-full bg-lamp text-ink hover:bg-bone font-mono text-xs font-medium tracking-[0.16em] uppercase px-6 py-3.5 transition-colors"
                >
                  {status === "submitting" ? "Logging…" : "Notify me when Case 003 opens →"}
                </button>
              </form>
            )}
            {status === "error" && (
              <p className="font-mono text-xs text-ox">{message}</p>
            )}
            <p className="font-mono text-[10px] text-muted">
              One email when it opens. No spam.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
