"use client";

import { createContext, useCallback, useContext, useMemo, useRef, useState } from "react";
import { calculateCommunityProbability } from "@/lib/community-probability";
import { submitPredictionAction } from "@/lib/prediction-actions";
import type { FutureEvent, PredictionChoice, SessionUser, UserPredictionRecord } from "@/lib/types";

type SubmissionInput = {
  eventId: string;
  choice: PredictionChoice;
  confidence: number;
  reason: string;
};

type SubmissionSummary = ReturnType<typeof calculateCommunityProbability>;

export type SubmissionFailureReason =
  | "invalid_submission"
  | "already_submitted"
  | "event_not_active"
  | "insufficient_confidence_points"
  | "unauthenticated"
  | "user_not_found"
  | "pending"
  | "unknown";

type SubmissionResult =
  | {
      ok: true;
      summary: SubmissionSummary;
    }
  | {
      ok: false;
      reason: SubmissionFailureReason;
    };

type InitialProblyState = {
  currentUser: SessionUser | null;
  currentUserId: string;
  dailyConfidencePoints: number;
  events: FutureEvent[];
  predictions: UserPredictionRecord[];
  remainingConfidencePoints: number;
};

type ProblyStateContextValue = InitialProblyState & {
  isAuthenticated: boolean;
  sessionPredictionCount: number;
  submitPrediction: (input: SubmissionInput) => Promise<SubmissionResult>;
};

const ProblyStateContext = createContext<ProblyStateContextValue | null>(null);

function getPredictionKey(userId: string, eventId: string) {
  return `${userId}:${eventId}`;
}

export function ProblyStateProvider({
  children,
  initialState
}: {
  children: React.ReactNode;
  initialState: InitialProblyState;
}) {
  const isAuthenticated = Boolean(initialState.currentUser);
  const [events, setEvents] = useState<FutureEvent[]>(initialState.events);
  const [predictions, setPredictions] = useState<UserPredictionRecord[]>(initialState.predictions);
  const [remainingConfidencePoints, setRemainingConfidencePoints] = useState(
    initialState.remainingConfidencePoints
  );
  const [sessionPredictionCount, setSessionPredictionCount] = useState(0);
  const submittedPredictionKeys = useRef(
    new Set(initialState.predictions.map((prediction) => getPredictionKey(prediction.userId, prediction.eventId)))
  );
  const pendingPredictionKeys = useRef(new Set<string>());

  const submitPrediction = useCallback(async (input: SubmissionInput): Promise<SubmissionResult> => {
    if (!isAuthenticated) {
      return { ok: false, reason: "unauthenticated" };
    }

    const predictionKey = getPredictionKey(initialState.currentUserId, input.eventId);
    if (submittedPredictionKeys.current.has(predictionKey)) {
      return { ok: false, reason: "already_submitted" };
    }
    if (pendingPredictionKeys.current.has(predictionKey)) {
      return { ok: false, reason: "pending" };
    }

    const targetEvent = events.find((event) => event.id === input.eventId);
    if (!targetEvent || targetEvent.status !== "active") {
      return { ok: false, reason: "event_not_active" };
    }

    pendingPredictionKeys.current.add(predictionKey);

    try {
      const result = await submitPredictionAction(input);

      if (!result.ok) {
        if (
          "remainingConfidencePoints" in result &&
          typeof result.remainingConfidencePoints === "number"
        ) {
          setRemainingConfidencePoints(result.remainingConfidencePoints);
        }
        if (result.reason === "already_submitted") {
          submittedPredictionKeys.current.add(predictionKey);
        }
        return { ok: false, reason: result.reason };
      }

      const { summary, prediction, participantCount, remainingConfidencePoints: nextRemainingConfidencePoints } = result;
      const nextPrediction: UserPredictionRecord = {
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
      setRemainingConfidencePoints(nextRemainingConfidencePoints);
      setSessionPredictionCount((count) => count + 1);
      submittedPredictionKeys.current.add(predictionKey);

      return { ok: true, summary };
    } catch (error) {
      console.error(error);
      return { ok: false, reason: "unknown" };
    } finally {
      pendingPredictionKeys.current.delete(predictionKey);
    }
  }, [events, initialState.currentUserId, isAuthenticated]);

  const value = useMemo(
    () => ({
      currentUser: initialState.currentUser,
      currentUserId: initialState.currentUserId,
      dailyConfidencePoints: initialState.dailyConfidencePoints,
      events,
      isAuthenticated,
      predictions,
      remainingConfidencePoints,
      sessionPredictionCount,
      submitPrediction
    }),
    [
      events,
      initialState.currentUser,
      initialState.currentUserId,
      initialState.dailyConfidencePoints,
      isAuthenticated,
      predictions,
      remainingConfidencePoints,
      sessionPredictionCount,
      submitPrediction
    ]
  );

  return <ProblyStateContext.Provider value={value}>{children}</ProblyStateContext.Provider>;
}

export function useProblyState() {
  const context = useContext(ProblyStateContext);
  if (!context) {
    throw new Error("useProblyState must be used inside ProblyStateProvider");
  }
  return context;
}
