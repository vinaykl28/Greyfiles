"use client";

import React, { Suspense, useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { Phone, RefreshCw, ShoppingBag } from "lucide-react";
import { GreyfilesCrest } from "./GreyfilesCrest";
import { audioManager } from "@/lib/audio";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import type { DeskObjectId } from "./OpeningDesk3D";
import { DeskInspectModal } from "./DeskInspectModal";
import { ShopCasesSection } from "./ShopCasesSection";
import { CaseMatchmaker } from "./CaseMatchmaker";
import { CartDrawer, type CartItem } from "./CartDrawer";
import { AboutAndHelpSection } from "./AboutAndHelpSection";
import { CaseProgress } from "./CaseProgress";
import { initInvestigation, markFound, useInvestigation } from "@/lib/investigation";
import { track } from "@/lib/track";
import { pickFreshLead, VISIT_LEADS, type VisitLead } from "@/lib/freshLead";
import { getProduct, formatINR } from "@/content/catalog";
import { ThirteenthThreadSection } from "./ThirteenthThreadSection";
import { BlueFolderSection } from "./BlueFolderSection";
import { SuspectsSection } from "./SuspectsSection";
import { MiniCaseSection } from "./MiniCaseSection";
import { Case003WaitlistSection } from "./Case003WaitlistSection";
import {
  EvidenceCheckoutSection,
  type CheckoutProductId,
} from "./EvidenceCheckoutSection";

const OpeningDesk3D = dynamic(() => import("./OpeningDesk3D"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full flex items-center justify-center bg-ink">
      <div className="label">Illuminating desk…</div>
    </div>
  ),
});

const TIPOFF_LINES = [
  { atMs: 150, text: "Receiver clicks. Static hums on a Kallur trunk line." },
  { atMs: 800, text: "“You’re on the line? Good. Don’t write my name down.”" },
  { atMs: 2200, text: "“Devraj Hegde’s prayer room. Thirteen lamps were lit, not twelve.”" },
  { atMs: 3900, text: "“Look at the desk. Check the ash before dawn.”" },
  { atMs: 5250, text: "[ line disconnected ]" },
];

