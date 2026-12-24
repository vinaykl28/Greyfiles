import React from "react";
import Link from "next/link";
import { STORE } from "@/content/catalog";
import { EmailSignup } from "./EmailSignup";
import { Wordmark } from "./SiteHeader";

export function SiteFooter() {
  const columns: { title: string; links: { href: string; label: string }[] }[] = [
    {
      title: "Investigations",
      links: [
        { href: "/cases", label: "The Archive" },
        { href: "/find-my-case", label: "Find My Case" },
        { href: "/upcoming", label: "Upcoming Cases" },
        { href: "/daily-file", label: "The Daily File" },
      ],
    },
    {
      title: "Experience",
      links: [
        { href: "/how-to-play", label: "How to Play" },
        { href: "/about", label: "About Greyfiles" },
        { href: "/cart", label: "Shopping Bag" },
        { href: "/support", label: "Support & FAQ" },
      ],
    },
    {
      title: "Policies",
      links: [
        { href: "/support#shipping", label: "Shipping & Returns" },
        { href: "/privacy", label: "Privacy Policy" },
        { href: "/terms", label: "Terms & Conditions" },
      ],
    },
  ];

  return (
    <footer className="border-t border-hairline bg-obsidian">
      <div className="mx-auto max-w-[1440px] px-5 pb-10 pt-16 sm:px-8 sm:pt-20 lg:px-12">
        <div className="grid gap-14 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <Link href="/" aria-label="Greyfiles home">
              <Wordmark />
            </Link>
            <p className="headline mt-7 max-w-sm text-3xl text-ivory/90">
              The truth is never obvious.
            </p>
            <p className="body-lg mt-4 max-w-sm text-[15px]">
              Greyfiles crafts physical detective cases for the table: real documents,
              sealed evidence, and original crimes written and made in India.
            </p>

            <div className="mt-10 max-w-sm">
              <p className="eyebrow">Secret Dispatch</p>
              <h2 className="headline mt-2.5 text-2xl">Stay one step ahead.</h2>
              <p className="mt-2 text-sm text-silver">
                Confidential updates, upcoming case announcements, and occasional mini-mysteries.
              </p>
              <div className="mt-4">
                <EmailSignup source="footer" requireConsent />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-10 sm:grid-cols-3 lg:col-span-7">
            {columns.map((col) => (
              <nav key={col.title} aria-label={col.title}>
                <h2 className="eyebrow mb-4">{col.title}</h2>
                <ul className="space-y-3">
                  {col.links.map((l) => (
                    <li key={l.href}>
                      <Link
                        href={l.href}
                        className="text-sm text-ivory/75 transition-colors hover:text-ivory"
                      >
                        {l.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            ))}

            <div className="col-span-2 sm:col-span-3 pt-2">
              <h2 className="eyebrow mb-3">Contact</h2>
              <a
                href={`mailto:${STORE.supportEmail}`}
                className="link-quiet text-sm text-ivory/85"
              >
                {STORE.supportEmail}
              </a>
            </div>
          </div>
        </div>

        <div className="mt-16 flex flex-col gap-3 border-t border-hairline pt-6 text-[12px] text-silver sm:flex-row sm:items-center sm:justify-between">
          <p>© Greyfiles. Written and made in India.</p>
          <p>All characters and events in Greyfiles cases are fictional.</p>
        </div>
      </div>
    </footer>
  );
}
