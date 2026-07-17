"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { motion } from "framer-motion";
import { Plus, Trash2 } from "lucide-react";
import { useMemo } from "react";
import { Controller, useFieldArray, useForm } from "react-hook-form";
import { z } from "zod";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Field, Input, Select } from "@/components/ui/field";
import { Panel } from "@/components/ui/panel";
import { packDefinitions } from "@/constants/packs";
import { createPlayer, useGameStore } from "@/stores/game-store";
import type { GameSettings, Intensity, PackId } from "@/types/game";

const schema = z.object({
  players: z
    .array(
      z.object({
        id: z.string(),
        name: z.string().min(2),
        gender: z.enum(["woman", "man", "nonbinary", "unspecified"]),
        orientation: z.enum(["straight", "gay", "bi", "pan", "ace", "unspecified"]),
        coupleId: z.string().optional(),
        shyness: z.number().min(1).max(5),
        score: z.number(),
        skips: z.number(),
      }),
    )
    .min(2)
    .max(16),
  settings: z.object({
    activePacks: z.array(z.string()).min(1),
    intensity: z.number().min(1).max(5),
    alcohol: z.boolean(),
    truthMode: z.enum(["truth", "dare", "mixed"]),
    specialFrequency: z.number().min(4).max(18),
    mode: z.enum(["party", "couple", "soft", "expert"]),
    expertOptions: z.object({
      avoidCouples: z.boolean(),
      favorUnderplayedPlayers: z.boolean(),
      allowSpecialCards: z.boolean(),
    }),
  }),
});

type SetupForm = z.infer<typeof schema>;

