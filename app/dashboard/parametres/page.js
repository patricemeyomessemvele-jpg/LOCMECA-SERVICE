import { createAdminClient } from "@/lib/supabase/admin";
import ParametresForm from "./ParametresForm";

export const dynamic = "force-dynamic";

export default async function ParametresPage() {
  const supabase = createAdminClient();
  const { data: gerant } = await supabase
    .from("config_gerant")
    .select("telephone, email")
    .eq("id", true)
    .single();

  return <ParametresForm initialGerant={gerant || { telephone: "", email: "" }} />;
}
