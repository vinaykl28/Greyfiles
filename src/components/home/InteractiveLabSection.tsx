"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import { Flashlight, Video, Flame, RotateCcw, Check } from "lucide-react";
import { Container, SectionIntro } from "@/components/site/Layout";
import { audioManager } from "@/lib/audio";
import { track } from "@/lib/track";

type LabTab = "uv" | "cctv" | "lamps";

function formatCctvTime(minuteOffset: number): string {
  const totalMinutes = 100 + minuteOffset; // 01:40 + offset
  const hrs = Math.floor(totalMinutes / 60);
  const mins = totalMinutes % 60;
  return `${String(hrs).padStart(2, "0")}:${String(mins).padStart(2, "0")}:00`;
}

function getCctvEvent(m: number) {
  if (m < 10) return "CORRIDOR CLEAR · HOUSEKEEPING CART PASSED";
  if (m < 18) return "ROOM 412 · KEYCARD #09 SWIPED (MIRA SARAN)";
  if (m < 24) return "SERVICE ELEVATOR DOOR AJAR · NO MOTION";
  if (m <= 31) return "SIGNAL LOST · 07m 14s GAP";
  if (m < 42) return "CORRIDOR CLEAR · FIRE EXIT LATCH UNLOCKED";
  return "NIGHT MANAGER ROUND · ROOM 412 UNANSWERED";
}

