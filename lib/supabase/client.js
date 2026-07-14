"use client";

import { createBrowserClient } from "@supabase/ssr";

// Client Supabase côté navigateur — utilisé uniquement pour l'authentification
// du gérant (email + mot de passe). Aucune donnée métier ne transite par ce
// client : les demandes, notifications et la config passent par les routes
// API serveur (voir lib/supabase/admin.js).
export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );
}
