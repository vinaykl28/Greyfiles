"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, Moon, ShoppingBag, Sun, X } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { useTheme } from "@/context/ThemeContext";

export const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/cases", label: "Archive" },
  { href: "/find-my-case", label: "Find My Case" },
  { href: "/upcoming", label: "Upcoming" },
  { href: "/how-to-play", label: "How to Play" },
  { href: "/about", label: "About" },
];

export function Wordmark({ className = "" }: { className?: string }) {
  return (
    <span
      className={`inline-flex items-center font-display text-[22px] sm:text-[25px] font-semibold uppercase tracking-[0.24em] text-ivory ${className}`}
    >
      <span className="sr-only">Greyfiles</span>
      <span aria-hidden="true" className="inline-flex items-center">
        <span>GRE</span>
        <svg
          width="22"
          height="26"
          viewBox="0 0 22 26"
          fill="none"
          className="-ml-[0.06em] mr-[0.16em] inline-block text-ivory"
        >
          <line x1="1.8" y1="3.5" x2="7.2" y2="3.5" stroke="currentColor" strokeWidth="2.1" strokeLinecap="square" />
          <line x1="14.8" y1="3.5" x2="20.2" y2="3.5" stroke="currentColor" strokeWidth="2.1" strokeLinecap="square" />
          <path d="M4.5 3.5 L11 12.8 L17.5 3.5" stroke="currentColor" strokeWidth="2.25" strokeLinecap="square" strokeLinejoin="miter" />
          <circle cx="11" cy="6.4" r="2.2" fill="#641e2b" />
          <path d="M10.1 7.6 L11.9 7.6 L12.3 10.2 L9.7 10.2 Z" fill="#641e2b" />
          <rect x="8.8" y="11.8" width="4.4" height="2" rx="0.5" fill="currentColor" />
          <line x1="11" y1="13.8" x2="11" y2="23" stroke="currentColor" strokeWidth="2.3" strokeLinecap="square" />
          <line x1="11" y1="18.6" x2="16.5" y2="18.6" stroke="currentColor" strokeWidth="2.1" strokeLinecap="square" />
          <line x1="11" y1="22" x2="15" y2="22" stroke="currentColor" strokeWidth="2.1" strokeLinecap="square" />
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
        <div className="mx-auto grid h-full max-w-[1440px] grid-cols-[1fr_auto_1fr] items-center gap-4 px-5 sm:px-8 lg:px-12">
          {/* Left: Desktop Nav / Mobile Menu Button */}
          <div className="flex items-center justify-start">
            <button
              type="button"
              onClick={() => setMenuOpen((o) => !o)}
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
              className="flex h-10 w-10 items-center justify-center text-ivory lg:hidden"
            >
              {menuOpen ? (
                <X className="h-5 w-5" strokeWidth={1.4} />
              ) : (
                <Menu className="h-5 w-5" strokeWidth={1.4} />
              )}
            </button>

            <nav aria-label="Primary" className="hidden items-center gap-5 xl:gap-7 lg:flex">
              {NAV_LINKS.map((l) => {
                const active = isActive(l.href);
                return (
                  <Link
                    key={l.href}
                    href={l.href}
                    aria-current={active ? "page" : undefined}
                    className={`relative py-1 text-[11px] uppercase tracking-[0.14em] transition-colors whitespace-nowrap ${
                      active ? "text-ivory font-medium" : "text-ivory/70 hover:text-ivory"
                    }`}
                  >
                    {l.label}
                    {active && (
                      <span
                        aria-hidden="true"
                        className="absolute inset-x-0 -bottom-0.5 h-px bg-ivory"
                      />
                    )}
                  </Link>
                );
              })}
            </nav>
          </div>

          {/* Center: Bold GREYFILES Wordmark */}
          <Link
            href="/"
            aria-label="Greyfiles home"
            onClick={() => setMenuOpen(false)}
            className="justify-self-center"
          >
            <Wordmark />
          </Link>

          {/* Right: Theme Toggle + Bag */}
          <div className="flex items-center justify-end gap-1 sm:gap-2">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
              title={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
              className="flex h-10 w-10 items-center justify-center text-ivory/80 transition-colors hover:text-ivory"
            >
              {theme === "dark" ? (
                <Sun className="h-[18px] w-[18px]" strokeWidth={1.4} />
              ) : (
                <Moon className="h-[18px] w-[18px]" strokeWidth={1.4} />
              )}
            </button>

            <button
              type="button"
              onClick={openBag}
              aria-label={`Shopping bag, ${count} ${count === 1 ? "item" : "items"}`}
              className="relative flex h-10 w-10 items-center justify-center text-ivory/85 transition-colors hover:text-ivory"
            >
              <ShoppingBag className="h-[19px] w-[19px]" strokeWidth={1.4} />
              <span
                className={`absolute right-0.5 top-1 inline-flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[10px] font-medium tabular-nums ${
                  count > 0
                    ? "bg-burgundy text-[#e9e4da]"
                    : "bg-charcoal text-ivory border border-hairline-strong"
                }`}
              >
                {count}
              </span>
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
          </nav>
          <p className="eyebrow pt-6">The truth is never obvious.</p>
        </div>
      )}
    </>
  );
}
