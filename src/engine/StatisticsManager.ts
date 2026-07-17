import type { GameHistoryEntry, GameStatistics, PackId } from "@/types/game";

export class StatisticsManager {
  create(): GameStatistics {
    return {
      cardsPlayed: 0,
      cardsSkipped: 0,
      totalSeconds: 0,
      packCounts: {},
      categoryCounts: {},
      playerTurns: {},
    };
  }

  record(statistics: GameStatistics, entry: GameHistoryEntry, pack: PackId) {
    const next: GameStatistics = {
      ...statistics,
      cardsPlayed: statistics.cardsPlayed + 1,
      cardsSkipped: statistics.cardsSkipped + (entry.skipped ? 1 : 0),
      packCounts: { ...statistics.packCounts },
      categoryCounts: { ...statistics.categoryCounts },
      playerTurns: { ...statistics.playerTurns },
    };
    next.packCounts[pack] = (next.packCounts[pack] ?? 0) + 1;
    next.categoryCounts[entry.category] = (next.categoryCounts[entry.category] ?? 0) + 1;
    for (const playerId of entry.playerIds) {
      next.playerTurns[playerId] = (next.playerTurns[playerId] ?? 0) + 1;
    }
    return next;
  }
}
