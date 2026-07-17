import { packDefinitions } from "@/constants/packs";
import type { GameSettings, Intensity, PackId, TruthMode } from "@/types/game";

const packIds = new Set(packDefinitions.map((pack) => pack.id));

export class SettingsManager {
  normalize(settings: GameSettings, playerCount: number): GameSettings {
    const activePacks = settings.activePacks.filter((pack): pack is PackId =>
      packIds.has(pack),
    );
    return {
      ...settings,
      playerCount,
      activePacks: activePacks.length > 0 ? activePacks : ["truth-or-dare", "classic"],
      intensity: this.clampIntensity(settings.intensity),
      truthMode: this.truthMode(settings.truthMode),
      specialFrequency: Math.min(18, Math.max(4, settings.specialFrequency)),
      mode: playerCount === 2 && settings.mode === "party" ? "couple" : settings.mode,
    };
  }

  private clampIntensity(value: number): Intensity {
    return Math.min(5, Math.max(1, Math.round(value))) as Intensity;
  }

  private truthMode(value: TruthMode): TruthMode {
    return value === "truth" || value === "dare" ? value : "mixed";
  }
}
