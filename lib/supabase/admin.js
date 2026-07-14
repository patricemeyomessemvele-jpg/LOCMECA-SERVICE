import { createClient as createSupabaseClient } from "@supabase/supabase-js";

// Client "admin" — clé de service (service_role), utilisé UNIQUEMENT dans du
// code serveur (Route Handlers). Il contourne les policies RLS, donc ne doit
// jamais être importé dans un composant client ni exposé au navigateur.
let adminClient;

export function createAdminClient() {
  if (!adminClient) {
    adminClient = createSupabaseClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL,
      process.env.SUPABASE_SERVICE_ROLE_KEY,
      { auth: { persistSession: false } }
    );
  }
  return adminClient;
}
