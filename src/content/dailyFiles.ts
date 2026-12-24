/**
 * Reusable challenge architecture for "The Daily File".
 * File 000 is evaluated server-side via /api/mini-case; future challenges
 * can be added to DAILY_FILES or backed by an API route without changing UI code.
 */

export interface DailyExhibit {
  ref: string;
  title: string;
  body: string;
}

export interface DailyOption {
  id: string;
  label: string;
}

export interface DailyFileChallenge {
  id: string;
  code: string;
  title: string;
  scenario: string;
  question: string;
  exhibits: DailyExhibit[];
  options: DailyOption[];
  /** When true, verdict is verified via /api/mini-case so the answer stays server-side. */
  serverVerified?: boolean;
}

export const DAILY_FILES: DailyFileChallenge[] = [
  {
    id: "file-000",
    code: "FILE 000 · THE NIGHT GATE",
    title: "Someone got through a locked depot gate after midnight.",
    scenario:
      "A warehouse in Bellary reported a missing crate at 06:00. Three exhibits were logged at the gatehouse. No registration—examine the exhibits and name who is responsible.",
    question: "Who is responsible?",
    exhibits: [
      {
        ref: "Exhibit A",
        title: "Tea stall receipt",
        body: "Dated 23:40. Two cutting chais billed to “Driver Suresh”, who says he left Bellary at 21:00.",
      },
      {
        ref: "Exhibit B",
        title: "Watchman’s chalk log",
        body: "The gate tally shows three entries after midnight. The register lists only two trucks.",
      },
      {
        ref: "Exhibit C",
        title: "Padlock tag",
        body: "Spare key #4 was signed out by Clerk Menon at 18:30 and never returned to the pegboard.",
      },
    ],
    options: [
      { id: "suresh", label: "Driver Suresh, acting alone" },
      { id: "menon", label: "Clerk Menon, acting alone" },
      { id: "both", label: "Suresh and Menon, together" },
    ],
    serverVerified: true,
  },
];
