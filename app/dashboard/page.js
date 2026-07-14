import { createAdminClient } from "@/lib/supabase/admin";
import DashboardView from "./DashboardView";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const supabase = createAdminClient();

  const [demandesRes, notificationsRes, gerantRes] = await Promise.all([
    supabase.from("demandes").select("*").order("date_creation", { ascending: false }),
    supabase.from("notifications").select("*").order("date_envoi", { ascending: false }).limit(10),
    supabase.from("config_gerant").select("telephone, email").eq("id", true).single(),
  ]);

  return (
    <DashboardView
      demandes={demandesRes.data || []}
      notifications={notificationsRes.data || []}
      gerant={gerantRes.data || { telephone: "", email: "" }}
    />
  );
}
