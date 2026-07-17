export class SeededRandom {
  private seed: number;

  constructor(seed = Date.now()) {
    this.seed = seed >>> 0;
  }

  next() {
    this.seed += 0x6d2b79f5;
    let value = this.seed;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  }

  integer(min: number, max: number) {
    return Math.floor(this.next() * (max - min + 1)) + min;
  }

  pick<T>(items: readonly T[]) {
    if (items.length === 0) {
      throw new Error("Cannot pick from an empty list.");
    }
    return items[this.integer(0, items.length - 1)] as T;
  }
}

export function weightedPick<T extends { score: number }>(
  items: readonly T[],
  random: SeededRandom,
) {
  const total = items.reduce((sum, item) => sum + Math.max(0, item.score), 0);
  if (total <= 0) {
    return items[0];
  }
  let cursor = random.next() * total;
  for (const item of items) {
    cursor -= Math.max(0, item.score);
    if (cursor <= 0) {
      return item;
    }
  }
  return items[items.length - 1];
}
