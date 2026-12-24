"use client";

import React, { useRef, useState } from "react";
import { audioManager } from "@/lib/audio";
import { markFound } from "@/lib/investigation";
import { track } from "@/lib/track";
import { getProduct } from "@/content/catalog";
import { SectionHead, CaseLedger } from "./ui";

const CASE = getProduct("case-0714");

interface BlueFolderSectionProps {
  onSelectCaseForCheckout: (caseId: "case-0714") => void;
}

function formatCctvTime(minuteOffset: number): string {
  const totalMinutes = 100 + minuteOffset;
  const hrs = Math.floor(totalMinutes / 60);
  const mins = totalMinutes % 60;
  return `${String(hrs).padStart(2, "0")}:${String(mins).padStart(2, "0")}:00`;
}

export function BlueFolderSection({
  onSelectCaseForCheckout,
}: BlueFolderSectionProps) {
  const [minute, setMinute] = useState(12);
  const [gapSpotted, setGapSpotted] = useState(false);
  const [uvEnabled, setUvEnabled] = useState(true);
  const [uvPos, setUvPos] = useState({ x: 50, y: 50 });
  const sheetRef = useRef<HTMLDivElement>(null);

  const isInGap = minute >= 24 && minute <= 31;

  const handleScrub = (val: number) => {
    setMinute(val);
    if (val >= 24 && val <= 31 && !gapSpotted) {
      setGapSpotted(true);
      audioManager.playTactile("chime");
      markFound("cctv");
      track("cctv_gap_found");
    }
  };

  const updateUvFromPointer = (clientX: number, clientY: number) => {
    if (!sheetRef.current) return;
    const rect = sheetRef.current.getBoundingClientRect();
    const x = Math.max(0, Math.min(100, ((clientX - rect.left) / rect.width) * 100));
    const y = Math.max(0, Math.min(100, ((clientY - rect.top) / rect.height) * 100));
    setUvPos({ x, y });
    if (uvEnabled) markFound("uv");
  };

  const getCctvEvent = (m: number) => {
    if (m < 10) return "CORRIDOR CLEAR · HOUSEKEEPING CART PASSED";
    if (m < 18) return "ROOM 412 · KEYCARD #09 SWIPED (MIRA SARAN)";
    if (m < 24) return "SERVICE ELEVATOR DOOR AJAR · NO MOTION";
    if (m <= 31) return "SIGNAL LOST · 07m 14s GAP";
    if (m < 42) return "CORRIDOR CLEAR · FIRE EXIT LATCH UNLOCKED";
    return "NIGHT MANAGER ROUND · ROOM 412 UNANSWERED";
  };

  return (
    <section
      id="blue-folder"
      className="relative bg-[#090c10] py-20 sm:py-28 px-5 sm:px-10"
    >
      <div className="max-w-5xl mx-auto">
        <SectionHead
          fileRef="CASE 07/14 · HOTEL HARBOUR · ROOM 412"
          page="PAGE 02"
          title="The Blue Folder"
          lede={
            <>
              Mira Saran was reviewing a project’s accounts. She was found dead
              in Room 412—and the blue folder she carried was gone.
            </>
          }
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* LEFT: CCTV CONSOLE */}
          <div className="lg:col-span-7 border border-steel/25 bg-[#06090d] p-4 sm:p-6">
            <div className="flex items-center justify-between border-b border-steel/20 pb-3 mb-4 font-mono text-xs">
              <span className="text-steel">
                {isInGap ? "● " : "○ "}CAM-04 · CORRIDOR EAST
              </span>
              <span className="text-bone/85">{formatCctvTime(minute)} IST</span>
            </div>

            <div className="relative h-56 sm:h-64 border border-steel/20 bg-[#040609] overflow-hidden flex flex-col justify-between p-4">
              {isInGap && <div className="pointer-events-none absolute inset-0 static" />}

              <svg
                viewBox="0 0 400 180"
                className="absolute inset-0 w-full h-full opacity-20"
                aria-hidden="true"
              >
                <line x1="0" y1="0" x2="140" y2="55" stroke="#8fa1b5" strokeWidth="1" />
                <line x1="400" y1="0" x2="260" y2="55" stroke="#8fa1b5" strokeWidth="1" />
                <line x1="0" y1="180" x2="140" y2="125" stroke="#8fa1b5" strokeWidth="1" />
                <line x1="400" y1="180" x2="260" y2="125" stroke="#8fa1b5" strokeWidth="1" />
                <rect x="140" y="55" width="120" height="70" fill="none" stroke="#8fa1b5" strokeWidth="1" />
                <rect x="172" y="68" width="28" height="57" fill="none" stroke="#8fa1b5" strokeWidth="1" />
              </svg>

              <div className="relative z-10 flex justify-between font-mono text-[10px] text-steel/70">
                <span>REC · 12 FPS · MONO</span>
                <span>CH-04</span>
              </div>

              {isInGap ? (
                <div className="relative z-10 my-auto text-center space-y-1.5 border border-ox/60 bg-ink/85 py-4 px-3">
                  <div className="font-mono text-xs text-ox tracking-[0.14em]">
                    SIGNAL LOST — 07m 14s GAP
                  </div>
                  <p className="font-mono text-[11px] text-bone/75">
                    02:04:00 to 02:11:14 missing from NVR buffer.
                  </p>
                </div>
              ) : (
                <div className="relative z-10 my-auto text-center font-mono text-xs text-steel">
                  {getCctvEvent(minute)}
                </div>
              )}

              <div className="relative z-10 flex justify-between font-mono text-[10px]">
                <span className="text-steel/60">01:40 – 02:30</span>
                <span className={gapSpotted ? "text-lamp" : "text-steel/70"}>
                  {gapSpotted ? "✓ Gap logged" : "Scrub timeline to inspect"}
                </span>
              </div>
            </div>

            <div className="mt-5 space-y-1.5">
              <input
                type="range"
                min={0}
                max={50}
                value={minute}
                onChange={(e) => handleScrub(Number(e.target.value))}
                aria-label="Scrub hotel CCTV timeline"
                className="scrub"
              />
              <div className="flex justify-between font-mono text-[10px] text-steel/60">
                <span>01:40</span>
                <span>01:55</span>
                <span className="text-ox">02:05</span>
                <span>02:15</span>
                <span>02:30</span>
              </div>
            </div>
          </div>

          {/* RIGHT: UV TORCH PAPER SHEET + CASE LEDGER */}
          <div className="lg:col-span-5 space-y-8">
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="label">Audit sheet · sweep UV light</span>
                <button
                  type="button"
                  onClick={() => {
                    audioManager.playTactile("click");
                    setUvEnabled((v) => !v);
                  }}
                  className={`font-mono text-[11px] underline underline-offset-4 ${
                    uvEnabled ? "text-uv" : "text-muted"
                  }`}
                >
                  {uvEnabled ? "UV on" : "UV off"}
                </button>
              </div>

              <div
                ref={sheetRef}
                onPointerMove={(e) => updateUvFromPointer(e.clientX, e.clientY)}
                onTouchMove={(e) => {
                  if (e.touches[0]) {
                    updateUvFromPointer(e.touches[0].clientX, e.touches[0].clientY);
                  }
                }}
                className="paper relative p-5 font-mono text-xs space-y-3 overflow-hidden select-none touch-pan-y border border-pen/20"
              >
                <div className="flex items-center justify-between text-[10px] text-pen/55">
                  <span>PROJECT KAVERI · AUDIT MEMO</span>
                  <span className="stamp text-ox text-[8px]">REDACTED</span>
                </div>
                <p className="font-serif text-[15px] text-pen leading-relaxed">
                  Discrepancy flagged in Phase-II contractor billing. Mira
                  scheduled a 02:00 AM review with:
                </p>

                <div className="space-y-2 pt-1">
                  <div className="relative bg-pen px-2.5 py-2">
                    <span className="text-pen select-none">[REDACTED]</span>
                    <span
                      className="absolute inset-0 flex items-center px-2.5 text-uv transition-opacity"
                      style={{
                        opacity: uvEnabled ? 1 : 0,
                        WebkitMaskImage: `radial-gradient(circle 85px at ${uvPos.x}% ${uvPos.y}%, black 20%, transparent 90%)`,
                        maskImage: `radial-gradient(circle 85px at ${uvPos.x}% ${uvPos.y}%, black 20%, transparent 90%)`,
                      }}
                    >
                      ROOM 412 KEY ISSUED TO: V.K. (NIGHT DESK)
                    </span>
                  </div>

                  <div className="relative bg-pen px-2.5 py-2">
                    <span className="text-pen select-none">[REDACTED]</span>
                    <span
                      className="absolute inset-0 flex items-center px-2.5 text-uv transition-opacity"
                      style={{
                        opacity: uvEnabled ? 1 : 0,
                        WebkitMaskImage: `radial-gradient(circle 85px at ${uvPos.x}% ${uvPos.y}%, black 20%, transparent 90%)`,
                        maskImage: `radial-gradient(circle 85px at ${uvPos.x}% ${uvPos.y}%, black 20%, transparent 90%)`,
                      }}
                    >
                      MISSING VOUCHER #408: ₹14.8 LAKH TRANSFER
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <CaseLedger
              product={CASE}
              onSignOut={() => onSelectCaseForCheckout("case-0714")}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
