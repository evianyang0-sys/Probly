"use client";

import { createContext, useCallback, useContext, useMemo, useRef, useState } from "react";
import { calculateCommunityProbability } from "@/lib/community-probability";
import { currentMockUserId, currentUserPredictions, futureEvents } from "@/lib/mock-data";
import type { FutureEvent, MockPrediction, PredictionChoice } from "@/lib/types";

type SubmissionInput = {
  eventId: string;
  choice: PredictionChoice;
  confidence: number;
  reason: string;
};

type SubmissionSummary = ReturnType<typeof calculateCommunityProbability>;

type MockProblyContextValue = {
  currentUserId: string;
  events: FutureEvent[];
  predictions: MockPrediction[];
  sessionPredictionCount: number;
  submitPrediction: (input: SubmissionInput) => SubmissionSummary | null;
};

const MockProblyContext = createContext<MockProblyContextValue | null>(null);

function getPredictionKey(userId: string, eventId: string) {
  return `${userId}:${eventId}`;
}

export function MockProblyProvider({ children }: { children: React.ReactNode }) {
  const [events, setEvents] = useState<FutureEvent[]>(futureEvents);
  const [predictions, setPredictions] = useState<MockPrediction[]>(currentUserPredictions);
  const [sessionPredictionCount, setSessionPredictionCount] = useState(0);
  const submittedPredictionKeys = useRef(
    new Set(currentUserPredictions.map((prediction) => getPredictionKey(prediction.userId, prediction.eventId)))
  );

  const submitPrediction = useCallback((input: SubmissionInput) => {
    const predictionKey = getPredictionKey(currentMockUserId, input.eventId);
    if (submittedPredictionKeys.current.has(predictionKey)) {
      return null;
    }

    const targetEvent = events.find((event) => event.id === input.eventId);
    if (!targetEvent || targetEvent.status !== "active") {
      return null;
    }

    submittedPredictionKeys.current.add(predictionKey);

    const summary = calculateCommunityProbability({
      yesConfidencePoints: targetEvent.yesConfidencePoints,
      noConfidencePoints: targetEvent.noConfidencePoints,
      choice: input.choice,
      confidence: input.confidence
    });
    const nextPrediction: MockPrediction = {
      id: `session-${input.eventId}`,
      userId: currentMockUserId,
      eventId: input.eventId,
      choice: input.choice,
      confidence: input.confidence,
      communityProbabilityAtSubmission: summary.before,
      submittedAt: "2026 年 6 月 27 日",
      reason: input.reason
    };

    setEvents((currentEvents) =>
      currentEvents.map((event) =>
        event.id === input.eventId
          ? {
              ...event,
              yesConfidencePoints: summary.yesConfidencePoints,
              noConfidencePoints: summary.noConfidencePoints,
              participantCount: event.participantCount + 1,
              trend: [...event.trend.slice(-7), summary.after]
            }
          : event
      )
    );
    setPredictions((currentPredictions) => [nextPrediction, ...currentPredictions]);
    setSessionPredictionCount((count) => count + 1);

    return summary;
  }, [events]);

  const value = useMemo(
    () => ({
      currentUserId: currentMockUserId,
      events,
      predictions,
      sessionPredictionCount,
      submitPrediction
    }),
    [events, predictions, sessionPredictionCount, submitPrediction]
  );

  return <MockProblyContext.Provider value={value}>{children}</MockProblyContext.Provider>;
}

export function useMockProbly() {
  const context = useContext(MockProblyContext);
  if (!context) {
    throw new Error("useMockProbly must be used inside MockProblyProvider");
  }
  return context;
}
