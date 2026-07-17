import type { DrawContext, GameCard, Player } from "@/types/game";

export class RuleEngine {
  filter(cards: readonly GameCard[], context: DrawContext) {
    return cards.filter((card) => this.isPlayable(card, context));
  }

  isPlayable(card: GameCard, context: DrawContext) {
    const { players, settings } = context;
    if (!settings.activePacks.includes(card.pack)) return false;
    if (card.intensity > settings.intensity) return false;
    if (players.length < card.minPlayers) return false;
    if (card.maxPlayers && players.length > card.maxPlayers) return false;
    if (!settings.expertOptions.allowSpecialCards && card.category === "special") return false;
    if (settings.truthMode === "truth" && card.category === "dare") return false;
    if (settings.truthMode === "dare" && card.category === "truth") return false;

    const conditions = card.conditions;
    if (!conditions) return true;
    const couples = new Set(players.map((player) => player.coupleId).filter(Boolean));
    if (conditions.requiresAlcohol && !settings.alcohol) return false;
    if (conditions.forbidsAlcohol && settings.alcohol) return false;
    if (conditions.coupleOnly && couples.size === 0) return false;
    if (conditions.minCouples && couples.size < conditions.minCouples) return false;
    if (conditions.mode && conditions.mode !== settings.mode) return false;
    if (
      conditions.minShyness &&
      !players.some((player) => player.shyness >= conditions.minShyness!)
    )
      return false;
    if (
      conditions.maxShyness &&
      !players.some((player) => player.shyness <= conditions.maxShyness!)
    )
      return false;
    if (
      conditions.genderTargets &&
      !players.some((player) => conditions.genderTargets!.includes(player.gender))
    )
      return false;
    if (
      conditions.orientationTargets &&
      !players.some((player) => conditions.orientationTargets!.includes(player.orientation))
    )
      return false;
    return true;
  }

  playableTargets(card: GameCard, players: readonly Player[]) {
    const conditions = card.conditions;
    return players.filter((player) => {
      if (conditions?.minShyness && player.shyness < conditions.minShyness) return false;
      if (conditions?.maxShyness && player.shyness > conditions.maxShyness) return false;
      if (conditions?.genderTargets && !conditions.genderTargets.includes(player.gender))
        return false;
      if (
        conditions?.orientationTargets &&
        !conditions.orientationTargets.includes(player.orientation)
      )
        return false;
      return true;
    });
  }
}
