export type CategoryKey =
  | "finance"
  | "sports"
  | "breaking"
  | "esports"
  | "culture"
  | "technology"
  | "weather";

export type PredictionChoice = "yes" | "no";
export type UserRole = "user" | "admin";

export type SessionUser = {
  id: string;
  name: string;
  handle: string;
  avatarUrl: string;
  role: UserRole;
};

export type EventStatus = "draft" | "active" | "closed" | "resolved" | "invalid";

export type VerifiedOutcome = "yes" | "no";

export type PredictionSnapshot = {
  choice: PredictionChoice;
  confidence: number;
  communityProbabilityAtSubmission: number;
  submittedAt: string;
};

export type UserPredictionRecord = PredictionSnapshot & {
  id: string;
  userId: string;
  eventId: string;
  reason: string;
};

export type MyPredictionGroupKey = "active" | "waiting" | "resolved" | "invalid";

export type MyPredictionItem = {
  id: string;
  eventId: string;
  title: string;
  categoryLabel: string;
  status: EventStatus;
  choice: PredictionChoice;
  confidence: number;
  reason: string;
  submittedAt: string;
  closeTime: string;
  resolutionTime: string;
  communityProbabilityAtSubmission: number;
  currentCommunityProbability: number;
  probabilityChange: number;
  resultLabel: string;
  resultTone: "active" | "waiting" | "verified" | "missed" | "invalid";
  verifiedOutcome?: VerifiedOutcome;
  outcomeSummary?: string;
  invalidReason?: string;
};

export type MyPredictionGroup = {
  key: MyPredictionGroupKey;
  title: string;
  detail: string;
  emptyText: string;
  items: MyPredictionItem[];
};

export type FutureEvent = {
  id: string;
  title: string;
  category: CategoryKey;
  categoryLabel: string;
  description: string;
  startTime: string;
  closeTime: string;
  resolutionTime: string;
  resolutionRule: string;
  resolutionSource: string;
  yesConfidencePoints: number;
  noConfidencePoints: number;
  closeSortOrder: number;
  participantCount: number;
  trend: number[];
  imageUrl: string;
  imageAlt: string;
  status: EventStatus;
  verifiedOutcome?: VerifiedOutcome;
  outcomeSummary?: string;
  invalidReason?: string;
  samplePrediction?: PredictionSnapshot;
  reasonsYes: string[];
  reasonsNo: string[];
};

export type LeaderboardUser = {
  rank: number;
  name: string;
  handle: string;
  avatar: string;
  abilityRating: number;
  accuracy: number;
  predictionCount: number;
  resolvedPredictionCount: number;
  representativeCount: number;
  streak: number;
  specialty: string;
  badge: string;
};

export type CategoryLeaderboardUser = {
  rank: number;
  name: string;
  handle: string;
  avatar: string;
  abilityRating: number;
  accuracy: number;
  predictionCount: number;
  resolvedPredictionCount: number;
  badge: string;
};

export type CategoryLeaderboard = {
  key: CategoryKey;
  label: string;
  totalPredictions: number;
  totalResolvedPredictions: number;
  leaders: CategoryLeaderboardUser[];
};

export type AbilitySignal = {
  label: string;
  value: string;
  detail: string;
  tone: "mint" | "violet" | "blue" | "slate";
};

export type ProfileUser = {
  id: string;
  name: string;
  handle: string;
  avatar: string;
  abilityRating: number;
  rank: number;
  accuracy: number;
  predictionCount: number;
  resolvedPredictionCount: number;
  representativeCount: number;
  streak: number;
  reputation: string;
  specialties: string[];
  badges: string[];
  abilitySignals: AbilitySignal[];
  topCategoryLabel: string;
  topCategoryAccuracy: number;
  insight: string;
};

export type ProfilePrediction = {
  id: string;
  eventId: string;
  title: string;
  categoryLabel: string;
  choice: PredictionChoice;
  confidence: number;
  result: string;
  signalLabel: string;
  signalDetail: string;
};
