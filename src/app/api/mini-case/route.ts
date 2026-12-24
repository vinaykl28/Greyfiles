import { NextResponse } from "next/server";

/**
 * Verdict logic for the free 3-minute training file ("File 000").
 * Lives server-side so the answer never ships in the browser bundle.
 */
const CORRECT_CHOICE = "both";
const VALID = new Set(["suresh", "menon", "both"]);

const DEBRIEF = {
  correct:
    "Corroborated. The tea-stall receipt breaks Suresh's alibi, and the unreturned spare key explains how the third entry got past the gate. Neither could have done it alone.",
  incorrect:
    "Half a theory. One clue breaks an alibi, another explains the gate — but a single person doesn't account for both. Re-read the chalk tally.",
};

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as { choice?: string; timeUsed?: number };
    const choice = String(body.choice ?? "");
    if (!VALID.has(choice)) {
      return NextResponse.json({ error: "Invalid verdict." }, { status: 400 });
    }
    const timeUsed = Math.max(0, Math.min(180, Math.round(Number(body.timeUsed) || 180)));
    const accurate = choice === CORRECT_CHOICE;

    let rank = "Field Investigator";
    if (accurate && timeUsed <= 60) rank = "Lead Archivist";
    else if (accurate) rank = "Senior Case Analyst";
    else if (timeUsed <= 90) rank = "Junior Examiner";

    return NextResponse.json({
      accurate,
      rank,
      timeUsed,
      debrief: accurate ? DEBRIEF.correct : DEBRIEF.incorrect,
    });
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
}
