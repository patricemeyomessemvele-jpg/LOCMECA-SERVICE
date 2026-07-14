import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

// Génère une URL signée à courte durée de vie pour consulter une photo de
// pièce d'identité — jamais d'accès public direct au bucket privé. Réservé
// au gérant connecté.
export async function GET(request, { params }) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
  }

  const { id } = await params;
  const admin = createAdminClient();
  const { data: demande } = await admin
    .from("demandes")
    .select("photo_piece_path")
    .eq("id", id)
    .single();

  if (!demande?.photo_piece_path) {
    return NextResponse.json({ error: "Photo introuvable" }, { status: 404 });
  }

  const { data: signed, error } = await admin.storage
    .from("pieces-identite")
    .createSignedUrl(demande.photo_piece_path, 60);

  if (error || !signed) {
    return NextResponse.json({ error: "Impossible de générer le lien" }, { status: 500 });
  }

  return NextResponse.redirect(signed.signedUrl);
}
