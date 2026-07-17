"use client";

import { motion } from "framer-motion";
import { ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Panel } from "@/components/ui/panel";
import { useGameStore } from "@/stores/game-store";

export function ConsentGate() {
  const acceptConsent = useGameStore((state) => state.acceptConsent);
  return (
    <main className="grid min-h-dvh place-items-center px-5 py-8">
      <motion.div
        initial={{ opacity: 0, y: 18, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.55, ease: "easeOut" }}
        className="w-full max-w-xl"
      >
        <Panel className="p-6 sm:p-8">
          <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-lg bg-pink-400/16 text-pink-100">
            <ShieldCheck aria-hidden="true" />
          </div>
          <p className="text-sm font-semibold uppercase tracking-[0.22em] text-pink-200/80">
            Accès responsable
          </p>
          <h1 className="mt-3 text-3xl font-semibold text-white sm:text-5xl">
            Tous les participants sont majeurs et consentants.
          </h1>
          <p className="mt-4 text-base leading-7 text-zinc-300">
            Chaque carte peut être passée. Passer déclenche un gage léger, sans pression sociale
            et sans pénalité humiliante.
          </p>
          <Button className="mt-8 w-full" onClick={acceptConsent}>
            J&apos;accepte et je lance l&apos;expérience
          </Button>
        </Panel>
      </motion.div>
    </main>
  );
}
