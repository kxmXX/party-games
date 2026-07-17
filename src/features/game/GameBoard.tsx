"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  Download,
  Heart,
  History,
  RotateCcw,
  Search,
  Settings,
  SkipForward,
  Sparkles,
  Upload,
} from "lucide-react";
import { useMemo, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/field";
import { Panel } from "@/components/ui/panel";
import { PackLoader } from "@/engine/PackLoader";
import { exportSnapshot, importSnapshot } from "@/services/export-json";
import { useGameStore } from "@/stores/game-store";

function formatTime(seconds: number) {
  const minutes = Math.floor(seconds / 60)
    .toString()
    .padStart(2, "0");
  const rest = (seconds % 60).toString().padStart(2, "0");
  return minutes + ":" + rest;
}

export function GameBoard() {
  const snapshot = useGameStore((state) => state.snapshot);
  const completeCard = useGameStore((state) => state.completeCard);
  const skipCard = useGameStore((state) => state.skipCard);
  const toggleFavorite = useGameStore((state) => state.toggleFavorite);
  const resetGame = useGameStore((state) => state.resetGame);
  const importGame = useGameStore((state) => state.importGame);
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const libraryCards = useMemo(() => new PackLoader().search(query).slice(0, 18), [query]);

  if (!snapshot) return null;
  const current = snapshot.currentCard;
  const activePlayer = current?.playerIds
    .map((id) => snapshot.players.find((player) => player.id === id)?.name)
    .filter(Boolean)
    .join(" + ");
  const favorite = current ? snapshot.favorites.includes(current.card.id) : false;

  return (
    <main className="mx-auto grid min-h-dvh w-full max-w-7xl gap-4 px-4 py-4 lg:grid-cols-[280px_1fr_320px]">
      <Panel className="hidden p-4 lg:block">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-white">Joueurs</h2>
          <Badge>{snapshot.players.length}</Badge>
        </div>
        <div className="mt-4 space-y-2">
          {snapshot.players.map((player, index) => (
            <div
              key={player.id}
              className="flex items-center justify-between rounded-lg bg-white/[0.045] px-3 py-2"
            >
              <span className="text-sm text-zinc-200">{player.name}</span>
              <span className="text-xs text-zinc-500">#{index + 1}</span>
            </div>
          ))}
        </div>
      </Panel>

      <section className="grid content-center gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <Badge>Partie en cours</Badge>
            <h1 className="mt-2 text-2xl font-semibold text-white sm:text-4xl">Velvet Party</h1>
          </div>
          <div className="flex gap-2">
            <Button
              variant="secondary"
              onClick={() => exportSnapshot(snapshot)}
              aria-label="Exporter la partie"
            >
              <Download size={18} />
            </Button>
            <Button
              variant="secondary"
              onClick={() => inputRef.current?.click()}
              aria-label="Importer une partie"
            >
              <Upload size={18} />
            </Button>
            <Button variant="secondary" onClick={resetGame} aria-label="Nouvelle partie">
              <RotateCcw size={18} />
            </Button>
            <input
              ref={inputRef}
              type="file"
              accept="application/json"
              className="hidden"
              onChange={(event) => {
                const file = event.currentTarget.files?.[0];
                if (!file) return;
                void importSnapshot(file).then(importGame);
                event.currentTarget.value = "";
              }}
            />
          </div>
        </div>

        <AnimatePresence mode="wait">
          {current && (
            <motion.article
              key={current.card.id + current.createdAt}
              initial={{ opacity: 0, y: 24, rotateX: 8 }}
              animate={{ opacity: 1, y: 0, rotateX: 0 }}
              exit={{ opacity: 0, y: -18, scale: 0.98 }}
              transition={{ duration: 0.38, ease: "easeOut" }}
              className="relative overflow-hidden rounded-lg border border-white/12 bg-[radial-gradient(circle_at_20%_10%,rgba(255,77,141,0.25),transparent_36%),linear-gradient(135deg,rgba(255,255,255,0.13),rgba(255,255,255,0.045))] p-5 shadow-[0_28px_110px_rgba(0,0,0,0.5)] backdrop-blur-2xl sm:p-8"
            >
              <div className="mb-10 flex flex-wrap items-center gap-2">
                <Badge>{current.card.pack}</Badge>
                <Badge>Intensité {current.card.intensity}</Badge>
                <Badge>{current.card.type}</Badge>
              </div>
              {activePlayer && (
                <p className="text-sm font-semibold uppercase tracking-[0.22em] text-pink-100/80">
                  {activePlayer}
                </p>
              )}
              <p className="mt-4 text-balance text-3xl font-semibold leading-tight text-white sm:text-6xl">
                {current.text}
              </p>
              <p className="mt-8 text-sm leading-6 text-zinc-300">
                Passer est toujours autorisé. Le gage léger associé respecte le consentement de
                chacun.
              </p>
              <div className="mt-8 grid gap-3 sm:grid-cols-3">
                <Button onClick={completeCard}>
                  <Sparkles size={18} /> Fait
                </Button>
                <Button variant="secondary" onClick={skipCard}>
                  <SkipForward size={18} /> Passer
                </Button>
                <Button variant="ghost" onClick={() => toggleFavorite(current.card.id)}>
                  <Heart size={18} fill={favorite ? "currentColor" : "none"} /> Favori
                </Button>
              </div>
            </motion.article>
          )}
        </AnimatePresence>
      </section>

      <aside className="grid gap-4 lg:content-start">
        <Panel className="p-4">
          <div className="grid grid-cols-3 gap-3 text-center">
            <div>
              <p className="text-2xl font-semibold text-white">
                {snapshot.statistics.cardsPlayed}
              </p>
              <p className="text-xs text-zinc-500">cartes</p>
            </div>
            <div>
              <p className="text-2xl font-semibold text-white">
                {formatTime(snapshot.statistics.totalSeconds)}
              </p>
              <p className="text-xs text-zinc-500">temps</p>
            </div>
            <div>
              <p className="text-2xl font-semibold text-white">
                {snapshot.achievements.length}
              </p>
              <p className="text-xs text-zinc-500">succès</p>
            </div>
          </div>
        </Panel>
        <Panel className="p-4">
          <h2 className="flex items-center gap-2 text-lg font-semibold text-white">
            <History size={18} /> Historique
          </h2>
          <div className="mt-3 max-h-80 space-y-2 overflow-auto pr-1">
            {snapshot.history.slice(0, 10).map((entry) => (
              <div key={entry.id} className="rounded-lg bg-white/[0.045] p-3">
                <p className="text-sm text-zinc-200">{entry.text}</p>
                <p className="mt-1 text-xs text-zinc-500">
                  {entry.skipped ? "Passé" : entry.type}
                </p>
              </div>
            ))}
          </div>
        </Panel>
        <Panel className="p-4">
          <h2 className="flex items-center gap-2 text-lg font-semibold text-white">
            <Settings size={18} /> Succès
          </h2>
          <div className="mt-3 space-y-2">
            {snapshot.achievements.length === 0 ? (
              <p className="text-sm text-zinc-400">
                Les succès apparaissent pendant la partie.
              </p>
            ) : (
              snapshot.achievements.map((achievement) => (
                <div key={achievement.id} className="rounded-lg bg-white/[0.045] p-3">
                  <p className="text-sm font-semibold text-white">{achievement.title}</p>
                  <p className="text-xs text-zinc-400">{achievement.description}</p>
                </div>
              ))
            )}
          </div>
        </Panel>
        <Panel className="p-4">
          <h2 className="flex items-center gap-2 text-lg font-semibold text-white">
            <Search size={18} /> Bibliothèque
          </h2>
          <Input
            className="mt-3"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            aria-label="Rechercher par pack, tag ou mot-clé"
          />
          <div className="mt-3 max-h-80 space-y-2 overflow-auto pr-1">
            {libraryCards.map((card) => (
              <div key={card.id} className="rounded-lg bg-white/[0.045] p-3">
                <div className="mb-2 flex flex-wrap gap-1">
                  <Badge>{card.pack}</Badge>
                  <Badge>{card.type}</Badge>
                </div>
                <p className="text-sm text-zinc-200">{card.text}</p>
              </div>
            ))}
          </div>
        </Panel>
      </aside>
    </main>
  );
}