export function SetupWizard() {
  const startGame = useGameStore((state) => state.startGame);
  const defaultPlayers = useMemo(() => [1, 2, 3, 4].map(createPlayer), []);
  const { register, control, handleSubmit, watch, setValue } = useForm<SetupForm>({
    resolver: zodResolver(schema),
    defaultValues: {
      players: defaultPlayers,
      settings: {
        activePacks: packDefinitions
          .filter((pack) => pack.defaultEnabled)
          .map((pack) => pack.id),
        intensity: 2,
        alcohol: false,
        truthMode: "mixed",
        specialFrequency: 10,
        mode: "party",
        expertOptions: {
          avoidCouples: true,
          favorUnderplayedPlayers: true,
          allowSpecialCards: true,
        },
      },
    },
  });
  const { fields, append, remove } = useFieldArray({ control, name: "players" });
  const activePacks = watch("settings.activePacks") as PackId[];

  const submit = (values: SetupForm) => {
    const players = values.players.map(({ coupleId, ...player }) => ({
      ...player,
      shyness: player.shyness as Intensity,
      ...(coupleId ? { coupleId } : {}),
    }));
    const settings: GameSettings = {
      ...values.settings,
      activePacks: values.settings.activePacks as PackId[],
      intensity: values.settings.intensity as Intensity,
      playerCount: players.length,
    };
    void startGame(players, settings);
  };

  return (
    <main className="mx-auto grid w-full max-w-7xl gap-5 px-4 py-5 sm:px-6 lg:grid-cols-[1.1fr_0.9fr]">
      <section className="space-y-5">
        <div>
          <Badge>Configuration de partie</Badge>
          <h1 className="mt-4 max-w-3xl text-4xl font-semibold text-white sm:text-6xl">
            Velvet Party
          </h1>
          <p className="mt-3 max-w-2xl text-zinc-300">
            Une soirée fluide, consentante et adaptable, avec moteur probabiliste hors ligne.
          </p>
        </div>
        <Panel className="p-4 sm:p-5">
          <div className="mb-4 flex items-center justify-between gap-3">
            <h2 className="text-xl font-semibold text-white">Joueurs</h2>
            <Button
              type="button"
              variant="secondary"
              onClick={() => append(createPlayer(fields.length + 1))}
            >
              <Plus size={17} /> Ajouter
            </Button>
          </div>
          <div className="grid gap-3">
            {fields.map((field, index) => (
              <motion.div
                layout
                key={field.id}
                className="grid gap-3 rounded-lg border border-white/10 bg-white/[0.045] p-3 sm:grid-cols-[1.4fr_1fr_1fr_0.8fr_auto]"
              >
                <Field label="Nom">
                  <Input {...register(`players.${index}.name`)} />
                </Field>
                <Field label="Sexe">
                  <Select {...register(`players.${index}.gender`)}>
                    <option value="unspecified">Non précisé</option>
                    <option value="woman">Femme</option>
                    <option value="man">Homme</option>
                    <option value="nonbinary">Non-binaire</option>
                  </Select>
                </Field>
                <Field label="Orientation">
                  <Select {...register(`players.${index}.orientation`)}>
                    <option value="unspecified">Non précisée</option>
                    <option value="straight">Hétéro</option>
                    <option value="gay">Gay/lesbienne</option>
                    <option value="bi">Bi</option>
                    <option value="pan">Pan</option>
                    <option value="ace">Ace</option>
                  </Select>
                </Field>
                <Field label="Timidité">
                  <Input
                    type="number"
                    min={1}
                    max={5}
                    {...register(`players.${index}.shyness`, { valueAsNumber: true })}
                  />
                </Field>
                <button
                  type="button"
                  className="self-end rounded-lg p-3 text-zinc-400 transition hover:bg-white/10 hover:text-white"
                  onClick={() => remove(index)}
                  aria-label="Supprimer ce joueur"
                  disabled={fields.length <= 2}
                >
                  <Trash2 size={18} />
                </button>
              </motion.div>
            ))}
          </div>
        </Panel>
      </section>

      <form onSubmit={handleSubmit(submit)} className="space-y-5">
        <Panel className="p-4 sm:p-5">
          <h2 className="text-xl font-semibold text-white">Règles</h2>
          <div className="mt-4 grid gap-4">
            <Field label="Intensité">
              <Input
                type="range"
                min={1}
                max={5}
                {...register("settings.intensity", { valueAsNumber: true })}
              />
            </Field>
            <Field label="Mode Action ou Vérité">
              <Select {...register("settings.truthMode")}>
                <option value="mixed">Mix</option>
                <option value="truth">Uniquement Vérité</option>
                <option value="dare">Uniquement Action</option>
              </Select>
            </Field>
            <Field label="Fréquence des cartes spéciales">
              <Input
                type="number"
                min={4}
                max={18}
                {...register("settings.specialFrequency", { valueAsNumber: true })}
              />
            </Field>
            <Field label="Mode soirée">
              <Select {...register("settings.mode")}>
                <option value="party">Soirée</option>
                <option value="couple">Couple</option>
                <option value="soft">Soft</option>
                <option value="expert">Expert</option>
              </Select>
            </Field>
            <Controller
              control={control}
              name="settings.alcohol"
              render={({ field }) => (
                <label className="flex items-center justify-between rounded-lg border border-white/10 bg-white/[0.045] p-3 text-zinc-200">
                  Alcool activé
                  <input
                    type="checkbox"
                    checked={field.value}
                    onChange={field.onChange}
                    className="h-5 w-5 accent-pink-400"
                  />
                </label>
              )}
            />
            <Controller
              control={control}
              name="settings.expertOptions.allowSpecialCards"
              render={({ field }) => (
                <label className="flex items-center justify-between rounded-lg border border-white/10 bg-white/[0.045] p-3 text-zinc-200">
                  Cartes spéciales
                  <input
                    type="checkbox"
                    checked={field.value}
                    onChange={field.onChange}
                    className="h-5 w-5 accent-pink-400"
                  />
                </label>
              )}
            />
          </div>
        </Panel>
        <Panel className="p-4 sm:p-5">
          <h2 className="text-xl font-semibold text-white">Packs</h2>
          <div className="mt-4 grid gap-2">
            {packDefinitions.map((pack) => {
              const checked = activePacks.includes(pack.id);
              return (
                <label
                  key={pack.id}
                  className="grid cursor-pointer grid-cols-[auto_1fr] gap-3 rounded-lg border border-white/10 bg-white/[0.045] p-3 transition hover:bg-white/[0.075]"
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={(event) => {
                      const next = event.target.checked
                        ? [...activePacks, pack.id]
                        : activePacks.filter((id) => id !== pack.id);
                      setValue("settings.activePacks", next, { shouldValidate: true });
                    }}
                    className="mt-1 h-5 w-5 accent-pink-400"
                  />
                  <span>
                    <span className="font-semibold text-white">{pack.name}</span>
                    <span className="block text-sm text-zinc-400">{pack.description}</span>
                  </span>
                </label>
              );
            })}
          </div>
          <Button className="mt-5 w-full" type="submit">
            Commencer la partie
          </Button>
        </Panel>
      </form>
    </main>
  );
}
