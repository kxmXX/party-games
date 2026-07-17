export class DeckManager {
  constructor(private readonly memorySize = 18) {}

  remember(recentCardIds: readonly string[], cardId: string) {
    return [cardId, ...recentCardIds.filter((id) => id !== cardId)].slice(0, this.memorySize);
  }

  played(playedCardIds: readonly string[], cardId: string) {
    return playedCardIds.includes(cardId) ? [...playedCardIds] : [...playedCardIds, cardId];
  }
}
