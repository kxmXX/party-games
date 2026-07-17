import { mkdirSync, writeFileSync } from "node:fs";

const packs = [
  ["truth-or-dare", ["truth", "dare"], ["complicité", "audace", "rythme"]],
  ["classic", ["truth", "dare"], ["accessible", "drôle", "warmup"]],
  ["chill", ["truth", "dare", "mini"], ["fun", "léger", "spontané"]],
  ["deep", ["truth", "dilemma"], ["valeurs", "émotions", "relations"]],
  ["flirt", ["truth", "dare"], ["séduction", "regard", "compliment"]],
  ["couple", ["truth", "dare"], ["couple", "intimité", "attention"]],
  ["daring", ["truth", "dare"], ["sensuel", "provocateur", "consentement"]],
  ["chaos", ["special", "mini"], ["chaos", "vote", "roulette"]],
  ["never-have-i-ever", ["never"], ["expérience", "révélation", "souvenir"]],
  ["most-likely", ["likely"], ["vote", "groupe", "débat"]],
  ["dilemmas", ["dilemma"], ["choix", "débat", "impossible"]],
  ["mini-games", ["mini", "special"], ["duel", "rapid-fire", "quiz"]],
];

const truthSubjects = [
  "une habitude que tes amis sous-estiment",
  "un souvenir de soirée qui te fait encore sourire",
  "une limite personnelle que tu veux voir respectée",
  "la qualité que tu trouves la plus attirante",
  "une décision récente dont tu es fier",
  "un compliment que tu aimerais recevoir plus souvent",
  "une chose que tu caches parce qu'elle te rend vulnérable",
  "le type d'énergie qui te met immédiatement à l'aise",
  "une rencontre qui a changé ton point de vue",
  "un moment où tu as osé dire non",
];

const dareActions = [
  "improvise un toast de dix secondes pour {other}",
  "fais deviner un film sans parler pendant trente secondes",
  "choisis une chanson et lance un refrain en playback",
  "donne un compliment précis à {other}",
  "invente une poignée de main avec {other}",
  "mime ton arrivée idéale dans un club privé",
  "échange ta place avec {other} jusqu'à la prochaine carte",
  "fais rire le groupe sans toucher personne",
  "raconte une anecdote en exagérant comme dans une bande-annonce",
  "choisis deux personnes qui doivent faire un duel de regard de dix secondes",
];

const deepPrompts = [
  "Qu'est-ce qui te donne confiance dans une relation ?",
  "Quelle valeur refuses-tu de négocier ?",
  "Quand te sens-tu vraiment écouté ?",
  "Quelle émotion as-tu appris à mieux gérer ?",
  "Qu'est-ce qui rend une amitié durable selon toi ?",
];

const flirtPrompts = [
  "Quel détail chez quelqu'un peut te faire craquer rapidement ?",
  "Quel compliment te semble le plus sincère ?",
  "Décris ton date idéal en trois mots.",
  "Quel regard dans la pièce te semble le plus mystérieux ?",
  "Quelle énergie te donne envie de te rapprocher ?",
];

const couplePrompts = [
  "{couple}, dites chacun une attention que vous aimeriez recevoir cette semaine.",
  "{couple}, échangez un souvenir qui vous fait sourire.",
  "{couple}, choisissez une chanson qui vous représente.",
  "{couple}, donnez-vous un compliment que le groupe n'entend pas souvent.",
  "{couple}, décidez ensemble d'un mini-rituel pour la prochaine soirée.",
];

const specialTypes = [
  "duel",
  "vote",
  "chaos",
  "joker",
  "roulette",
  "immunity",
  "double",
  "surprise",
  "swap",
  "reverse",
];
const miniTypes = [
  "Truth or Shot",
  "défi alcool",
  "rapid fire",
  "mime",
  "dessin",
  "mémoire",
  "vote secret",
  "duel",
  "battle royale",
  "roulette",
  "speed challenge",
  "quiz",
];
const skipPenalties = [
  "{player} distribue un compliment à la personne de son choix.",
  "{player} fait un toast soft pour le groupe.",
  "{player} choisit la prochaine musique.",
  "{player} prend dix secondes pour respirer et relance l'ambiance.",
  "{player} offre un joker verbal à {other}.",
];

