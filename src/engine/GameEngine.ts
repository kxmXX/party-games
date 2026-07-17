import type {
  DrawContext,
  GameHistoryEntry,
  GameSettings,
  GameSnapshot,
  Player,
  ResolvedCard,
} from "@/types/game";
import { SeededRandom } from "@/utils/random";
import { AchievementManager } from "./AchievementManager";
import { CardSelector } from "./CardSelector";
import { DeckManager } from "./DeckManager";
import { PackLoader } from "./PackLoader";
import { PlayerManager } from "./PlayerManager";
import { StatisticsManager } from "./StatisticsManager";

export class GameEngine {
  private readonly random = new SeededRandom();
  private readonly packLoader = new PackLoader();
  private readonly deckManager = new DeckManager();
  private readonly selector = new CardSelector(undefined, undefined, this.random);
  private readonly playerManager = new PlayerManager(this.random);
  private readonly statisticsManager = new StatisticsManager();
  private readonly achievementManager = new AchievementManager();

  createSnapshot(
    players: Player[],
    settings: GameSettings,
    consentAccepted: boolean,
  ): GameSnapshot {
    return {
      id: crypto.randomUUID(),
      version: 1,
      consentAccepted,
      players,
      settings,
      playedCardIds: [],
      recentCardIds: [],
      favorites: [],
      history: [],
      statistics: { ...this.statisticsManager.create(), startedAt: new Date().toISOString() },
      achievements: [],
      turnIndex: 0,
      updatedAt: new Date().toISOString(),
    };
  }

  next(snapshot: GameSnapshot) {
    const context = this.toDrawContext(snapshot);
    const card = this.selector.select(this.packLoader.allCards(), context);
    if (!card) {
      return snapshot;
    }
    const playerIds = this.playerManager.selectPlayers(
      card,
      snapshot.players,
      snapshot.turnIndex,
    );
    const resolved: ResolvedCard = {
      card,
      text: this.resolveText(card.text, snapshot.players, playerIds),
      playerIds,
      createdAt: new Date().toISOString(),
    };
    return {
      ...snapshot,
      currentCard: resolved,
      updatedAt: new Date().toISOString(),
    };
  }

  complete(snapshot: GameSnapshot, skipped: boolean) {
    if (!snapshot.currentCard) return snapshot;
    const entry: GameHistoryEntry = {
      id: crypto.randomUUID(),
      cardId: snapshot.currentCard.card.id,
      text: skipped
        ? this.resolveText(
            snapshot.currentCard.card.skipPenalty,
            snapshot.players,
            snapshot.currentCard.playerIds,
          )
        : snapshot.currentCard.text,
      playerIds: snapshot.currentCard.playerIds,
      category: snapshot.currentCard.card.category,
      type: snapshot.currentCard.card.type,
      skipped,
      createdAt: new Date().toISOString(),
    };
    const recentCardIds = this.deckManager.remember(
      snapshot.recentCardIds,
      snapshot.currentCard.card.id,
    );
    const playedCardIds = this.deckManager.played(
      snapshot.playedCardIds,
      snapshot.currentCard.card.id,
    );
    const withEntry: GameSnapshot = {
      ...snapshot,
      history: [entry, ...snapshot.history].slice(0, 300),
      playedCardIds,
      recentCardIds,
      statistics: this.statisticsManager.record(
        snapshot.statistics,
        entry,
        snapshot.currentCard.card.pack,
      ),
      currentCard: undefined,
      turnIndex: (snapshot.turnIndex + 1) % Math.max(1, snapshot.players.length),
      updatedAt: new Date().toISOString(),
    };
    return { ...withEntry, achievements: this.achievementManager.evaluate(withEntry) };
  }

  private toDrawContext(snapshot: GameSnapshot): DrawContext {
    return {
      players: snapshot.players,
      settings: snapshot.settings,
      playedCardIds: snapshot.playedCardIds,
      recentCardIds: snapshot.recentCardIds,
      history: snapshot.history,
      statistics: snapshot.statistics,
      turnIndex: snapshot.turnIndex,
    };
  }

  private resolveText(text: string, players: readonly Player[], playerIds: readonly string[]) {
    const names = playerIds.map(
      (id) => players.find((player) => player.id === id)?.name ?? "Quelqu'un",
    );
    return text
      .replaceAll("{player}", names[0] ?? "Quelqu'un")
      .replaceAll("{other}", names[1] ?? "une autre personne")
      .replaceAll("{group}", players.map((player) => player.name).join(", "))
      .replaceAll("{couple}", names.slice(0, 2).join(" et ") || "le couple");
  }
}
