export type SpecialtyKey = "urgences" | "bloc" | "pediatrie" | "psychiatrie" | "reanimation";

export interface Specialty {
  key: SpecialtyKey;
  title: string;
  service: string;
  description: string;
  traits: string[];
}

export const SPECIALTIES: Record<SpecialtyKey, Specialty> = {
  urgences: {
    key: "urgences", title: "L'Adrénaline Pure", service: "Urgences",
    description: "Tu gardes ton sang-froid quand tout s'accélère. Tu tries, tu décides, tu agis : chaque minute compte et tu adores ça.",
    traits: ["Réactif", "Décisif", "Résistant au stress"],
  },
  bloc: {
    key: "bloc", title: "Le Métronome de Précision", service: "Bloc Opératoire",
    description: "Rigueur, asepsie, gestes parfaits. Rien ne t'échappe et l'équipe chirurgicale peut compter sur toi les yeux fermés.",
    traits: ["Méticuleux", "Concentré", "Organisé"],
  },
  pediatrie: {
    key: "pediatrie", title: "Le Cœur d'Or", service: "Pédiatrie & Néonatalogie",
    description: "Ta douceur rassure les plus petits et leurs parents. Tu transformes un soin difficile en moment de confiance.",
    traits: ["Patient", "Doux", "Rassurant"],
  },
  psychiatrie: {
    key: "psychiatrie", title: "L'Écoute Bienveillante", service: "Psychiatrie & Santé Mentale",
    description: "Tu entends ce qui n'est pas dit. Ta présence et ton écoute sont un soin à part entière.",
    traits: ["Empathique", "Calme", "Observateur"],
  },
  reanimation: {
    key: "reanimation", title: "L'Expert Vigilant", service: "Réanimation & Soins Intensifs",
    description: "Scopes, alarmes, protocoles : tu surveilles tout et tu anticipes la moindre dégradation avant qu'elle n'arrive.",
    traits: ["Analytique", "Vigilant", "Technique"],
  },
};

export interface QuizQuestion {
  question: string;
  answers: { label: string; specialty: SpecialtyKey }[];
}

export const QUESTIONS: QuizQuestion[] = [
  {
    question: "En stage, une alarme retentit dans le couloir. Ton premier réflexe ?",
    answers: [
      { label: "Je cours voir ce qui se passe, prêt(e) à agir", specialty: "urgences" },
      { label: "Je vérifie calmement les paramètres sur le scope", specialty: "reanimation" },
      { label: "Je rassure le patient à côté de moi qui s'inquiète", specialty: "psychiatrie" },
      { label: "Je prépare le matériel au cas où on en aurait besoin", specialty: "bloc" },
      { label: "Je pense d'abord à l'enfant de la chambre 3 qui a peur du bruit", specialty: "pediatrie" },
    ],
  },
  {
    question: "Ton TP préféré à l'institut ?",
    answers: [
      { label: "Le lavage chirurgical des mains et l'habillage stérile", specialty: "bloc" },
      { label: "Les gestes de premiers secours et la RCP", specialty: "urgences" },
      { label: "La lecture d'ECG et la surveillance des constantes", specialty: "reanimation" },
      { label: "Les jeux de rôle d'entretien infirmier", specialty: "psychiatrie" },
      { label: "Les soins au nouveau-né", specialty: "pediatrie" },
    ],
  },
  {
    question: "Ton carburant pendant une nuit de garde ?",
    answers: [
      { label: "Un café serré avalé en 30 secondes", specialty: "urgences" },
      { label: "Le silence et une check-list parfaitement remplie", specialty: "bloc" },
      { label: "Les dessins que les petits patients m'ont offerts", specialty: "pediatrie" },
      { label: "Une vraie conversation avec un patient qui n'arrive pas à dormir", specialty: "psychiatrie" },
      { label: "Le bip régulier et rassurant des moniteurs", specialty: "reanimation" },
    ],
  },
  {
    question: "Ce que tes amis disent de toi ?",
    answers: [
      { label: "« Toujours calme, même quand tout s'écroule »", specialty: "reanimation" },
      { label: "« Tu as une patience infinie »", specialty: "pediatrie" },
      { label: "« Perfectionniste jusqu'au bout des ongles »", specialty: "bloc" },
      { label: "« On peut tout te raconter »", specialty: "psychiatrie" },
      { label: "« Tu ne tiens pas en place ! »", specialty: "urgences" },
    ],
  },
  {
    question: "La plus belle récompense pour toi ?",
    answers: [
      { label: "Un sourire d'enfant après un soin réussi", specialty: "pediatrie" },
      { label: "Un patient stabilisé après une prise en charge rapide", specialty: "urgences" },
      { label: "Une intervention qui s'est déroulée sans le moindre accroc", specialty: "bloc" },
      { label: "Un patient qui reprend confiance en lui", specialty: "psychiatrie" },
      { label: "Voir des constantes revenir à la normale grâce à ta surveillance", specialty: "reanimation" },
    ],
  },
  {
    question: "Ton environnement de travail idéal ?",
    answers: [
      { label: "Imprévisible, chaque jour est différent", specialty: "urgences" },
      { label: "Ultra-structuré, chaque geste a sa place", specialty: "bloc" },
      { label: "Coloré, joyeux et plein de vie", specialty: "pediatrie" },
      { label: "Calme, propice à l'échange", specialty: "psychiatrie" },
      { label: "Technique, entouré de machines de pointe", specialty: "reanimation" },
    ],
  },
];

/** Picks the specialty chosen most often; ties go to the one chosen earliest. */
export function computeResult(answers: SpecialtyKey[]): SpecialtyKey {
  const counts = new Map<SpecialtyKey, number>();
  answers.forEach((k) => counts.set(k, (counts.get(k) ?? 0) + 1));
  let best: SpecialtyKey = answers[0] ?? "urgences";
  let bestCount = 0;
  for (const k of answers) {
    const c = counts.get(k)!;
    if (c > bestCount) { best = k; bestCount = c; }
  }
  return best;
}
