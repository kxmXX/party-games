# Velvet Party

Velvet Party est une PWA gratuite de jeux de soirée pour adultes consentants. Elle fonctionne entièrement côté client avec Next.js 15, React 19, TypeScript strict, Tailwind CSS, Framer Motion, Zustand, React Hook Form, Zod, IndexedDB, Local Storage et service worker.

## Fonctionnalités

- Consentement obligatoire au premier lancement.
- Partie configurable : joueurs, sexe, orientation, couples, timidité, alcool, packs, intensité et cartes spéciales.
- Moteur indépendant de l'UI : règles, probabilités, anti-répétition, équilibrage des catégories, joueurs et cartes spéciales.
- Packs extensibles en JSON avec plusieurs milliers de cartes générées et typées.
- Sauvegarde automatique IndexedDB, reprise de partie, historique, favoris, statistiques, succès, import/export JSON.
- PWA installable et jouable hors ligne après chargement initial.

## Installation

```bash
npm install
npm run generate:cards
npm run dev
```

## Validation

```bash
npm run validate
```

Pour la meilleure compatibilité avec ESLint et les outils récents, utilisez Node.js 20.19+ ou 22.13+.

## Architecture

- `src/engine` : moteur de jeu pur et testable.
- `src/features` : parcours produit par domaine.
- `src/components/ui` : primitives UI réutilisables.
- `src/stores` : état applicatif Zustand.
- `src/services` : persistance, import/export et APIs navigateur.
- `src/data/cards` : base JSON extensible.
- `public` : manifeste, icônes et service worker.
