import type { GameCard, Player } from "@/types/game";
import { SeededRandom } from "@/utils/random";

export class PlayerManager {
  constructor(private readonly random = new SeededRandom()) {}

  selectPlayers(card: GameCard, players: readonly Player[], turnIndex: number) {
    if (players.length === 0) return [];
    const primary = players[turnIndex % players.length] ?? players[0]!;
    if (card.type === "vote" || card.type === "roulette" || card.type === "chaos") {
      return players.map((player) => player.id);
    }
    if (card.type === "duel" || card.text.includes("{other}")) {
      const opponent = this.pickOpponent(
        primary,
        players,
        card.conditions?.noCoupleTarget ?? true,
      );
      return opponent ? [primary.id, opponent.id] : [primary.id];
    }
    if (card.conditions?.coupleOnly && primary.coupleId) {
      const partner = players.find((player) => player.id === primary.coupleId);
      return partner ? [primary.id, partner.id] : [primary.id];
    }
    return [primary.id];
  }

  private pickOpponent(primary: Player, players: readonly Player[], avoidCouple: boolean) {
    const eligible = players.filter((player) => {
      if (player.id === primary.id) return false;
      if (avoidCouple && primary.coupleId === player.id) return false;
      return true;
    });
    return eligible.length > 0 ? this.random.pick(eligible) : undefined;
  }
}
