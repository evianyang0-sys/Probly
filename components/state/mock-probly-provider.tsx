"use client";

import { createContext, useCallback, useContext, useMemo, useRef, useState } from "react";
import { calculateCommunityProbability } from "@/lib/community-probability";
import { submitPredictionAction } from "@/lib/prediction-actions";
import type { FutureEvent, MockPrediction, PredictionChoice } from "@/lib/types";

type SubmissionInput = {
  eventId: string;
  choice: PredictionChoice;
  confidence: number;
  reason: string;
};

type SubmissionSummary = ReturnType<typeof calculateCommunityProbability>;

type InitialProblyState = {
  currentUserId: string;
  events: FutureEvent[];
  predictions: MockPrediction[];
};

type MockProblyContextValue = InitialProblyState & {
  sessionPredictionCount: number;
  submitPrediction: (input: SubmissionInput) => Promise<SubmissionSummary | null>;
};

const MockProblyContext = createContext<MockProblyContextValue | null>(null);

function getPredictionKey(userId: string, eventId: string) {
  return `${userId}:${eventId}`;
}

export function MockProblyProvider({
  children,
  initialState
}: {
  children: React.ReactNode;
  initialState: InitialProblyState;
}) {
  const [events, setEvents] = useState<FutureEvent[]>(initialState.events);
  const [predictions, setPredictions] = useState<MockPrediction[]>(initialState.predictions);
  const [sessionPredictionCount, setSessionPredictionCount] = useState(0);
  const submittedPredictionKeys = useRef(
    new Set(initialState.predictions.map((prediction) => getPredictionKey(prediction.userId, prediction.eventId)))
  );

  const submitPrediction = useCallback(async (input: SubmissionInput) => {
    const predictionKey = getPredictionKey(initialState.currentUserId, input.eventId);
    if (submittedPredictionKeys.current.has(predictionKey)) {
      return null;
    }

    const targetEvent = events.find((event) => event.id === input.eventId);
    if (!targetEvent || targetEvent.status !== "active") {
      return null;
    }

    submittedPredictionKeys.current.add(predictionKey);
    const result = await submitPredictionAction(input);

    if (!result.ok) {
      return null;
    }

    const { summary, prediction, participantCount } = result;
    const nextPrediction: MockPrediction = {
      ...prediction,
      choice: prediction.choice === "no" ? "no" : "yes"
    };

    setEvents((currentEvents) =>
      currentEvents.map((event) =>
        event.id === input.eventId
          ? (() => {
              const reason = input.reason.trim();
              const nextReasonsYes =
                reason && input.choice === "yes" ? [reason, ...event.reasonsYes].slice(0, 3) : event.reasonsYes;
              const nextReasonsNo =
                reason && input.choice === "no" ? [reason, ...event.reasonsNo].slice(0, 3) : event.reasonsNo;

              return {
                ...event,
                yesConfidencePoints: summary.yesConfidencePoints,
                noConfidencePoints: summary.noConfidencePoints,
                participantCount,
                trend: [...event.trend.slice(-7), summary.after],
                reasonsYes: nextReasonsYes,
                reasonsNo: nextReasonsNo
              };
            })()
          : event
      )
    );
    setPredictions((currentPredictions) => [nextPrediction, ...currentPredictions]);
    setSessionPredictionCount((count) => count + 1);

    return summary;
  }, [events, initialState.currentUserId]);

  const value = useMemo(
    () => ({
      currentUserId: initialState.currentUserId,
      events,
      predictions,
      sessionPredictionCount,
      submitPrediction
    }),
    [events, initialState.currentUserId, predictions, sessionPredictionCount, submitPrediction]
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
