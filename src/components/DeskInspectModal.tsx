"use client";

import React, { useRef, useState } from "react";
import { RotateCw, X } from "lucide-react";
import type { DeskObjectId } from "./OpeningDesk3D";
import { audioManager } from "@/lib/audio";

interface DeskInspectModalProps {
  objectId: DeskObjectId;
  onClose: () => void;
  onNavigate: (sectionId: string) => void;
}

const DESK_ITEMS: Record<
  DeskObjectId,
  {
    code: string;
    title: string;
    frontNote: string;
    backNote: string;
    backStamp: string;
    targetSection: string;
    ctaLabel: string;
  }
> = {
  folder: {
    code: "Exhibit A • Case 002/2025",
    title: "The Thirteenth Thread",
    frontNote:
      "Manila dossier recovered from Kallur, Karnataka. Devraj Hegde (58) found in his locked prayer room amid 13 brass lamps.",
    backNote:
      "Inside the physical box: 5 suspect dossiers, prayer room blueprint, forensic and ledger documents, and sealed evidence envelopes.",
    backStamp: "KALLUR, KA",
    targetSection: "thirteenth-thread",
    ctaLabel: "Enter the prayer room →",
  },
  phone: {
    code: "Exhibit B • Intercepted Line",
    title: "Suspect Chats & Mini Case",
    frontNote:
      "Recovered landline & chat backups. Last outgoing call logged at 02:14 IST—three minutes before the power tripped.",
    backNote:
      "Routing log: Tower KLR-04. Also contains a free 3-minute training file for new investigators.",
    backStamp: "KLR-04",
    targetSection: "suspects",
    ctaLabel: "Open pinboard & phone →",
  },
  photo: {
    code: "Exhibit C • Case 07/14",
    title: "The Blue Folder",
    frontNote:
      "Polaroid from Hotel Harbour, Room 412. Mira Saran was auditing a coastal project's accounts. The blue folder vanished.",
    backNote:
      "Handwritten on back: 'Check CAM-04 between 02:04 and 02:11. Use the UV torch on the redacted audit sheet.'",
    backStamp: "07m 14s GAP",
    targetSection: "blue-folder",
    ctaLabel: "Open hotel CCTV console →",
  },
  map: {
    code: "Exhibit D • Custody & Vault",
    title: "Evidence Sign-Out & Case 003",
    frontNote:
      "A field map with red thread pinned between two cities. Every pin is a case box waiting to be opened on a real table.",
    backNote:
      "Archive dispatch: Ships across India. Sign out Case 002/2025, Case 07/14, or get first word on Case 003.",
    backStamp: "FORM GF-19",
    targetSection: "checkout",
    ctaLabel: "Go to sign-out ledger →",
  },
};

export function DeskInspectModal({
  objectId,
  onClose,
  onNavigate,
}: DeskInspectModalProps) {
  const item = DESK_ITEMS[objectId];
  const [flipped, setFlipped] = useState(false);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const dragRef = useRef<{
    dragging: boolean;
    startX: number;
    startY: number;
    origX: number;
    origY: number;
  }>({ dragging: false, startX: 0, startY: 0, origX: 0, origY: 0 });

  const handlePointerDown = (e: React.PointerEvent) => {
    if ((e.target as HTMLElement).closest("button")) return;
    dragRef.current = {
      dragging: true,
      startX: e.clientX,
      startY: e.clientY,
      origX: offset.x,
      origY: offset.y,
    };
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!dragRef.current.dragging) return;
    setOffset({
      x: dragRef.current.origX + (e.clientX - dragRef.current.startX),
      y: dragRef.current.origY + (e.clientY - dragRef.current.startY),
    });
  };

  const handlePointerUp = () => {
    dragRef.current.dragging = false;
  };

  const handleFlip = () => {
    audioManager.playTactile("paper");
    setFlipped((f) => !f);
  };

  return (
    <div
      style={{ transform: `translate3d(${offset.x}px, ${offset.y}px, 0)` }}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      className="relative z-30 mx-auto my-auto max-w-md w-[92%] select-none touch-none cursor-grab active:cursor-grabbing"
    >
      <div className="paper p-6 sm:p-7 border border-pen/20">
        <div className="flex items-center justify-between border-b border-pen/15 pb-3 mb-4">
          <span className="font-mono text-[11px] text-pen/65">{item.code}</span>
          <div className="flex items-center gap-3">
            <span className="hidden sm:inline font-mono text-[10px] text-pen/45">
              drag
            </span>
            <button
              type="button"
              onClick={() => {
                audioManager.playTactile("click");
                onClose();
              }}
              aria-label="Close object"
              className="text-pen/55 hover:text-pen p-0.5"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {!flipped ? (
          <div className="mb-6">
            <h2 className="font-serif text-3xl text-pen mb-2">{item.title}</h2>
            <p className="text-[16px] text-pen/80 leading-relaxed">
              {item.frontNote}
            </p>
          </div>
        ) : (
          <div className="paper-2 border border-dashed border-pen/25 p-4 mb-6 relative">
            <div className="flex items-center justify-between mb-2">
              <span className="font-mono text-[10px] tracking-[0.16em] text-pen/60 uppercase">
                Reverse Side
              </span>
              <span className="stamp text-ox text-[9px]">{item.backStamp}</span>
            </div>
            <p className="font-mono text-xs text-pen/85 leading-relaxed">
              {item.backNote}
            </p>
          </div>
        )}

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-3 border-t border-pen/15">
          <button
            type="button"
            onClick={handleFlip}
            className="inline-flex items-center justify-center gap-1.5 font-mono text-xs text-pen/75 hover:text-pen"
          >
            <RotateCw className="w-3.5 h-3.5" />
            {flipped ? "Flip to front" : "Flip object"}
          </button>

          <button
            type="button"
            onClick={() => {
              audioManager.playTactile("click");
              onNavigate(item.targetSection);
            }}
            className="bg-pen text-paper font-mono text-xs px-4 py-2.5 hover:bg-ox transition-colors"
          >
            {item.ctaLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
