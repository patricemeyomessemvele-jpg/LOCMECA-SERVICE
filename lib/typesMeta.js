import { TreePine, Tent, Route as RouteIcon, Wrench, Users } from "lucide-react";
import { COLORS } from "@/lib/constants";

// Métadonnées d'affichage (icône + couleur) partagées entre le formulaire
// public et le tableau de bord, associées aux clés stockées en base.
export const TERRAIN_TYPES = [
  { key: "champ", label: "Champ", icon: TreePine, color: COLORS.primaryLight },
  { key: "camp", label: "Camp", icon: Tent, color: COLORS.khaki },
  { key: "route", label: "Bordure de route", icon: RouteIcon, color: COLORS.accent },
];

export const SERVICE_TYPES = [
  {
    key: "simple",
    label: "Location simple",
    description: "Vous récupérez la débroussailleuse et l'utilisez vous-même.",
    icon: Wrench,
    color: COLORS.primaryLight,
  },
  {
    key: "main_oeuvre",
    label: "Location + main d'œuvre",
    description: "Un opérateur LOCMECA vient effectuer le travail avec la machine.",
    icon: Users,
    color: COLORS.accent,
  },
];
