/**
 * Future-ready domain contracts for upcoming Greyfiles platform capabilities.
 * Planned only — intentionally not rendered in the launch UI to preserve focus
 * and conversion clarity.
 */

export interface CollectibleStamp {
  caseId: string;
  code: string;
  title: string;
  unlockedAtISO?: string;
}

export interface InvestigatorAchievement {
  id: string;
  title: string;
  description: string;
  earned: boolean;
}

export interface DetectivePassport {
  investigatorId: string;
  archetype?: "forensic" | "interrogator" | "strategist" | "profiler";
  stamps: CollectibleStamp[];
  achievements: InvestigatorAchievement[];
  dailyFilesCompleted: number;
}

export interface GiftOrderNote {
  recipientName: string;
  senderName: string;
  sealedMessage: string;
  hidePricingOnSlip: boolean;
}

export interface CasePremiere {
  caseCode: string;
  title: string;
  premiereAtISO: string | null;
  earlyAccessOpen: boolean;
}

export interface CommunityChallengeSummary {
  challengeId: string;
  code: string;
  activeUntilISO: string;
}
