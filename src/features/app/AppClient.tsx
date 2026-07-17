"use client";

import { useCallback, useEffect } from "react";
import { ConsentGate } from "@/features/consent/ConsentGate";
import { GameBoard } from "@/features/game/GameBoard";
import { SetupWizard } from "@/features/setup/SetupWizard";
import { useServiceWorker } from "@/hooks/use-service-worker";
import { useInterval } from "@/hooks/use-timer";
import { useGameStore } from "@/stores/game-store";

export function AppClient() {
  useServiceWorker();
  const hydrated = useGameStore((state) => state.hydrated);
  const hydrate = useGameStore((state) => state.hydrate);
  const consentAccepted = useGameStore((state) => state.consentAccepted);
  const snapshot = useGameStore((state) => state.snapshot);
  const tick = useGameStore((state) => state.tick);
  const tickCallback = useCallback(() => {
    void tick();
  }, [tick]);

  useEffect(() => {
    void hydrate();
  }, [hydrate]);
  useInterval(tickCallback, snapshot ? 1000 : null);

  if (!hydrated) {
    return (
      <main className="grid min-h-dvh place-items-center text-zinc-300">
        Chargement de la soirée...
      </main>
    );
  }
  if (!consentAccepted) return <ConsentGate />;
  if (!snapshot) return <SetupWizard />;
  return <GameBoard />;
}
