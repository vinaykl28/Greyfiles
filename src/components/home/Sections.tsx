import React from "react";
import Image from "next/image";
import { STORE, STANDARD_SHIPPING, FREE_SHIPPING_THRESHOLD, formatINR, getProduct } from "@/content/catalog";
import { Container, SectionIntro } from "@/components/site/Layout";
import { Reveal } from "@/components/site/Reveal";
import { EvidenceExplorer } from "./EvidenceExplorer";
import { MiniInvestigation } from "./MiniInvestigation";

/* ---------------- Section E — Inside the case ---------------- */

export function InsideCaseSection() {
  return (
    <section id="inside" aria-labelledby="inside-title" className="py-28 sm:py-36">
      <Container>
        <SectionIntro
          eyebrow="Inside the case"
          title={<span id="inside-title">The evidence is in your hands.</span>}
          lede="Statements, plans, photographs, reports and sealed envelopes you open only when the case tells you to. Select an item to look closer."
        />
        <div className="mt-20">
          <EvidenceExplorer />
        </div>
      </Container>
    </section>
  );
}

/* ---------------- Section F — How it works ---------------- */

const STEPS = [
  {
    n: "I",
    title: "Open the case.",
    body: "Break the seal and lay the file out on your table. Everything you need is inside the box. No app, no screens, no rules to memorise.",
  },
  {
    n: "II",
    title: "Examine the evidence.",
    body: "Cross-check statements, receipts, timelines and plans. Every person at the table will notice something the others missed.",
  },
  {
    n: "III",
    title: "Uncover the truth.",
    body: "Agree on who did it, how and why. Then open the final sealed envelope and find out whether you were right.",
  },
];

export function HowItWorksSection() {
  return (
    <section id="how-it-works" aria-labelledby="how-title" className="border-t border-hairline bg-obsidian-2 py-28 sm:py-36">
      <Container>
        <SectionIntro
          eyebrow="How it works"
          title={<span id="how-title">Think like a detective.</span>}
        />
        <ol className="mt-20 grid gap-px bg-hairline md:grid-cols-3">
          {STEPS.map((s, i) => (
            <Reveal as="li" key={s.n} delay={i * 120} className="bg-obsidian-2 py-10 md:px-10 md:first:pl-0">
              <span className="display block text-7xl text-ivory/25 sm:text-8xl" aria-hidden="true">
                {s.n}
              </span>
              <h3 className="headline mt-8 text-3xl sm:text-4xl">
                <span className="sr-only">Step {i + 1}: </span>
                {s.title}
              </h3>
              <p className="body-lg mt-5 max-w-sm text-[15px]">{s.body}</p>
            </Reveal>
          ))}
        </ol>
        <Reveal className="mt-14 max-w-xl text-sm leading-relaxed text-silver">
          Stuck on a clue? Each box includes a link to tiered hints, from a gentle nudge
          to the full explanation, so nobody has to give up and nothing is spoiled early.
        </Reveal>
      </Container>
    </section>
  );
}

/* ---------------- Section G — Occasions ---------------- */

const OCCASIONS = [
  {
    title: "Date nights",
    body: "Two people, one table and a crime to untangle. Better conversation than anything on a screen.",
  },
  {
    title: "Friends & weekends",
    body: "Pass the documents around, argue over the timeline and let the room decide who is lying.",
  },
  {
    title: "Mystery enthusiasts",
    body: "Layered motives, cross-referenced statements and clues that reward a second, slower look.",
  },
  {
    title: "Solo investigations",
    body: "Every case can be played alone. A quiet evening, a pot of tea and nobody to share the credit with.",
  },
  {
    title: "A gift with a story",
    body: "A sealed case box is a present that becomes an evening together, long after it is unwrapped.",
  },
];

