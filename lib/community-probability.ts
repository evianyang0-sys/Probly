import type { PredictionChoice } from "@/lib/types";

export function formatProbability(value: number) {
  return Number.isInteger(value) ? `${value}` : value.toFixed(1);
}

export function getCommunityProbability({
  yesConfidencePoints,
  noConfidencePoints
}: {
  yesConfidencePoints: number;
  noConfidencePoints: number;
}) {
  const totalConfidencePoints = yesConfidencePoints + noConfidencePoints;
  return totalConfidencePoints === 0 ? 0 : (yesConfidencePoints / totalConfidencePoints) * 100;
}

export function calculateCommunityProbability({
  yesConfidencePoints,
  noConfidencePoints,
  choice,
  confidence
}: {
  yesConfidencePoints: number;
  noConfidencePoints: number;
  choice: PredictionChoice;
  confidence: number;
}) {
  const before = getCommunityProbability({ yesConfidencePoints, noConfidencePoints });
  const nextYesConfidencePoints = choice === "yes" ? yesConfidencePoints + confidence : yesConfidencePoints;
  const nextNoConfidencePoints = choice === "no" ? noConfidencePoints + confidence : noConfidencePoints;
  const after = getCommunityProbability({
    yesConfidencePoints: nextYesConfidencePoints,
    noConfidencePoints: nextNoConfidencePoints
  });

  return {
    before: Math.round(before * 10) / 10,
    after: Math.round(after * 10) / 10,
    yesConfidencePoints: nextYesConfidencePoints,
    noConfidencePoints: nextNoConfidencePoints
  };
}
