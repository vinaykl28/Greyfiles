"use client";

import React, { useState } from "react";
import Link from "next/link";
import { KeyRound, Lock, Eye, FileText, Camera, Mail } from "lucide-react";
import { Container, SectionIntro } from "@/components/site/Layout";
import { ViewImage } from "@/components/site/ViewImage";
import { track } from "@/lib/track";

type ArchiveDocType = "document" | "photo" | "redacted" | "statement" | "envelope";

interface ArchiveDoc {
  id: string;
  type: ArchiveDocType;
  caseRef: string;
  caseSlug: string;
  title: string;
  classification: string;
  summary: string;
  excerpt: string;
  redactedLine?: { masked: string; revealed: string };
  image?: { src: string; alt: string; position: string; zoom: number };
}

const ARCHIVE_DOCS: ArchiveDoc[] = [
  {
    id: "doc-audit",
    type: "redacted",
    caseRef: "CASE 07/14 · EXHIBIT B",
    caseSlug: "the-blue-folder",
    title: "Project Kaveri Audit Memo",
    classification: "Redacted Extract",
    summary: "A contractor billing sheet recovered from Mira Saran’s desk before Room 412.",
    excerpt: "Discrepancy flagged in Phase-II contractor billing. Mira scheduled a 02:00 AM review in Room 412.",
    redactedLine: {
      masked: "[REDACTED — NIGHT DESK ACCESS LOG]",
      revealed: "Keycard #09 issued to Room 412 · 07m 14s corridor camera gap logged",
    },
  },
  {
    id: "doc-cctv",
    type: "photo",
    caseRef: "CASE 07/14 · CAM-04",
    caseSlug: "the-blue-folder",
    title: "Corridor East Still (02:04 IST)",
    classification: "Photograph Inspection",
    summary: "The final clear frame before Camera 04 dropped out for seven minutes and fourteen seconds.",
    excerpt: "Inspect the frame: the service corridor appears empty, yet the fire exit latch was later found unhooked.",
    image: {
      src: "/images/case-0714-box.jpg",
      alt: "Corridor CCTV stills from The Blue Folder",
      position: "80% 72%",
      zoom: 2.1,
    },
  },
  {
    id: "doc-statement",
    type: "statement",
    caseRef: "CASE 002/2025 · STATEMENT 03",
    caseSlug: "the-thirteenth-thread",
    title: "Caretaker’s Night Statement",
    classification: "Fictional Witness Statement",
    summary: "Recorded outside Devraj Hegde’s locked prayer room in Kallur, Karnataka.",
    excerpt: "“I counted twelve brass lamps every evening when I swept the threshold. Nobody told me a thirteenth was carried upstairs after ten.”",
  },
  {
    id: "doc-envelope",
    type: "envelope",
    caseRef: "CASE 002/2025 · SEALED PACKET",
    caseSlug: "the-thirteenth-thread",
    title: "Wax-Sealed Evidence Packet",
    classification: "Sealed Envelope",
    summary: "Each box contains sealed packets opened only at specific moments in the investigation.",
    excerpt: "Contents remain confidential until you break the wax seal at your table. No spoilers are ever published online.",
    image: {
      src: "/images/case-002-box.jpg",
      alt: "Wax-sealed burgundy envelope from The Thirteenth Thread",
      position: "80% 62%",
      zoom: 1.9,
    },
  },
];

function docIcon(type: ArchiveDocType) {
  switch (type) {
    case "photo":
      return Camera;
    case "redacted":
      return Eye;
    case "envelope":
      return Mail;
    default:
      return FileText;
  }
}

