import { describe, expect, it } from "vitest";
import { GameEngine } from "./GameEngine";
import { createPlayer } from "@/stores/game-store";
import type { GameSettings } from "@/types/game";

const settings: GameSettings = {
  playerCount: 4,
  activePacks: ["truth-or-dare", "classic", "chill"],
  intensity: 3,
  alcohol: false,
  truthMode: "mixed",
  specialFrequency: 8,
  mode: "party",
  expertOptions: {
    avoidCouples: true,
    favorUnderplayedPlayers: true,
    allowSpecialCards: true,
  },
};

describe("GameEngine", () => {
  it("draws a playable card and records completion", () => {
    const engine = new GameEngine();
    const snapshot = engine.createSnapshot([1, 2, 3, 4].map(createPlayer), settings, true);
    const withCard = engine.next(snapshot);
    expect(withCard.currentCard).toBeDefined();
    const completed = engine.complete(withCard, false);
    expect(completed.statistics.cardsPlayed).toBe(1);
    expect(completed.history[0]?.skipped).toBe(false);
  });

  it("turns a skip into a light penalty", () => {
    const engine = new GameEngine();
    const snapshot = engine.next(
      engine.createSnapshot([1, 2, 3].map(createPlayer), settings, true),
    );
    const completed = engine.complete(snapshot, true);
    expect(completed.statistics.cardsSkipped).toBe(1);
    expect(completed.history[0]?.text.length).toBeGreaterThan(8);
  });
});
