import type { Achievement, GameSnapshot } from "@/types/game";

const catalog: Omit<Achievement, "unlockedAt">[] = [
  { id: "first-round", title: "Premier tour", description: "La soirée est lancée." },
  {
    id: "twenty-cards",
    title: "Rythme solide",
    description: "20 cartes jouées dans la même partie.",
  },
  { id: "chaos-night", title: "Chaos assumé", description: "5 cartes spéciales déclenchées." },
  { id: "deep-talk", title: "Conversation vraie", description: "10 cartes Deep jouées." },
  {
    id: "consent-keeper",
    title: "Consentement respecté",
    description: "Une carte passée sans casser l'ambiance.",
  },
];

export class AchievementManager {
  evaluate(snapshot: GameSnapshot) {
    const current = new Map(
      snapshot.achievements.map((achievement) => [achievement.id, achievement]),
    );
    const unlock = (id: string, condition: boolean) => {
      if (!condition || current.has(id)) return;
      const item = catalog.find((achievement) => achievement.id === id);
      if (item) current.set(id, { ...item, unlockedAt: new Date().toISOString() });
    };
    unlock("first-round", snapshot.statistics.cardsPlayed >= 1);
    unlock("twenty-cards", snapshot.statistics.cardsPlayed >= 20);
    unlock("chaos-night", (snapshot.statistics.categoryCounts.special ?? 0) >= 5);
    unlock("deep-talk", (snapshot.statistics.packCounts.deep ?? 0) >= 10);
    unlock("consent-keeper", snapshot.statistics.cardsSkipped >= 1);
    return [...current.values()];
  }
}
