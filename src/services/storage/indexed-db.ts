import { openDB, type DBSchema } from "idb";
import type { GameSnapshot } from "@/types/game";

interface PartyGamesDb extends DBSchema {
  snapshots: {
    key: string;
    value: GameSnapshot;
    indexes: { "by-updated": string };
  };
}

const databaseName = "velvet-party-games";

async function db() {
  return openDB<PartyGamesDb>(databaseName, 1, {
    upgrade(database) {
      const snapshots = database.createObjectStore("snapshots", { keyPath: "id" });
      snapshots.createIndex("by-updated", "updatedAt");
    },
  });
}

export const indexedDbService = {
  async saveSnapshot(snapshot: GameSnapshot) {
    const database = await db();
    await database.put("snapshots", snapshot);
  },
  async latestSnapshot() {
    const database = await db();
    const snapshots = await database.getAllFromIndex("snapshots", "by-updated");
    return snapshots.at(-1);
  },
  async allSnapshots() {
    const database = await db();
    return database.getAllFromIndex("snapshots", "by-updated");
  },
  async clear() {
    const database = await db();
    await database.clear("snapshots");
  },
};
