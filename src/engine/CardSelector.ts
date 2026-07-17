import type { DrawContext, GameCard } from "@/types/game";
import { weightedPick, type SeededRandom } from "@/utils/random";
import { ProbabilityEngine } from "./ProbabilityEngine";
import { RuleEngine } from "./RuleEngine";

export class CardSelector {
  constructor(
    private readonly ruleEngine = new RuleEngine(),
    private readonly probabilityEngine = new ProbabilityEngine(),
    private readonly random: SeededRandom,
  ) {}

  select(cards: readonly GameCard[], context: DrawContext) {
    const candidates = this.ruleEngine.filter(cards, context);
    if (candidates.length === 0) {
      return undefined;
    }
    const scored = candidates.map((card) => ({
      card,
      score: this.probabilityEngine.score(card, context),
    }));
    return weightedPick(scored, this.random)?.card;
  }
}