export function ClassifiedArchiveSection() {
  const [unlockedIds, setUnlockedIds] = useState<string[]>(["doc-audit"]);
  const [activeId, setActiveId] = useState<string>("doc-audit");
  const [revealedRedaction, setRevealedRedaction] = useState(false);

  const activeDoc = ARCHIVE_DOCS.find((d) => d.id === activeId) ?? ARCHIVE_DOCS[0];
  const isUnlocked = unlockedIds.includes(activeDoc.id);

  const handleSelect = (doc: ArchiveDoc) => {
    setActiveId(doc.id);
    setRevealedRedaction(false);
  };

  const handleUnlock = () => {
    if (!isUnlocked) {
      setUnlockedIds((prev) => [...prev, activeDoc.id]);
      track("archive_unlock", { docId: activeDoc.id });
    }
  };

  return (
    <section
      id="archive"
      aria-labelledby="archive-title"
      className="border-t border-hairline bg-obsidian-2 py-28 sm:py-36"
    >
      <Container>
        <SectionIntro
          eyebrow="The Classified Archive"
          title={<span id="archive-title">Turn the key. Read the preview.</span>}
          lede="Selected spoiler-free documents from our open case files. Unlock an exhibit to inspect its tone, redactions, and detail."
        />

        <div className="mt-16 grid gap-10 lg:grid-cols-12 lg:gap-14">
          {/* Document index */}
          <div className="lg:col-span-5">
            <ul className="divide-y divide-hairline border-y border-hairline">
              {ARCHIVE_DOCS.map((doc) => {
                const selected = doc.id === activeDoc.id;
                const unlocked = unlockedIds.includes(doc.id);
                const Icon = docIcon(doc.type);
                return (
                  <li key={doc.id}>
                    <button
                      type="button"
                      onClick={() => handleSelect(doc)}
                      aria-current={selected ? "true" : undefined}
                      className={`flex w-full items-start justify-between gap-4 py-5 text-left transition-colors ${
                        selected ? "text-ivory" : "text-ivory/65 hover:text-ivory"
                      }`}
                    >
                      <div className="space-y-1.5">
                        <p className="eyebrow text-[10px]">{doc.caseRef}</p>
                        <p className="headline text-2xl">{doc.title}</p>
                        <p className="text-xs text-silver">{doc.classification}</p>
                      </div>
                      <span className="mt-1 flex items-center gap-2 text-xs text-silver">
                        <Icon className="h-4 w-4" strokeWidth={1.3} />
                        {unlocked ? (
                          <KeyRound className="h-3.5 w-3.5 text-accent-text" strokeWidth={1.5} />
                        ) : (
                          <Lock className="h-3.5 w-3.5" strokeWidth={1.3} />
                        )}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Document viewer */}
          <div className="lg:col-span-7">
            <div className="border border-hairline bg-obsidian p-7 sm:p-10">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-hairline pb-4">
                <span className="eyebrow">{activeDoc.caseRef}</span>
                <span className="meta">{activeDoc.classification}</span>
              </div>

              {!isUnlocked ? (
                <div className="py-14 text-center space-y-6">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-hairline-strong text-ivory/80">
                    <Lock className="h-5 w-5" strokeWidth={1.25} />
                  </div>
                  <div className="space-y-2 max-w-md mx-auto">
                    <h3 className="headline text-3xl">{activeDoc.title}</h3>
                    <p className="text-sm text-silver">{activeDoc.summary}</p>
                  </div>
                  <button
                    type="button"
                    onClick={handleUnlock}
                    className="btn btn-buy"
                  >
                    <KeyRound className="h-4 w-4" strokeWidth={1.4} />
                    Turn key to unseal preview
                  </button>
                </div>
              ) : (
                <div className="fade-in pt-6 space-y-6">
                  <div>
                    <h3 className="headline text-3xl sm:text-4xl">{activeDoc.title}</h3>
                    <p className="mt-2 text-sm text-silver">{activeDoc.summary}</p>
                  </div>

                  {activeDoc.image && (
                    <div className="img-frame relative aspect-[16/10] border border-hairline">
                      <ViewImage
                        view={activeDoc.image}
                        sizes="(min-width: 1024px) 52vw, 100vw"
                      />
                    </div>
                  )}

                  <div className="bg-paper p-6 sm:p-7 text-paper-ink border border-hairline space-y-4">
                    <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-burgundy">
                      Spoiler-free archive extract
                    </p>
                    <p className="font-display text-2xl leading-snug text-paper-ink">
                      {activeDoc.excerpt}
                    </p>

                    {activeDoc.redactedLine && (
                      <div className="border-t border-paper-ink/15 pt-4 space-y-3">
                        <div className="bg-[#141414] px-4 py-3 text-xs tracking-[0.06em] text-[#e9e4da]">
                          {revealedRedaction
                            ? activeDoc.redactedLine.revealed
                            : activeDoc.redactedLine.masked}
                        </div>
                        <button
                          type="button"
                          onClick={() => setRevealedRedaction((r) => !r)}
                          className="text-xs font-medium uppercase tracking-[0.16em] text-burgundy underline underline-offset-4"
                        >
                          {revealedRedaction ? "Mask redaction" : "Inspect unredacted preview"}
                        </button>
                      </div>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                    <span className="text-xs text-silver">
                      Full physical documents are sealed inside the box.
                    </span>
                    <Link
                      href={`/cases/${activeDoc.caseSlug}`}
                      className="link-quiet text-sm text-ivory"
                    >
                      View full case file
                    </Link>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
