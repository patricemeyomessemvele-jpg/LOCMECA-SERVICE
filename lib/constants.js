// Design tokens et données de référence partagées entre le formulaire public
// et le tableau de bord — repris tels quels du prototype `locmeca-services.jsx`.

export const COLORS = {
  bg: "#EDE8DA",
  bgDark: "#20281A",
  primary: "#2F3D22",
  primaryLight: "#4A5C34",
  accent: "#E2570C",
  accentLight: "#F2895A",
  khaki: "#C9BB94",
  card: "#FBF9F2",
  text: "#221F1A",
  textLight: "#6B6555",
  line: "#D8D0BC",
};

export const TERRAIN_KEYS = ["champ", "camp", "route"];

export const TERRAIN_LABELS = {
  champ: "Champ",
  camp: "Camp",
  route: "Bordure de route",
};

export const ID_TYPES = ["CNI", "Passeport", "Permis de conduire", "Carte consulaire"];

export const SERVICE_TYPES_META = {
  simple: {
    label: "Location simple",
    description: "Vous récupérez la débroussailleuse et l'utilisez vous-même.",
  },
  main_oeuvre: {
    label: "Location + main d'œuvre",
    description: "Un opérateur LOCMECA vient effectuer le travail avec la machine.",
  },
};