export function OccasionsSection() {
  const img = getProduct("case-0714");
  return (
    <section aria-labelledby="occasions-title" className="py-28 sm:py-36">
      <Container>
        <div className="grid gap-16 lg:grid-cols-12 lg:gap-20">
          <div className="lg:col-span-5">
            <div className="lg:sticky lg:top-[calc(var(--header-h)+3rem)]">
              <SectionIntro
                eyebrow="For every kind of evening"
                title={<span id="occasions-title">Some nights are worth remembering.</span>}
              />
              <Reveal className="img-frame relative mt-12 aspect-[4/3]">
                <Image
                  src={img.image}
                  alt={img.gallery[0].alt}
                  fill
                  sizes="(min-width: 1024px) 38vw, 100vw"
                  className="object-cover"
                />
              </Reveal>
            </div>
          </div>
          <ul className="border-t border-hairline lg:col-span-6 lg:col-start-7">
            {OCCASIONS.map((o, i) => (
              <Reveal as="li" key={o.title} delay={i * 60} className="grid grid-cols-[3rem_1fr] border-b border-hairline py-10 sm:py-12">
                <span className="pt-2 text-[12px] tabular-nums text-silver">{String(i + 1).padStart(2, "0")}</span>
                <div>
                  <h3 className="headline text-3xl sm:text-4xl">{o.title}</h3>
                  <p className="body-lg mt-3 max-w-md text-[15px]">{o.body}</p>
                </div>
              </Reveal>
            ))}
          </ul>
        </div>
      </Container>
    </section>
  );
}

/* ---------------- Section H — Interactive investigation ---------------- */

export function MiniInvestigationSection() {
  return (
    <section id="try" aria-labelledby="try-title" className="border-t border-hairline bg-obsidian-2 py-28 sm:py-36">
      <Container>
        <SectionIntro
          eyebrow="The Daily File"
          title={<span id="try-title">Try your instincts.</span>}
          lede="A 60-second challenge to show how Greyfiles evidence works. It has nothing to do with the cases you can buy, so nothing is spoiled."
        />
        <Reveal className="mt-16">
          <MiniInvestigation />
        </Reveal>
      </Container>
    </section>
  );
}

/* ---------------- About ---------------- */

export function AboutSection() {
  return (
    <section id="about" aria-labelledby="about-title" className="py-28 sm:py-36">
      <Container>
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-20">
          <Reveal className="lg:col-span-5">
            <p className="eyebrow">About Greyfiles</p>
            <h2 id="about-title" className="display mt-6 text-[44px] sm:text-6xl">
              Why we put crime on paper.
            </h2>
          </Reveal>
          <Reveal delay={120} className="space-y-6 lg:col-span-6 lg:col-start-7">
            <p className="body-lg text-lg">
              Most evenings end the same way: forty minutes of scrolling and nothing worth
              remembering. Greyfiles was made to replace that with something you can hold.
            </p>
            <p className="body-lg text-lg">
              We write original crimes set in places you recognise, from a courtyard in Kallur
              to a hotel corridor at two in the morning, and layer them so that every person
              at the table catches a different detail. Then we print them, seal them and send
              them to your door.
            </p>
            <ul className="flex flex-wrap gap-x-8 gap-y-3 pt-4 text-[12px] uppercase tracking-[0.18em] text-silver">
              <li>Written and made in India</li>
              <li>Original fictional cases</li>
              <li>No spoilers online</li>
            </ul>
          </Reveal>
        </div>
      </Container>
    </section>
  );
}

/* ---------------- Section I — Trust ---------------- */

export function TrustSection() {
  // Customer reviews: add a section here only once genuine, attributable reviews exist.
  const points = [
    {
      title: "Tracked delivery across India",
      body: `Every order ships by tracked courier. Delivery is ${formatINR(STANDARD_SHIPPING)}, and free on orders of ${formatINR(FREE_SHIPPING_THRESHOLD)} or more and on the collection.`,
    },
    {
      title: "Secure payment",
      body: `Pay with ${STORE.paymentMethods}. Card details are entered with Razorpay, never on our site.`,
    },
    {
      title: "Play it, then pass it on",
      body: "Write on notes rather than the documents, pack the case back into its box and hand it to friends.",
    },
    {
      title: "A person, not a ticket",
      body: `Questions, a damaged box or a return: write to ${STORE.supportEmail} with your order ID and we will put it right.`,
    },
  ];
  return (
    <section aria-label="Shopping with Greyfiles" className="border-t border-hairline py-20 sm:py-24">
      <Container>
        <ul className="grid gap-12 sm:grid-cols-2 lg:grid-cols-4 lg:gap-10">
          {points.map((p, i) => (
            <Reveal as="li" key={p.title} delay={i * 80}>
              <h3 className="headline text-2xl">{p.title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-silver">{p.body}</p>
            </Reveal>
          ))}
        </ul>
      </Container>
    </section>
  );
}
