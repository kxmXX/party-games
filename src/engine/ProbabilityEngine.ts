import type { CardCategory, DrawContext, GameCard } from "@/types/game";

const targetCategoryShare: Record<CardCategory, number> = {
  truth: 0.28,
  dare: 0.28,
  special: 0.1,
  never: 0.11,
  likely: 0.08,
  dilemma: 0.08,
  mini: 0.07,
};

export class ProbabilityEngine {
  score(card: GameCard, context: DrawContext) {
    let score = card.weight;
    const intensityGap = Math.abs(card.intensity - context.settings.intensity);
    score *= Math.max(0.22, 1 - intensityGap * 0.18);

    if (context.playedCardIds.includes(card.id)) score *= 0.08;
    if (context.recentCardIds.includes(card.id)) score *= 0.01;

    const cardsPlayed = Math.max(1, context.statistics.cardsPlayed);
    const categoryCount = context.statistics.categoryCounts[card.category] ?? 0;
    const currentShare = categoryCount / cardsPlayed;
    const desiredShare = targetCategoryShare[card.category];
    if (currentShare < desiredShare) score *= 1 + (desiredShare - currentShare) * 2.2;
    if (currentShare > desiredShare)
      score *= Math.max(0.25, 1 - (currentShare - desiredShare) * 1.8);

    const sinceSpecial = this.cardsSinceLastSpecial(context);
    if (card.category === "special") {
      const target = context.settings.specialFrequency;
      score *=
        sinceSpecial >= target ? 2.8 : Math.max(0.12, sinceSpecial / Math.max(1, target));
    }

    if (context.settings.mode === "soft" && card.intensity >= 4) score *= 0.18;
    if (context.settings.mode === "expert" && card.intensity >= 4) score *= 1.3;
    return Math.max(score, 0.001);
  }

  private cardsSinceLastSpecial(context: DrawContext) {
    const reversed = [...context.history].reverse();
    const index = reversed.findIndex((entry) => entry.category === "special");
    return index === -1 ? context.history.length + 1 : index + 1;
  }
}