function intensity(index) {
  return (index % 5) + 1;
}

function categoryToType(category, index) {
  if (category === "truth") return "truth";
  if (category === "dare") return "dare";
  if (category === "never") return "never";
  if (category === "likely") return "likely";
  if (category === "dilemma") return "dilemma";
  if (category === "mini") return "mini";
  return specialTypes[index % specialTypes.length];
}

function textFor(pack, category, index) {
  const a = truthSubjects[index % truthSubjects.length];
  const b = truthSubjects[(index + 3) % truthSubjects.length];
  if (pack === "deep")
    return deepPrompts[index % deepPrompts.length] + " Donne un exemple concret.";
  if (pack === "flirt")
    return (
      flirtPrompts[index % flirtPrompts.length] +
      " Réponds sans désigner quelqu'un qui serait mal à l'aise."
    );
  if (pack === "couple") return couplePrompts[index % couplePrompts.length];
  if (pack === "daring") {
    return category === "truth"
      ? "Quelle tension subtile te plaît, tant que tout le monde est clairement d'accord ?"
      : "{player}, propose à {other} un défi sensuel non tactile et accepte immédiatement un refus.";
  }
  if (pack === "never-have-i-ever")
    return (
      "Je n'ai jamais " +
      a +
      ". Ceux qui l'ont déjà vécu lèvent la main ou boivent une gorgée si l'alcool est activé."
    );
  if (pack === "most-likely")
    return (
      "Qui est le plus susceptible de transformer " +
      a +
      " en histoire légendaire ? Votez en même temps."
    );
  if (pack === "dilemmas")
    return (
      "Tu dois choisir entre révéler " +
      a +
      " ou abandonner " +
      b +
      " pendant un an. Explique ton choix."
    );
  if (pack === "chaos")
    return "Carte chaos : le groupe vote entre duel, échange de place ou règle inversée pour le prochain tour.";
  if (pack === "mini-games")
    return (
      miniTypes[index % miniTypes.length] +
      " : {player} affronte {other} pendant trente secondes. Le groupe arbitre avec bienveillance."
    );
  if (category === "truth")
    return "{player}, révèle " + a + " et laisse le groupe poser une seule question de suivi.";
  if (category === "dare") return "{player}, " + dareActions[index % dareActions.length] + ".";
  return "Carte surprise : {player} choisit entre un mini-duel, un vote secret ou une immunité pour le prochain tour.";
}

function conditionsFor(pack, category, index) {
  const result = {};
  if (pack === "couple") result.coupleOnly = true;
  if (pack === "daring") result.minShyness = 2;
  if (category === "special" && index % 3 === 0) result.minPlayers = undefined;
  if (index % 17 === 0) result.requiresAlcohol = true;
  if (index % 19 === 0) result.forbidsAlcohol = true;
  return Object.keys(result).length ? result : undefined;
}

const cards = [];
for (const [pack, categories, tags] of packs) {
  const count = pack === "chaos" || pack === "mini-games" ? 180 : 280;
  for (let index = 0; index < count; index += 1) {
    const category = categories[index % categories.length];
    const card = {
      id: pack + "-" + String(index + 1).padStart(4, "0"),
      pack,
      category,
      type: categoryToType(category, index),
      intensity: intensity(index),
      weight: 1 + (index % 7) / 10,
      minPlayers: pack === "couple" ? 2 : category === "special" || category === "mini" ? 3 : 2,
      tags: [...tags, "fr", "offline", "consentement"],
      text: textFor(pack, category, index),
      alternative:
        index % 4 === 0
          ? "Version douce : chacun peut répondre par un mot ou passer sans justification."
          : undefined,
      skipPenalty: skipPenalties[index % skipPenalties.length],
      conditions: conditionsFor(pack, category, index),
    };
    cards.push(card);
  }
}

mkdirSync("src/data/cards", { recursive: true });
writeFileSync("src/data/cards/generated.fr.json", JSON.stringify(cards, null, 2) + "\n");
console.log("Generated " + cards.length + " cards.");
