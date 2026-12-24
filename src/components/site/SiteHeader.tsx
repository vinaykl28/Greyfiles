"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, Moon, Sun, X } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { useTheme } from "@/context/ThemeContext";

export const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/cases", label: "The Archive" },
  { href: "/find-my-case", label: "Find My Case" },
  { href: "/upcoming", label: "Upcoming Cases" },
  { href: "/how-to-play", label: "How to Play" },
];

export function Wordmark({ className = "" }: { className?: string }) {
  return (
    <span
      className={`inline-flex items-center font-display text-[21px] font-medium uppercase tracking-[0.3em] text-ivory ${className}`}
    >
      <span className="sr-only">Greyfiles</span>
      <span aria-hidden="true" className="inline-flex items-center">
        <span>GRE</span>
        <svg
          width="17"
          height="23"
          viewBox="0 0 18 24"
          fill="none"
          className="-ml-[0.1em] mr-[0.18em] inline-block text-ivory"
        >
          <circle cx="9" cy="6.2" r="4.1" stroke="currentColor" strokeWidth="1.25" />
          <circle cx="9" cy="6.2" r="1.4" stroke="#641e2b" strokeWidth="1.15" />
          <line x1="9" y1="10.3" x2="9" y2="21.5" stroke="currentColor" strokeWidth="1.25" />
          <line x1="9" y1="17.5" x2="12.8" y2="17.5" stroke="currentColor" strokeWidth="1.25" />
          <line x1="9" y1="20.2" x2="11.8" y2="20.2" stroke="currentColor" strokeWidth="1.25" />
        </svg>
        <span>FILES</span>
      </span>
    </span>
  );
}

export function SiteHeader() {
  const pathname = usePathname();
  const { count, openBag } = useCart();
  const { theme, toggleTheme } = useTheme();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMenuOpen(false);
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const isHomeTop = pathname === "/" && !scrolled && !menuOpen;

  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[90] focus:bg-ivory focus:px-4 focus:py-2 focus:text-obsidian"
      >
        Skip to content
      </a>
      <header
        style={{ backgroundColor: isHomeTop ? "transparent" : "var(--gf-header-bg)" }}
        className={`fixed inset-x-0 top-0 z-50 h-[var(--header-h)] transition-colors duration-300 ${
          isHomeTop
            ? "border-b border-transparent"
            : "border-b border-hairline backdrop-blur-md"
        }`}
      >
        <div className="mx-auto flex h-full max-w-[1440px] items-center justify-between gap-4 px-5 sm:px-8 lg:px-12">
          <Link
            href="/"
            aria-label="Greyfiles home"
            onClick={() => setMenuOpen(false)}
            className="shrink-0"
          >
            <Wordmark />
          </Link>

          <nav aria-label="Primary" className="hidden items-center gap-7 lg:flex xl:gap-9">
            {NAV_LINKS.map((l) => {
              const active = isActive(l.href);
              return (
                <Link
                  key={l.href}
                  href={l.href}
                  aria-current={active ? "page" : undefined}
                  className={`relative py-1 text-[13px] tracking-[0.04em] transition-colors whitespace-nowrap ${
                    active ? "text-ivory font-medium" : "text-ivory/70 hover:text-ivory"
                  }`}
                >
                  {l.label}
                  {active && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 -bottom-0.5 h-px bg-burgundy"
                    />
                  )}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-1 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
              title={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
              className="flex h-10 w-10 items-center justify-center text-ivory/80 transition-colors hover:text-ivory"
            >
              {theme === "dark" ? (
                <Sun className="h-[18px] w-[18px]" strokeWidth={1.35} />
              ) : (
                <Moon className="h-[18px] w-[18px]" strokeWidth={1.35} />
              )}
            </button>

            <button
              type="button"
              onClick={openBag}
              aria-label={`Shopping bag, ${count} ${count === 1 ? "item" : "items"}`}
              className="flex h-10 items-center gap-2 px-2 text-[13px] tracking-[0.04em] text-ivory/85 transition-colors hover:text-ivory"
            >
              <span>Bag</span>
              <span
                className={`inline-flex h-5 min-w-5 items-center justify-center px-1 text-[11px] tabular-nums ${
                  count > 0
                    ? "bg-burgundy text-[#e9e4da]"
                    : "border border-hairline-strong text-silver"
                }`}
              >
                {count}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setMenuOpen((o) => !o)}
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
              className="flex h-10 w-10 items-center justify-center text-ivory lg:hidden"
            >
              {menuOpen ? (
                <X className="h-5 w-5" strokeWidth={1.3} />
              ) : (
                <Menu className="h-5 w-5" strokeWidth={1.3} />
              )}
            </button>
          </div>
        </div>
      </header>

      {menuOpen && (
        <div
          id="mobile-menu"
          className="fade-in fixed inset-x-0 bottom-0 top-[var(--header-h)] z-40 flex flex-col justify-between bg-obsidian px-5 pb-10 pt-6 sm:px-8 lg:hidden overflow-y-auto"
        >
          <nav aria-label="Mobile" className="flex flex-col">
            {NAV_LINKS.map((l) => {
              const active = isActive(l.href);
              return (
                <Link
                  key={l.href}
                  href={l.href}
                  onClick={() => setMenuOpen(false)}
                  aria-current={active ? "page" : undefined}
                  className={`headline border-b border-hairline py-4 text-3xl sm:text-4xl ${
                    active ? "text-accent-text" : "text-ivory"
                  }`}
                >
                  {l.label}
                </Link>
              );
            })}
            <Link
              href="/cart"
              onClick={() => setMenuOpen(false)}
              className="headline border-b border-hairline py-4 text-3xl sm:text-4xl text-ivory/85"
            >
              Shopping Bag ({count})
            </Link>
            <Link
              href="/about"
              onClick={() => setMenuOpen(false)}
              className="headline border-b border-hairline py-4 text-3xl sm:text-4xl text-ivory/85"
            >
              About Greyfiles
            </Link>
          </nav>
          <p className="eyebrow pt-6">The truth is never obvious.</p>
        </div>
      )}
    </>
  );
}