export function InteractiveLabSection() {
  const [tab, setTab] = useState<LabTab>("uv");
  const [found, setFound] = useState<{ uv: boolean; cctv: boolean; lamps: boolean }>({
    uv: false,
    cctv: false,
    lamps: false,
  });

  // Tab 1: UV Blacklight state
  const sheetRef = useRef<HTMLDivElement>(null);
  const [uvPos, setUvPos] = useState({ x: 50, y: 50 });
  const [uvRevealAll, setUvRevealAll] = useState(false);

  // Tab 2: CCTV Scrubber state
  const [minute, setMinute] = useState(12);
  const isInGap = minute >= 24 && minute <= 31;

  // Tab 3: 13 Lamps state
  const [litLamps, setLitLamps] = useState<number[]>([]);
  const thirteenthOut = litLamps.includes(13);

  const cluesCount = Number(found.uv) + Number(found.cctv) + Number(found.lamps);

  const updateUv = (clientX: number, clientY: number) => {
    if (!sheetRef.current) return;
    const rect = sheetRef.current.getBoundingClientRect();
    const x = Math.max(0, Math.min(100, ((clientX - rect.left) / rect.width) * 100));
    const y = Math.max(0, Math.min(100, ((clientY - rect.top) / rect.height) * 100));
    setUvPos({ x, y });
    if (!found.uv && y > 45) {
      setFound((f) => ({ ...f, uv: true }));
      audioManager.playTactile("paper");
      track("lab_uv_found");
    }
  };

  const handleScrub = (val: number) => {
    setMinute(val);
    if (val >= 24 && val <= 31 && !found.cctv) {
      setFound((f) => ({ ...f, cctv: true }));
      audioManager.playTactile("chime");
      track("lab_cctv_gap_found");
    }
  };

  const handleLampClick = (num: number) => {
    if (litLamps.includes(num)) return;
    const next = [...litLamps, num];
    setLitLamps(next);
    if (num === 13) {
      audioManager.playTactile("thud");
      setFound((f) => ({ ...f, lamps: true }));
      track("lab_13th_lamp");
    } else {
      audioManager.playTactile("chime");
    }
  };

  const tabs: { id: LabTab; label: string; sub: string; icon: typeof Flashlight; done: boolean }[] = [
    { id: "uv", label: "UV Blacklight", sub: "Case 07/14 · Audit Sheet", icon: Flashlight, done: found.uv },
    { id: "cctv", label: "CCTV Scrubber", sub: "Case 07/14 · Corridor East", icon: Video, done: found.cctv },
    { id: "lamps", label: "13 Brass Lamps", sub: "Case 002/2025 · Prayer Room", icon: Flame, done: found.lamps },
  ];

  return (
    <section
      id="evidence-lab"
      aria-labelledby="lab-title"
      className="border-t border-hairline bg-obsidian-2 py-24 sm:py-32"
    >
      <Container>
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <SectionIntro
            eyebrow="Interactive Evidence Desk"
            title={<span id="lab-title">Examine the clues yourself.</span>}
            lede="Three live exhibits from our open files. Sweep UV light over redacted ink, scrub a missing security feed, and test the thirteenth lamp."
          />

          <div className="shrink-0 border border-hairline bg-obsidian px-5 py-3.5">
            <p className="eyebrow text-[10px]">Field Progress</p>
            <p className="mt-1 font-display text-2xl tabular-nums text-ivory">
              {cluesCount} / 3 <span className="text-base text-silver font-sans">anomalies logged</span>
            </p>
          </div>
        </div>

        {/* Interactive Tab Switcher */}
        <div
          role="tablist"
          aria-label="Interactive evidence exhibits"
          className="mt-12 grid gap-3 sm:grid-cols-3"
        >
          {tabs.map((t) => {
            const Icon = t.icon;
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  setTab(t.id);
                  audioManager.playTactile("click");
                }}
                className={`flex items-center justify-between gap-4 border p-5 text-left transition-colors ${
                  active
                    ? "border-ivory bg-obsidian text-ivory"
                    : "border-hairline bg-obsidian/45 text-ivory/70 hover:border-hairline-strong hover:text-ivory"
                }`}
              >
                <div className="flex items-center gap-3.5">
                  <Icon
                    className={`h-4 w-4 shrink-0 ${active ? "text-accent-text" : "text-silver"}`}
                    strokeWidth={1.5}
                  />
                  <div>
                    <p className="headline text-xl">{t.label}</p>
                    <p className="meta text-[11px]">{t.sub}</p>
                  </div>
                </div>
                {t.done && (
                  <span
                    aria-label="Anomaly logged"
                    className="flex h-6 w-6 items-center justify-center rounded-full bg-burgundy text-[#e9e4da]"
                  >
                    <Check className="h-3.5 w-3.5" />
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Interactive Workspace */}
        <div className="mt-6 border border-hairline bg-obsidian p-6 sm:p-10">
          {tab === "uv" && (
            <div className="fade-in grid items-center gap-10 lg:grid-cols-12">
              <div className="space-y-4 lg:col-span-5">
                <p className="eyebrow text-accent-text">Exhibit 07/14 · UV Inspection</p>
                <h3 className="headline text-3xl sm:text-4xl">Sweep light across the redactions.</h3>
                <p className="body-lg text-[15px]">
                  Move your cursor or finger over the Project Kaveri audit memo to reveal
                  ultraviolet ink hidden beneath the blacked-out lines.
                </p>
                <div className="flex flex-wrap items-center gap-4 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      const next = !uvRevealAll;
                      setUvRevealAll(next);
                      if (next && !found.uv) {
                        setFound((f) => ({ ...f, uv: true }));
                        audioManager.playTactile("paper");
                      }
                    }}
                    className="btn btn-ghost min-h-[42px] px-4"
                  >
                    {uvRevealAll ? "Use UV spotlight" : "Reveal all UV ink"}
                  </button>
                  <Link href="/cases/the-blue-folder?from=home" className="link-quiet text-sm text-ivory">
                    Open The Blue Folder
                  </Link>
                </div>
              </div>

              <div className="lg:col-span-7">
                <div
                  ref={sheetRef}
                  onPointerMove={(e) => updateUv(e.clientX, e.clientY)}
                  onTouchMove={(e) => {
                    if (e.touches[0]) updateUv(e.touches[0].clientX, e.touches[0].clientY);
                  }}
                  className="bg-paper text-paper-ink relative border border-hairline p-6 sm:p-8 select-none touch-pan-y cursor-crosshair space-y-4"
                >
                  <div className="flex items-center justify-between border-b border-paper-ink/15 pb-3 text-[11px] uppercase tracking-[0.16em] text-paper-ink/60">
                    <span>Project Kaveri · Audit Memo</span>
                    <span className="border border-burgundy px-2 py-0.5 text-[10px] text-burgundy">
                      Redacted
                    </span>
                  </div>
                  <p className="font-display text-xl sm:text-2xl leading-snug">
                    Discrepancy flagged in Phase-II contractor billing. Mira Saran scheduled
                    a 02:00 AM review in Room 412 with:
                  </p>

                  <div className="space-y-3 pt-1 font-mono text-xs">
                    <div className="relative bg-[#141414] px-3.5 py-3 overflow-hidden">
                      <span className="text-[#141414] select-none">[REDACTED]</span>
                      <span
                        className="absolute inset-0 flex items-center px-3.5 text-[#c7b8ff] transition-opacity duration-200"
                        style={
                          uvRevealAll
                            ? { opacity: 1 }
                            : {
                                WebkitMaskImage: `radial-gradient(circle 95px at ${uvPos.x}% ${uvPos.y}%, black 25%, transparent 92%)`,
                                maskImage: `radial-gradient(circle 95px at ${uvPos.x}% ${uvPos.y}%, black 25%, transparent 92%)`,
                              }
                        }
                      >
                        ROOM 412 KEY ISSUED TO: V.K. (NIGHT DESK)
                      </span>
                    </div>

                    <div className="relative bg-[#141414] px-3.5 py-3 overflow-hidden">
                      <span className="text-[#141414] select-none">[REDACTED]</span>
                      <span
                        className="absolute inset-0 flex items-center px-3.5 text-[#c7b8ff] transition-opacity duration-200"
                        style={
                          uvRevealAll
                            ? { opacity: 1 }
                            : {
                                WebkitMaskImage: `radial-gradient(circle 95px at ${uvPos.x}% ${uvPos.y}%, black 25%, transparent 92%)`,
                                maskImage: `radial-gradient(circle 95px at ${uvPos.x}% ${uvPos.y}%, black 25%, transparent 92%)`,
                              }
                        }
                      >
                        MISSING VOUCHER #408: ₹14.8 LAKH TRANSFER
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {tab === "cctv" && (
            <div className="fade-in grid items-center gap-10 lg:grid-cols-12">
              <div className="space-y-4 lg:col-span-5">
                <p className="eyebrow text-accent-text">Exhibit 07/14 · Security Feed</p>
                <h3 className="headline text-3xl sm:text-4xl">Find the missing seven minutes.</h3>
                <p className="body-lg text-[15px]">
                  Drag the corridor camera scrubber between 01:40 and 02:30 IST to locate
                  when the NVR buffer dropped out outside Room 412.
                </p>
                <div className="pt-2">
                  <Link href="/cases/the-blue-folder?from=home" className="link-quiet text-sm text-ivory">
                    Open The Blue Folder
                  </Link>
                </div>
              </div>

              <div className="lg:col-span-7 border border-hairline bg-[#0a0d11] p-5 sm:p-7 text-[#e9e4da]">
                <div className="flex items-center justify-between border-b border-white/10 pb-3 mb-4 font-mono text-xs">
                  <span className={isInGap ? "text-[#d68a98]" : "text-[#8fa1b5]"}>
                    {isInGap ? "● " : "○ "}CAM-04 · CORRIDOR EAST
                  </span>
                  <span>{formatCctvTime(minute)} IST</span>
                </div>

                <div className="relative h-52 border border-white/10 bg-[#05070a] flex flex-col justify-between p-4 overflow-hidden">
                  <svg viewBox="0 0 400 180" className="absolute inset-0 w-full h-full opacity-20" aria-hidden="true">
                    <line x1="0" y1="0" x2="140" y2="55" stroke="#8fa1b5" strokeWidth="1" />
                    <line x1="400" y1="0" x2="260" y2="55" stroke="#8fa1b5" strokeWidth="1" />
                    <line x1="0" y1="180" x2="140" y2="125" stroke="#8fa1b5" strokeWidth="1" />
                    <line x1="400" y1="180" x2="260" y2="125" stroke="#8fa1b5" strokeWidth="1" />
                    <rect x="140" y="55" width="120" height="70" fill="none" stroke="#8fa1b5" strokeWidth="1" />
                    <rect x="172" y="68" width="28" height="57" fill="none" stroke="#8fa1b5" strokeWidth="1" />
                  </svg>

                  <div className="relative z-10 flex justify-between font-mono text-[10px] text-[#8fa1b5]/70">
                    <span>REC · 12 FPS</span>
                    <span>ROOM 412</span>
                  </div>

                  {isInGap ? (
                    <div className="relative z-10 my-auto border border-[#641e2b] bg-[#141414]/90 py-4 px-4 text-center">
                      <p className="font-mono text-xs tracking-[0.16em] text-[#d68a98]">
                        SIGNAL LOST — 07m 14s GAP
                      </p>
                      <p className="mt-1.5 font-mono text-[11px] text-[#e9e4da]/80">
                        02:04:00 to 02:11:14 missing from NVR buffer.
                      </p>
                    </div>
                  ) : (
                    <p className="relative z-10 my-auto text-center font-mono text-xs text-[#8fa1b5]">
                      {getCctvEvent(minute)}
                    </p>
                  )}

                  <div className="relative z-10 flex justify-between font-mono text-[10px]">
                    <span className="text-[#8fa1b5]/60">01:40 – 02:30</span>
                    <span className={found.cctv ? "text-[#d68a98]" : "text-[#8fa1b5]/80"}>
                      {found.cctv ? "✓ Gap logged" : "Scrub toward 02:05"}
                    </span>
                  </div>
                </div>

                <div className="mt-5 space-y-2">
                  <label htmlFor="cctv-lab-scrub" className="sr-only">
                    Scrub hotel CCTV timeline
                  </label>
                  <input
                    id="cctv-lab-scrub"
                    type="range"
                    min={0}
                    max={50}
                    value={minute}
                    onChange={(e) => handleScrub(Number(e.target.value))}
                    className="w-full accent-[#641e2b] cursor-pointer"
                  />
                  <div className="flex justify-between font-mono text-[10px] text-[#8fa1b5]/70">
                    <span>01:40</span>
                    <span>01:55</span>
                    <span className="text-[#d68a98]">02:05</span>
                    <span>02:15</span>
                    <span>02:30</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {tab === "lamps" && (
            <div className="fade-in grid items-center gap-10 lg:grid-cols-12">
              <div className="space-y-4 lg:col-span-5">
                <p className="eyebrow text-accent-text">Exhibit 002/2025 · Kallur Prayer Room</p>
                <h3 className="headline text-3xl sm:text-4xl">Count every brass lamp.</h3>
                <p className="body-lg text-[15px]">
                  Twelve lamps were lit every evening inside Devraj Hegde’s prayer room.
                  Tap the lamps around the ring to light them—and watch what happens at thirteen.
                </p>
                <div className="flex flex-wrap items-center gap-4 pt-2">
                  <button
                    type="button"
                    onClick={() => setLitLamps([])}
                    className="btn btn-ghost min-h-[42px] px-4"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Reset ring
                  </button>
                  <Link href="/cases/the-thirteenth-thread?from=home" className="link-quiet text-sm text-ivory">
                    Open The Thirteenth Thread
                  </Link>
                </div>
              </div>

              <div className="lg:col-span-7">
                <div className="relative border border-hairline bg-obsidian-2 p-6 sm:p-8">
                  <div className="grid grid-cols-5 sm:grid-cols-7 gap-2.5">
                    {Array.from({ length: 13 }, (_, idx) => {
                      const num = idx + 1;
                      const isLit = litLamps.includes(num);
                      const is13 = num === 13;
                      return (
                        <button
                          key={num}
                          type="button"
                          onClick={() => handleLampClick(num)}
                          aria-label={`Lamp ${num}${isLit ? " (lit)" : ""}`}
                          className={`flex flex-col items-center justify-center border py-3.5 transition-all ${
                            is13 && thirteenthOut
                              ? "border-burgundy bg-burgundy text-[#e9e4da]"
                              : isLit
                              ? "border-ivory bg-obsidian text-ivory shadow-[inset_0_0_16px_rgba(217,154,62,0.22)]"
                              : "border-hairline text-silver hover:border-ivory/50 hover:text-ivory"
                          }`}
                        >
                          <Flame
                            className={`h-4 w-4 ${
                              is13 && thirteenthOut
                                ? "text-[#e9e4da]"
                                : isLit
                                ? "text-[#d99a3e]"
                                : "text-silver/40"
                            }`}
                            strokeWidth={1.5}
                          />
                          <span className="mt-1.5 text-[11px] tabular-nums">{num}</span>
                        </button>
                      );
                    })}
                  </div>

                  <div className="mt-6 border-t border-hairline pt-4">
                    {thirteenthOut ? (
                      <p className="fade-in font-display text-2xl italic text-ivory">
                        “You counted thirteen. So did Devraj Hegde before the door was bolted from inside.”
                      </p>
                    ) : (
                      <p className="meta">
                        {litLamps.length} of 13 lamps lit — tap Lamp 13 to see what happened.
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </Container>
    </section>
  );
}
