import type { PredictionChoice } from "@/lib/types";

const chinaOffsetMs = 8 * 60 * 60 * 1000;
const dayMs = 24 * 60 * 60 * 1000;

export const maxPredictionReasonLength = 500;

export type ValidatedPredictionInput = {
  eventId: string;
  choice: PredictionChoice;
  confidence: number;
  reason: string;
};

type PredictionInputValidationResult =
  | { ok: true; value: ValidatedPredictionInput }
  | { ok: false };

export function validatePredictionInput(input: unknown): PredictionInputValidationResult {
  if (!input || typeof input !== "object") {
    return { ok: false };
  }

  const values = input as Record<string, unknown>;
  const eventId = typeof values.eventId === "string" ? values.eventId.trim() : "";
  const reason = typeof values.reason === "string" ? values.reason.trim() : "";

  if (!eventId || eventId.length > 160) {
    return { ok: false };
  }
  if (values.choice !== "yes" && values.choice !== "no") {
    return { ok: false };
  }
  if (!Number.isInteger(values.confidence) || Number(values.confidence) < 1 || Number(values.confidence) > 100) {
    return { ok: false };
  }
  if (reason.length > maxPredictionReasonLength) {
    return { ok: false };
  }

  return {
    ok: true,
    value: {
      eventId,
      choice: values.choice,
      confidence: Number(values.confidence),
      reason
    }
  };
}

export function canAcceptPrediction(status: string, closesAt: Date, submittedAt: Date) {
  return status === "active" && closesAt.getTime() > submittedAt.getTime();
}

export function getChinaDayBounds(value: Date) {
  const chinaDate = new Date(value.getTime() + chinaOffsetMs);
  const startUtcMs = Date.UTC(chinaDate.getUTCFullYear(), chinaDate.getUTCMonth(), chinaDate.getUTCDate()) - chinaOffsetMs;

  return {
    start: new Date(startUtcMs),
    end: new Date(startUtcMs + dayMs)
  };
}

export function getRemainingConfidencePoints(dailyConfidencePoints: number, usedAmount: number) {
  return Math.max(0, dailyConfidencePoints + usedAmount);
}
