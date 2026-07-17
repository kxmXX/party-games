import type { GameSnapshot } from "@/types/game";

export function exportSnapshot(snapshot: GameSnapshot) {
  const blob = new Blob([JSON.stringify(snapshot, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = "party-games-session.json";
  anchor.click();
  URL.revokeObjectURL(url);
}

export async function importSnapshot(file: File) {
  const text = await file.text();
  return JSON.parse(text) as GameSnapshot;
}