export function OpeningScene() {
  const reducedMotion = useReducedMotion();
  const [isMuted, setIsMuted] = useState(false);
  const [lightsOn] = useState(true);
  const [selectedObject, setSelectedObject] = useState<DeskObjectId | null>(null);
  const [blacklight, setBlacklight] = useState(false);
  const [bagToast, setBagToast] = useState<string | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [cartItems, setCartItems] = useState<CartItem[]>([
    { productId: "case-002", qty: 1 },
  ]);
  const [checkoutProductId, setCheckoutProductId] =
    useState<CheckoutProductId>("case-002");

  // Optional non-blocking 2:14 AM tip-off call player
  const [tipoffActive, setTipoffActive] = useState(false);
  const [visibleLines, setVisibleLines] = useState(0);

  // Fresh lead on every visit
  const [lead, setLead] = useState<VisitLead>(VISIT_LEADS[0]);

  const timersRef = useRef<number[]>([]);
  const investigation = useInvestigation();
  const isReturning = investigation.visits > 1;
  const [showSticky, setShowSticky] = useState(false);
  const stickyProduct = getProduct(checkoutProductId);

  useEffect(() => {
    initInvestigation();
    const id = window.setTimeout(() => {
      setLead(pickFreshLead());
    }, 0);
    return () => window.clearTimeout(id);
  }, []);

  // Surprise: leave the tab and the case calls you back
  useEffect(() => {
    const original = document.title;
    const onVisibility = () => {
      document.title = document.hidden ? "(1) Missed call • GREYFILES" : original;
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      document.title = original;
    };
  }, []);

  // Sticky mobile CTA: visible after hero, hidden once checkout is on screen
  useEffect(() => {
    let checkoutVisible = false;
    const checkoutEl = document.getElementById("checkout");
    const update = () =>
      setShowSticky(window.scrollY > window.innerHeight * 0.85 && !checkoutVisible);
    const io = checkoutEl
      ? new IntersectionObserver(
          ([entry]) => {
            checkoutVisible = entry.isIntersecting;
            update();
          },
          { threshold: 0.05 }
        )
      : null;
    if (checkoutEl && io) io.observe(checkoutEl);
    window.addEventListener("scroll", update, { passive: true });
    return () => {
      window.removeEventListener("scroll", update);
      io?.disconnect();
    };
  }, []);

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  }, []);

  useEffect(() => {
    return () => {
      clearTimers();
      audioManager.stopAll();
    };
  }, [clearTimers]);

  // Keyboard shortcut 'U' for surprise Archive UV Blacklight mode
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        (e.key === "u" || e.key === "U") &&
        !(e.target instanceof HTMLInputElement) &&
        !(e.target instanceof HTMLTextAreaElement)
      ) {
        setBlacklight((b) => !b);
        audioManager.playTactile("click");
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const handlePlayTipoff = () => {
    clearTimers();
    markFound("call");
    track("call_answered", { returning: isReturning });
    setTipoffActive(true);
    setVisibleLines(0);
    audioManager.startRoomTone();

    TIPOFF_LINES.forEach((line, idx) => {
      const id = window.setTimeout(() => {
        setVisibleLines(idx + 1);
      }, line.atMs);
      timersRef.current.push(id);
    });

    audioManager.playTipoff(() => {
      const doneId = window.setTimeout(() => {
        setTipoffActive(false);
      }, 1500);
      timersRef.current.push(doneId);
    });
  };

  const handleToggleMute = () => {
    const next = !isMuted;
    setIsMuted(next);
    audioManager.setMuted(next);
  };

  const scrollToSection = (sectionId: string) => {
    setSelectedObject(null);
    if (sectionId === "top") {
      window.scrollTo({ top: 0, behavior: reducedMotion ? "auto" : "smooth" });
      return;
    }
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth" });
    }
  };

  const handleSelectCaseForCheckout = (caseId: CheckoutProductId) => {
    setCheckoutProductId(caseId);
    setCartItems((prev) => {
      const existing = prev.find((i) => i.productId === caseId);
      if (existing) {
        return prev.map((i) =>
          i.productId === caseId ? { ...i, qty: i.qty + 1 } : i
        );
      }
      return [...prev, { productId: caseId, qty: 1 }];
    });
    const picked = getProduct(caseId);
    setBagToast(`${picked.title} (${formatINR(picked.price)})`);
  };

  const handleUpdateCartQty = (productId: CheckoutProductId, delta: number) => {
    setCartItems((prev) =>
      prev
        .map((i) =>
          i.productId === productId ? { ...i, qty: i.qty + delta } : i
        )
        .filter((i) => i.qty > 0)
    );
  };

  const handleRemoveCartItem = (productId: CheckoutProductId) => {
    setCartItems((prev) => prev.filter((i) => i.productId !== productId));
  };

  const totalBagCount = cartItems.reduce((sum, i) => sum + i.qty, 0);

  return (
    <div
      className={`relative min-h-[100dvh] w-full bg-ink text-bone ${
        blacklight ? "ring-1 ring-inset ring-uv/35" : ""
      }`}
    >
      {/* Subtle film grain */}
      <div className="pointer-events-none fixed inset-0 grain z-10" />

      {/* Surprise UV Blacklight Overlay */}
      {blacklight && (
        <div className="pointer-events-none fixed inset-0 z-40 bg-uv/5 mix-blend-screen">
          <div className="fixed bottom-4 right-4 border border-uv/35 bg-ink/95 px-3 py-1.5 font-mono text-[10px] tracking-[0.14em] text-uv">
            UV active • check redactions &amp; margins
          </div>
        </div>
      )}

      {/* Announcement Strip */}
      <div className="relative z-40 bg-lamp text-ink text-center py-1.5 px-4 font-mono text-[11px] font-medium tracking-wide">
        Free tracked India shipping on ₹1,999+ · Razorpay UPI, Cards &amp; Netbanking
      </div>

      {/* Highlighted Storefront Header */}
      <header className="sticky top-0 z-40 flex items-center justify-between px-4 sm:px-10 py-3.5 bg-ink/95 backdrop-blur-md border-b border-lamp/30 shadow-[0_6px_30px_rgba(0,0,0,0.45)]">
        <div className="flex items-center gap-8">
          <button
            type="button"
            onClick={() => scrollToSection("top")}
            className="text-left"
          >
            <GreyfilesCrest size={28} />
          </button>

          <nav
            aria-label="Primary"
            className="hidden lg:flex items-center gap-6 font-mono text-xs text-bone/80"
          >
            <button
              type="button"
              onClick={() => scrollToSection("shop")}
              className="hover:text-lamp transition-colors font-medium"
            >
              Shop Cases
            </button>
            <button
              type="button"
              onClick={() => scrollToSection("matcher")}
              className="hover:text-lamp transition-colors"
            >
              Case Matcher
            </button>
            <button
              type="button"
              onClick={() => scrollToSection("mini-case")}
              className="hover:text-lamp transition-colors"
            >
              3-Min Challenge
            </button>
            <button
              type="button"
              onClick={() => scrollToSection("how-to-play")}
              className="hover:text-lamp transition-colors"
            >
              How to Play
            </button>
            <button
              type="button"
              onClick={() => scrollToSection("about")}
              className="hover:text-lamp transition-colors"
            >
              About
            </button>
            <button
              type="button"
              onClick={() => scrollToSection("faq")}
              className="hover:text-lamp transition-colors"
            >
              Help
            </button>
          </nav>
        </div>

        <div className="flex items-center gap-3 sm:gap-4 font-mono text-xs">
          <CaseProgress onNavigate={scrollToSection} />

          <button
            type="button"
            onClick={() => {
              audioManager.playTactile("click");
              setBlacklight((b) => !b);
            }}
            title="Toggle UV blacklight (Shortcut: U)"
            className={`hidden sm:inline transition-colors ${
              blacklight
                ? "text-uv underline underline-offset-4"
                : "text-muted hover:text-bone"
            }`}
          >
            UV
          </button>

          <button
            type="button"
            onClick={handleToggleMute}
            aria-label={isMuted ? "Unmute audio" : "Mute audio"}
            className="text-muted hover:text-bone transition-colors hidden sm:inline"
          >
            {isMuted ? "Muted" : "Sound"}
          </button>

          <button
            type="button"
            onClick={() => {
              audioManager.playTactile("click");
              setCartOpen(true);
            }}
            className="inline-flex items-center gap-2 bg-lamp text-ink hover:bg-bone font-mono text-xs font-medium px-3.5 py-2 transition-colors"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span>Bag ({totalBagCount})</span>
          </button>
        </div>
      </header>

      <main className="relative z-20">
        {/* HERO: FRESH DISPATCH + 3D DETECTIVE DESK */}
        <section
          aria-label="Detective Desk Storefront"
          className="relative min-h-[82dvh] flex flex-col justify-between overflow-hidden"
        >
          <div className="absolute inset-0 z-0">
            <Suspense
              fallback={
                <div className="w-full h-full flex items-center justify-center bg-ink">
                  <span className="label">Illuminating desk…</span>
                </div>
              }
            >
              <OpeningDesk3D
                lightsOn={lightsOn}
                reducedMotion={reducedMotion}
                onSelectObject={(id) => {
                  audioManager.playTactile("paper");
                  track("desk_object_opened", { id, via: "3d" });
                  setSelectedObject(id);
                }}
              />
            </Suspense>
          </div>

          {/* Top Hero Content */}
          <div className="relative z-10 px-5 sm:px-10 pt-8 sm:pt-12 pb-6 bg-gradient-to-b from-ink via-ink/75 to-transparent">
            <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6 items-end">
              <div className="lg:col-span-7">
                <div className="inline-flex items-center gap-2 font-mono text-[11px] tracking-[0.18em] text-lamp uppercase mb-3">
                  <span>
                    {isReturning
                      ? `Welcome back, ${investigation.investigatorId} · ${investigation.found.length}/6 clues`
                      : "Physical detective board games · India"}
                  </span>
                </div>
                <h1 className="font-serif font-light text-4xl sm:text-6xl text-bone leading-[1.03] tracking-[-0.02em]">
                  Ditch Netflix tonight. Solve a murder on your table.
                </h1>
                <p className="mt-3 text-base sm:text-lg text-bone/75 max-w-xl leading-relaxed">
                  Real printed dossiers, wax seals &amp; zero spoilers. Built for
                  solo nights, date nights &amp; 3 AM friend-group chaos.
                </p>

                <div className="mt-6 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => scrollToSection("shop")}
                    className="bg-lamp text-ink hover:bg-bone font-mono text-xs font-medium tracking-[0.14em] uppercase px-6 py-3.5 transition-colors shadow-[0_8px_30px_rgba(217,154,62,0.28)]"
                  >
                    Shop Case Files ↓
                  </button>
                  <button
                    type="button"
                    onClick={() => scrollToSection("matcher")}
                    className="border border-bone/70 bg-ink/85 text-bone hover:bg-bone hover:text-ink font-mono text-xs tracking-[0.14em] uppercase px-5 py-3.5 transition-colors"
                  >
                    Find Your Case (30 sec)
                  </button>
                  <button
                    type="button"
                    onClick={handlePlayTipoff}
                    className="inline-flex items-center gap-1.5 font-mono text-xs text-lamp hover:text-bone underline underline-offset-4 px-2 py-2"
                  >
                    <Phone className="w-3.5 h-3.5" />
                    {tipoffActive ? "Playing 2:14 AM Call…" : "Hear 2:14 AM Tip-Off"}
                  </button>
                </div>
              </div>

              {/* Fresh-on-every-visit Lead Card */}
              <div className="lg:col-span-5">
                <div className="border border-line bg-ink/90 backdrop-blur-md p-4 sm:p-5 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[10px] tracking-[0.16em] text-lamp uppercase">
                      {lead.tag}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        audioManager.playTactile("paper");
                        setLead((prev) => pickFreshLead(prev.id));
                      }}
                      title="Draw a fresh lead"
                      className="inline-flex items-center gap-1 font-mono text-[10px] text-muted hover:text-bone"
                    >
                      <RefreshCw className="w-3 h-3" />
                      New lead
                    </button>
                  </div>
                  <div className="font-serif text-xl text-bone leading-snug">
                    {lead.headline}
                  </div>
                  <p className="text-xs sm:text-sm text-bone/70 leading-relaxed">
                    {lead.note}
                  </p>
                  <button
                    type="button"
                    onClick={() => scrollToSection(lead.sectionId)}
                    className="font-mono text-[11px] text-lamp hover:text-bone underline underline-offset-4"
                  >
                    Open this lead →
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Non-blocking Tip-Off Subtitle Overlay when user clicks "Hear 2:14 AM Tip-Off" */}
          {tipoffActive && (
            <div className="relative z-30 mx-auto max-w-lg w-[92%] border border-ox/60 bg-ink/95 p-5 shadow-2xl">
              <div className="flex items-center justify-between font-mono text-[10px] text-ox mb-3">
                <span>● KALLUR EXCHANGE · 02:14 IST</span>
                <button
                  type="button"
                  onClick={() => {
                    audioManager.stopTipoff();
                    setTipoffActive(false);
                  }}
                  className="text-muted hover:text-bone"
                >
                  Close ✕
                </button>
              </div>
              <div className="space-y-2">
                {TIPOFF_LINES.slice(0, visibleLines).map((line, i) => (
                  <p
                    key={i}
                    className={`subtitle-in ${
                      i === 0 || i === TIPOFF_LINES.length - 1
                        ? "font-mono text-[11px] text-muted"
                        : "font-serif text-lg text-bone"
                    }`}
                  >
                    {line.text}
                  </p>
                ))}
              </div>
            </div>
          )}

          {selectedObject && !tipoffActive && (
            <DeskInspectModal
              objectId={selectedObject}
              onClose={() => setSelectedObject(null)}
              onNavigate={scrollToSection}
            />
          )}

          {/* Bottom Desk Dock */}
          <div className="relative z-10 px-5 sm:px-10 pb-5 pt-6 bg-gradient-to-t from-ink via-ink/85 to-transparent">
            <div className="max-w-4xl mx-auto grid grid-cols-2 sm:grid-cols-4 border-t border-b border-line divide-x divide-line bg-ink/60 backdrop-blur-sm">
              {(
                [
                  { id: "folder", label: "Folder", sub: "Case 002/2025" },
                  { id: "phone", label: "Phone", sub: "Chats & pinboard" },
                  { id: "photo", label: "Photo", sub: "Case 07/14 CCTV" },
                  { id: "map", label: "Map", sub: "Sign-out ledger" },
                ] as const
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    audioManager.playTactile("paper");
                    track("desk_object_opened", { id: item.id, via: "dock" });
                    setSelectedObject(item.id);
                  }}
                  className={`px-3 py-3 text-left transition-colors ${
                    selectedObject === item.id
                      ? "bg-bone/10 text-bone"
                      : "text-bone/80 hover:bg-bone/5"
                  }`}
                >
                  <div className="font-mono text-[11px] text-lamp">{item.label}</div>
                  <div className="font-serif text-sm text-bone/75 mt-0.5">
                    {item.sub}
                  </div>
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* 1. SHOPPABLE CASE GRID */}
        <ShopCasesSection
          onAddToBag={handleSelectCaseForCheckout}
          onInspectCase={scrollToSection}
        />

        {/* 2. CASE MATCHER */}
        <CaseMatchmaker
          onSelectForBag={handleSelectCaseForCheckout}
          onInspectCase={scrollToSection}
        />

        {/* 3. THE THIRTEENTH THREAD */}
        <ThirteenthThreadSection
          onSelectCaseForCheckout={handleSelectCaseForCheckout}
        />

        {/* 4. THE BLUE FOLDER */}
        <BlueFolderSection
          onSelectCaseForCheckout={handleSelectCaseForCheckout}
        />

        {/* 5. SUSPECTS PINBOARD & INTERCEPTED PHONE */}
        <SuspectsSection />

        {/* 6. 3-MINUTE FREE MINI CASE */}
        <MiniCaseSection />

        {/* 7. CASE 003 LOCKED + WAITLIST */}
        <Case003WaitlistSection />

        {/* 8. HOW TO PLAY, ABOUT US & FAQ */}
        <AboutAndHelpSection />

        {/* 9. EVIDENCE SIGN-OUT CHECKOUT (RAZORPAY TEST MODE) */}
        <EvidenceCheckoutSection
          selectedProductId={checkoutProductId}
          onSelectProductId={setCheckoutProductId}
        />

        {/* FOOTER */}
        <footer className="border-t border-line bg-ink py-14 px-5 sm:px-10">
          <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
            <div className="md:col-span-5 space-y-3">
              <GreyfilesCrest size={26} />
              <p className="text-sm text-muted max-w-xs leading-relaxed">
                Physical detective case files crafted in India. Real paper,
                wax seals, and zero spoilers online.
              </p>
            </div>

            <div className="md:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-6 font-mono text-xs">
              <div className="space-y-2">
                <div className="text-lamp uppercase text-[10px]">Cases</div>
                <button type="button" onClick={() => scrollToSection("shop")} className="block text-muted hover:text-bone">Shop All Cases</button>
                <button type="button" onClick={() => scrollToSection("matcher")} className="block text-muted hover:text-bone">Case Matcher</button>
                <button type="button" onClick={() => scrollToSection("thirteenth-thread")} className="block text-muted hover:text-bone">The Thirteenth Thread</button>
                <button type="button" onClick={() => scrollToSection("blue-folder")} className="block text-muted hover:text-bone">The Blue Folder</button>
                <button type="button" onClick={() => scrollToSection("case-003")} className="block text-muted hover:text-bone">The Silk Thread</button>
              </div>
              <div className="space-y-2">
                <div className="text-lamp uppercase text-[10px]">Explore</div>
                <button type="button" onClick={() => scrollToSection("how-to-play")} className="block text-muted hover:text-bone">How to Play</button>
                <button type="button" onClick={() => scrollToSection("mini-case")} className="block text-muted hover:text-bone">3-Min Mini Case</button>
                <button type="button" onClick={() => scrollToSection("about")} className="block text-muted hover:text-bone">About Us</button>
                <button type="button" onClick={() => scrollToSection("faq")} className="block text-muted hover:text-bone">Help &amp; FAQ</button>
              </div>
              <div className="space-y-2">
                <div className="text-lamp uppercase text-[10px]">Support</div>
                <a href="mailto:support@greyfiles.in" className="block text-muted hover:text-bone">support@greyfiles.in</a>
                <button type="button" onClick={() => scrollToSection("checkout")} className="block text-muted hover:text-bone">Order Checkout</button>
                <div className="text-[10px] text-faint pt-2">All characters &amp; events are fictional.</div>
              </div>
            </div>
          </div>
        </footer>

        <CartDrawer
          open={cartOpen}
          items={cartItems}
          onClose={() => setCartOpen(false)}
          onUpdateQty={handleUpdateCartQty}
          onRemove={handleRemoveCartItem}
          onCheckout={() => {
            setCartOpen(false);
            if (cartItems[0]) setCheckoutProductId(cartItems[0].productId);
            scrollToSection("checkout");
          }}
        />

        {/* Popping Evidence Bag Toast when a case is added */}
        {bagToast && (
          <div className="fixed top-24 right-4 z-50 paper border border-pen/25 p-4 max-w-xs shadow-2xl subtitle-in">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="font-mono text-[10px] text-ox uppercase tracking-widest">
                  Added to Evidence Bag
                </div>
                <div className="font-serif text-lg text-pen mt-0.5">
                  {bagToast}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setBagToast(null)}
                aria-label="Dismiss"
                className="font-mono text-xs text-pen/55 hover:text-pen"
              >
                ✕
              </button>
            </div>
            <div className="mt-3 flex gap-2">
              <button
                type="button"
                onClick={() => {
                  setBagToast(null);
                  setCartOpen(true);
                }}
                className="flex-1 border border-pen/35 text-pen hover:border-pen font-mono text-[11px] uppercase py-2 transition-colors"
              >
                View Bag ({totalBagCount})
              </button>
              <button
                type="button"
                onClick={() => {
                  setBagToast(null);
                  scrollToSection("checkout");
                }}
                className="flex-1 bg-pen text-paper hover:bg-ox font-mono text-[11px] uppercase py-2 transition-colors"
              >
                Checkout →
              </button>
            </div>
          </div>
        )}

        {/* Sticky conversion bar — one tap from anywhere to checkout */}
        <div
          aria-hidden={!showSticky}
          className={`fixed inset-x-0 bottom-0 z-40 px-4 pb-3 transition-transform duration-300 ${
            showSticky ? "translate-y-0" : "translate-y-[120%]"
          }`}
        >
          <div className="max-w-xl mx-auto flex items-center justify-between gap-4 border border-lamp/50 bg-ink/95 backdrop-blur-md px-4 py-3 shadow-[0_12px_40px_rgba(0,0,0,0.8)]">
            <div className="min-w-0">
              <div className="font-mono text-[10px] text-lamp truncate">
                EVIDENCE BAG · {stickyProduct.code}
              </div>
              <div className="font-serif text-sm text-bone truncate">
                {stickyProduct.title} — {stickyProduct.hook}
              </div>
            </div>
            <button
              type="button"
              tabIndex={showSticky ? 0 : -1}
              onClick={() => {
                track("sticky_cta_click", { product: stickyProduct.id });
                scrollToSection("checkout");
              }}
              className="shrink-0 bg-lamp text-ink hover:bg-bone font-mono text-xs font-medium px-4 py-2.5 transition-colors"
            >
              Sign out · {formatINR(stickyProduct.price)} →
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}
