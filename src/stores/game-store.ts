"use client";

import { create } from "zustand";
import { packDefinitions } from "@/constants/packs";
import { GameEngine } from "@/engine/GameEngine";
import { PersistenceManager } from "@/engine/PersistenceManager";
import { SettingsManager } from "@/engine/SettingsManager";
import type { GameSettings, GameSnapshot, Intensity, Player } from "@/types/game";

const engine = new GameEngine();
const persistenceManager = new PersistenceManager();
const settingsManager = new SettingsManager();

const defaultSettings: GameSettings = {
  playerCount: 4,
  activePacks: packDefinitions.filter((pack) => pack.defaultEnabled).map((pack) => pack.id),
  intensity: 2,
  alcohol: false,
  truthMode: "mixed",
  specialFrequency: 10,
  mode: "party",
  expertOptions: {
    avoidCouples: true,
    favorUnderplayedPlayers: true,
    allowSpecialCards: true,
  },
};

export interface GameStore {
  hydrated: boolean;
  consentAccepted: boolean;
  snapshot?: GameSnapshot | undefined;
  settings: GameSettings;
  acceptConsent: () => void;
  hydrate: () => Promise<void>;
  startGame: (players: Player[], settings: GameSettings) => Promise<void>;
  drawCard: () => Promise<void>;
  completeCard: () => Promise<void>;
  skipCard: () => Promise<void>;
  toggleFavorite: (cardId: string) => Promise<void>;
  importGame: (snapshot: GameSnapshot) => Promise<void>;
  resetGame: () => Promise<void>;
  tick: () => Promise<void>;
}

async function save(snapshot?: GameSnapshot) {
  if (snapshot) await persistenceManager.save(snapshot);
}

export const useGameStore = create<GameStore>((set, get) => ({
  hydrated: false,
  consentAccepted: false,
  settings: defaultSettings,
  acceptConsent: () => {
    persistenceManager.setConsent(true);
    set({ consentAccepted: true });
  },
  hydrate: async () => {
    const consentAccepted = persistenceManager.getConsent();
    const snapshot = await persistenceManager.latest();
    set({
      hydrated: true,
      consentAccepted,
      snapshot,
      settings: snapshot?.settings ?? defaultSettings,
    });
  },
  startGame: async (players, settings) => {
    const normalizedSettings = settingsManager.normalize(settings, players.length);
    const snapshot = engine.createSnapshot(players, normalizedSettings, true);
    const withCard = engine.next(snapshot);
    await save(withCard);
    set({ snapshot: withCard, settings: normalizedSettings });
  },
  drawCard: async () => {
    const snapshot = get().snapshot;
    if (!snapshot) return;
    const next = engine.next(snapshot);
    await save(next);
    set({ snapshot: next });
  },
  completeCard: async () => {
    const snapshot = get().snapshot;
    if (!snapshot) return;
    const completed = engine.complete(snapshot, false);
    const next = engine.next(completed);
    await save(next);
    set({ snapshot: next });
  },
  skipCard: async () => {
    const snapshot = get().snapshot;
    if (!snapshot) return;
    const completed = engine.complete(snapshot, true);
    const next = engine.next(completed);
    await save(next);
    set({ snapshot: next });
  },
  toggleFavorite: async (cardId) => {
    const snapshot = get().snapshot;
    if (!snapshot) return;
    const favorites = snapshot.favorites.includes(cardId)
      ? snapshot.favorites.filter((id) => id !== cardId)
      : [...snapshot.favorites, cardId];
    const next = { ...snapshot, favorites, updatedAt: new Date().toISOString() };
    await save(next);
    set({ snapshot: next });
  },
  importGame: async (snapshot) => {
    await save(snapshot);
    set({ snapshot, settings: snapshot.settings, consentAccepted: snapshot.consentAccepted });
  },
  resetGame: async () => {
    await persistenceManager.clear();
    set({ snapshot: undefined, settings: defaultSettings });
  },
  tick: async () => {
    const snapshot = get().snapshot;
    if (!snapshot) return;
    const next: GameSnapshot = {
      ...snapshot,
      statistics: {
        ...snapshot.statistics,
        totalSeconds: snapshot.statistics.totalSeconds + 1,
      },
      updatedAt: new Date().toISOString(),
    };
    await save(next);
    set({ snapshot: next });
  },
}));

export function createPlayer(index: number): Player {
  return {
    id: crypto.randomUUID(),
    name: "Joueur " + index,
    gender: "unspecified",
    orientation: "unspecified",
    shyness: 2 as Intensity,
    score: 0,
    skips: 0,
  };
}
