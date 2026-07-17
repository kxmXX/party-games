import { indexedDbService } from "@/services/storage/indexed-db";
import { localStorageService } from "@/services/storage/local-storage";
import type { GameSnapshot } from "@/types/game";

export class PersistenceManager {
  async save(snapshot: GameSnapshot) {
    await indexedDbService.saveSnapshot(snapshot);
  }

  async latest() {
    return indexedDbService.latestSnapshot();
  }

  async clear() {
    await indexedDbService.clear();
  }

  setConsent(value: boolean) {
    localStorageService.set("consent", value);
  }

  getConsent() {
    return localStorageService.get("consent", false);
  }
}
