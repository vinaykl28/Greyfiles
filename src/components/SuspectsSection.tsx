"use client";

import React, { useState } from "react";
import { audioManager } from "@/lib/audio";
import { markFound } from "@/lib/investigation";
import { SectionHead } from "./ui";

interface PinNode {
  id: string;
  label: string;
  role: string;
  x: number;
  y: number;
}

const SUSPECT_PINS: PinNode[] = [
  { id: "s1", label: "Raghav Hegde", role: "Nephew · Estate Heir", x: 19, y: 14 },
  { id: "s2", label: "Kavita Rao", role: "Trust Accountant", x: 19, y: 32 },
  { id: "s3", label: "Shankar Bhat", role: "Head Priest", x: 19, y: 50 },
  { id: "s4", label: "Meera Hegde", role: "Niece · Architect", x: 19, y: 68 },
  { id: "s5", label: "Basava", role: "Night Caretaker", x: 19, y: 86 },
];

const CLUE_PINS: PinNode[] = [
  { id: "c1", label: "13th Unlit Lamp", role: "Soot on base", x: 81, y: 18 },
  { id: "c2", label: "Inside Bolt Latch", role: "No forced entry", x: 81, y: 40 },
  { id: "c3", label: "Trust Ledger p.42", role: "Torn corner", x: 81, y: 62 },
  { id: "c4", label: "02:14 AM Call", role: "19-second trunk", x: 81, y: 84 },
];

const ALL_PINS = [...SUSPECT_PINS, ...CLUE_PINS];

interface ThreadLink {
  from: string;
  to: string;
}

const CHAT_THREADS = [
  {
    id: "t1",
    name: "Raghav ↔ Kavita",
    subtitle: "Last active 01:58 IST",
    messages: [
      { sender: "Raghav", time: "01:41", text: "Did Uncle sign the audit release?", incoming: true },
      { sender: "Kavita", time: "01:44", text: "No. He locked himself in the prayer room after dinner.", incoming: false },
      { sender: "Raghav", time: "01:46", text: "Tell him I'm not waiting until Monday.", incoming: true },
      { sender: "Kavita", time: "01:58", text: "[This message was deleted]", deleted: true, incoming: false },
    ],
  },
  {
    id: "t2",
    name: "Kallur Trust",
    subtitle: "3 participants",
    messages: [
      { sender: "Shankar", time: "22:10", text: "Twelve lamps are prepared for the dawn ritual.", incoming: true },
      { sender: "Meera", time: "22:18", text: "Why did Basava carry a thirteenth brass diya upstairs?", incoming: false },
      { sender: "Shankar", time: "22:25", text: "Ask Devraj. He insisted on counting them himself.", incoming: true },
    ],
  },
  {
    id: "t3",
    name: "Unlisted #04",
    subtitle: "Encrypted relay",
    messages: [
      { sender: "Unknown", time: "02:14", text: "Power at the gatehouse just tripped. Are you still inside?", incoming: true },
      { sender: "Me", time: "02:15", text: "Check the ash before dawn.", incoming: false },
    ],
  },
];

