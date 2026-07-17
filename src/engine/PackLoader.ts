import rawCards from "@/data/cards/generated.fr.json";
import { cardsSchema, type GameCard } from "@/types/game";

let cachedCards: GameCard[] | undefined;

export class PackLoader {
  allCards() {
    if (!cachedCards) {
      cachedCards = cardsSchema.parse(rawCards) as GameCard[];
    }
    return cachedCards;
  }

  search(query: string) {
    const normalized = query.trim().toLocaleLowerCase("fr");
    if (!normalized) return this.allCards();
    const cards = this.allCards();
    return cards.filter((card) => {
      return (
        card.text.toLocaleLowerCase("fr").includes(normalized) ||
        card.tags.some((tag) => tag.toLocaleLowerCase("fr").includes(normalized))
      );
    });
  }
}
