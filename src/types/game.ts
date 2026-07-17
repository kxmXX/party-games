import { z } from "zod";

export const packIds = [
  "truth-or-dare",
  "classic",
  "chill",
  "deep",
  "flirt",
  "couple",
  "daring",
  "chaos",
  "never-have-i-ever",
  "most-likely",
  "dilemmas",
  "mini-games",
] as const;

export const cardCategories = [
  "truth",
  "dare",
  "special",
  "never",
  "likely",
  "dilemma",
  "mini",
] as const;

export const cardTypes = [
  "truth",
  "dare",
  "duel",
  "vote",
  "chaos",
  "joker",
  "roulette",
  "immunity",
  "double",
  "surprise",
  "swap",
  "reverse",
  "never",
  "likely",
  "dilemma",
  "mini",
] as const;

export const genders = ["woman", "man", "nonbinary", "unspecified"] as const;
export const orientations = ["straight", "gay", "bi", "pan", "ace", "unspecified"] as const;

export type PackId = (typeof packIds)[number];
export type CardCategory = (typeof cardCategories)[number];
export type CardType = (typeof cardTypes)[number];
export type Gender = (typeof genders)[number];
export type Orientation = (typeof orientations)[number];
export type Intensity = 1 | 2 | 3 | 4 | 5;
export type TruthMode = "truth" | "dare" | "mixed";

export interface Player {
  id: string;
  name: string;
  gender: Gender;
  orientation: Orientation;
  coupleId?: string | undefined;
  shyness: Intensity;
  score: number;
  skips: number;
}

export interface CardConditions {
  requiresAlcohol?: boolean | undefined;
  forbidsAlcohol?: boolean | undefined;
  coupleOnly?: boolean | undefined;
  noCoupleTarget?: boolean | undefined;
  minShyness?: Intensity | undefined;
  maxShyness?: Intensity | undefined;
  genderTargets?: Gender[] | undefined;
  orientationTargets?: Orientation[] | undefined;
  minCouples?: number | undefined;
  mode?: "party" | "couple" | "soft" | "expert" | undefined;
}

export interface GameCard {
  id: string;
  pack: PackId;
  category: CardCategory;
  type: CardType;
  intensity: Intensity;
  weight: number;
  conditions?: CardConditions | undefined;
  minPlayers: number;
  maxPlayers?: number | undefined;
  tags: string[];
  text: string;
  alternative?: string | undefined;
  skipPenalty: string;
}

export interface PackDefinition {
  id: PackId;
  name: string;
  description: string;
  accent: string;
  defaultEnabled: boolean;
  minIntensity: Intensity;
  maxIntensity: Intensity;
}

export interface GameSettings {
  playerCount: number;
  activePacks: PackId[];
  intensity: Intensity;
  alcohol: boolean;
  truthMode: TruthMode;
  specialFrequency: number;
  mode: "party" | "couple" | "soft" | "expert";
  expertOptions: {
    avoidCouples: boolean;
    favorUnderplayedPlayers: boolean;
    allowSpecialCards: boolean;
  };
}

export interface GameHistoryEntry {
  id: string;
  cardId: string;
  text: string;
  playerIds: string[];
  category: CardCategory;
  type: CardType;
  skipped: boolean;
  createdAt: string;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  unlockedAt?: string | undefined;
}

export interface GameStatistics {
  cardsPlayed: number;
  cardsSkipped: number;
  startedAt?: string | undefined;
  totalSeconds: number;
  packCounts: Partial<Record<PackId, number>>;
  categoryCounts: Partial<Record<CardCategory, number>>;
  playerTurns: Record<string, number>;
}

export interface GameSnapshot {
  id: string;
  version: number;
  consentAccepted: boolean;
  players: Player[];
  settings: GameSettings;
  playedCardIds: string[];
  recentCardIds: string[];
  favorites: string[];
  history: GameHistoryEntry[];
  statistics: GameStatistics;
  achievements: Achievement[];
  currentCard?: ResolvedCard | undefined;
  turnIndex: number;
  updatedAt: string;
}

export interface ResolvedCard {
  card: GameCard;
  text: string;
  playerIds: string[];
  createdAt: string;
}

export interface DrawContext {
  players: Player[];
  settings: GameSettings;
  playedCardIds: string[];
  recentCardIds: string[];
  history: GameHistoryEntry[];
  statistics: GameStatistics;
  turnIndex: number;
}

export const cardSchema = z.object({
  id: z.string().min(4),
  pack: z.enum(packIds),
  category: z.enum(cardCategories),
  type: z.enum(cardTypes),
  intensity: z.union([z.literal(1), z.literal(2), z.literal(3), z.literal(4), z.literal(5)]),
  weight: z.number().positive(),
  conditions: z
    .object({
      requiresAlcohol: z.boolean().optional(),
      forbidsAlcohol: z.boolean().optional(),
      coupleOnly: z.boolean().optional(),
      noCoupleTarget: z.boolean().optional(),
      minShyness: z
        .union([z.literal(1), z.literal(2), z.literal(3), z.literal(4), z.literal(5)])
        .optional(),
      maxShyness: z
        .union([z.literal(1), z.literal(2), z.literal(3), z.literal(4), z.literal(5)])
        .optional(),
      genderTargets: z.array(z.enum(genders)).optional(),
      orientationTargets: z.array(z.enum(orientations)).optional(),
      minCouples: z.number().int().min(0).optional(),
      mode: z.enum(["party", "couple", "soft", "expert"]).optional(),
    })
    .optional(),
  minPlayers: z.number().int().min(1),
  maxPlayers: z.number().int().min(1).optional(),
  tags: z.array(z.string().min(1)).min(1),
  text: z.string().min(10),
  alternative: z.string().min(10).optional(),
  skipPenalty: z.string().min(8),
});

export const cardsSchema = z.array(cardSchema);