export function SuspectsSection() {
  const [selectedPin, setSelectedPin] = useState<string | null>(null);
  const [links, setLinks] = useState<ThreadLink[]>([
    { from: "s1", to: "c3" },
    { from: "s5", to: "c1" },
  ]);
  const [activeChatId, setActiveChatId] = useState<string>("t1");

  const handlePinClick = (pinId: string) => {
    audioManager.playTactile("click");
    if (!selectedPin) {
      setSelectedPin(pinId);
      return;
    }
    if (selectedPin === pinId) {
      setSelectedPin(null);
      return;
    }

    const exists = links.some(
      (l) =>
        (l.from === selectedPin && l.to === pinId) ||
        (l.from === pinId && l.to === selectedPin)
    );

    if (exists) {
      setLinks((prev) =>
        prev.filter(
          (l) =>
            !(
              (l.from === selectedPin && l.to === pinId) ||
              (l.from === pinId && l.to === selectedPin)
            )
        )
      );
    } else {
      setLinks((prev) => [...prev, { from: selectedPin, to: pinId }]);
      markFound("thread");
    }
    setSelectedPin(null);
  };

  const getPin = (id: string) => ALL_PINS.find((p) => p.id === id);
  const activeChat = CHAT_THREADS.find((t) => t.id === activeChatId) ?? CHAT_THREADS[0];

  return (
    <section
      id="suspects"
      className="relative bg-ink py-20 sm:py-28 px-5 sm:px-10"
    >
      <div className="max-w-5xl mx-auto">
        <SectionHead
          fileRef="EVIDENCE BOARD · SUSPECTS & INTERCEPTS"
          page="PAGE 03"
          title="Connect the dots. Read their chats."
          lede="Tap any two pins to stretch a red thread—then snoop through their 2 AM leaked messages."
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* RED-STRING PINBOARD */}
          <div className="lg:col-span-7 border border-line bg-[#110f0c] p-4 sm:p-5">
            <div className="flex items-center justify-between mb-3 font-mono text-[11px]">
              <span className="text-muted">
                Board · {links.length} active threads
              </span>
              <button
                type="button"
                onClick={() => {
                  audioManager.playTactile("paper");
                  setLinks([]);
                  setSelectedPin(null);
                }}
                className="text-muted hover:text-bone underline underline-offset-4"
              >
                Clear strings
              </button>
            </div>

            <div className="relative h-[420px] sm:h-[450px] border border-line bg-[#14110d] overflow-hidden">
              <svg
                viewBox="0 0 100 100"
                preserveAspectRatio="none"
                className="absolute inset-0 w-full h-full pointer-events-none z-10"
              >
                {links.map((link, idx) => {
                  const a = getPin(link.from);
                  const b = getPin(link.to);
                  if (!a || !b) return null;
                  const midX = (a.x + b.x) / 2;
                  const midY = (a.y + b.y) / 2 + 4;
                  return (
                    <path
                      key={`${link.from}-${link.to}-${idx}`}
                      d={`M ${a.x} ${a.y} Q ${midX} ${midY} ${b.x} ${b.y}`}
                      stroke="#9b3426"
                      strokeWidth="0.6"
                      fill="none"
                      strokeOpacity="0.9"
                    />
                  );
                })}
              </svg>

              {ALL_PINS.map((pin) => {
                const isSelected = selectedPin === pin.id;
                const isSuspect = pin.id.startsWith("s");
                return (
                  <button
                    key={pin.id}
                    type="button"
                    onClick={() => handlePinClick(pin.id)}
                    style={{
                      left: `${pin.x}%`,
                      top: `${pin.y}%`,
                      transform: "translate(-50%, -50%)",
                    }}
                    className={`absolute z-20 w-[40%] sm:w-[34%] p-2 sm:p-2.5 text-left transition-colors border ${
                      isSelected
                        ? "border-ox bg-ox/25"
                        : isSuspect
                        ? "paper border-pen/25"
                        : "bg-ink-2 border-lamp/35 text-bone"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span
                        className={`font-mono text-[10px] sm:text-xs font-medium truncate ${
                          isSuspect && !isSelected ? "text-pen" : "text-bone"
                        }`}
                      >
                        {pin.label}
                      </span>
                      <span
                        className={`w-2 h-2 rounded-full shrink-0 ${
                          isSelected ? "bg-lamp" : "bg-ox"
                        }`}
                      />
                    </div>
                    <div
                      className={`font-mono text-[9px] sm:text-[10px] truncate mt-0.5 ${
                        isSuspect && !isSelected ? "text-pen/65" : "text-muted"
                      }`}
                    >
                      {pin.role}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* INTERCEPTED PHONE */}
          <div className="lg:col-span-5 flex justify-center">
            <div className="w-full max-w-sm border border-line bg-[#080807] p-4">
              <div className="flex items-center justify-between pb-3 border-b border-line font-mono text-[10px] text-muted">
                <span>KLR-04</span>
                <span>02:15 IST</span>
                <span className="text-ox">14%</span>
              </div>

              <div className="flex gap-4 py-3 border-b border-line overflow-x-auto font-mono text-[11px]">
                {CHAT_THREADS.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => {
                      audioManager.playTactile("click");
                      setActiveChatId(t.id);
                    }}
                    className={`shrink-0 transition-colors ${
                      activeChatId === t.id
                        ? "text-lamp underline underline-offset-4"
                        : "text-muted hover:text-bone"
                    }`}
                  >
                    {t.name}
                  </button>
                ))}
              </div>

              <div className="py-2.5 border-b border-line mb-3">
                <div className="font-mono text-xs text-bone">{activeChat.name}</div>
                <div className="font-mono text-[10px] text-muted">{activeChat.subtitle}</div>
              </div>

              <div className="space-y-3 min-h-[250px]">
                {activeChat.messages.map((msg, i) => (
                  <div
                    key={i}
                    className={`flex flex-col ${msg.incoming ? "items-start" : "items-end"}`}
                  >
                    <div
                      className={`max-w-[85%] px-3 py-2 text-sm leading-relaxed border ${
                        msg.deleted
                          ? "border-dashed border-ox/60 text-ox/90 italic font-mono text-[11px]"
                          : msg.incoming
                          ? "border-line bg-ink-2 text-bone/90"
                          : "border-lamp/30 bg-lamp/10 text-bone"
                      }`}
                    >
                      <div className="font-mono text-[9px] text-muted mb-0.5">
                        {msg.sender} · {msg.time}
                      </div>
                      {msg.text}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
