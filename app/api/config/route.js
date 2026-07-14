import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

export async function POST(request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ ok: false, error: "Non autorisé" }, { status: 401 });
  }

  const body = await request.json();
  const telephone = (body.telephone || "").toString().trim();
  const email = (body.email || "").toString().trim();

  const admin = createAdminClient();
  const { data, error } = await admin
    .from("config_gerant")
    .update({ telephone, email, updated_at: new Date().toISOString() })
    .eq("id", true)
    .select()
    .single();

  if (error) {
    console.error("Erreur d'enregistrement de la config gérant", error);
    return NextResponse.json({ ok: false, error: "Échec de l'enregistrement." }, { status: 500 });
  }

  return NextResponse.json({ ok: true, config: data });
}
