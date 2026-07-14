import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { sendSms } from "@/lib/sms";
import { TERRAIN_LABELS, SERVICE_TYPES_META } from "@/lib/constants";

const MAX_PHOTO_BYTES = 8 * 1024 * 1024;
const REQUIRED_FIELDS = [
  "nom",
  "prenom",
  "typePiece",
  "numeroPiece",
  "telephone",
  "village",
  "typeTerrain",
  "typeService",
];

export async function POST(request) {
  let formData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json({ ok: false, error: "Requête invalide." }, { status: 400 });
  }

  const fields = {};
  for (const key of REQUIRED_FIELDS) {
    fields[key] = (formData.get(key) || "").toString().trim();
  }

  const missing = REQUIRED_FIELDS.filter((key) => !fields[key]);
  if (missing.length > 0) {
    return NextResponse.json(
      { ok: false, error: "Merci de renseigner tous les champs obligatoires." },
      { status: 400 }
    );
  }

  if (!TERRAIN_LABELS[fields.typeTerrain]) {
    return NextResponse.json({ ok: false, error: "Type de zone invalide." }, { status: 400 });
  }
  if (!SERVICE_TYPES_META[fields.typeService]) {
    return NextResponse.json({ ok: false, error: "Formule de location invalide." }, { status: 400 });
  }

  const photo = formData.get("photo");
  if (!photo || typeof photo === "string") {
    return NextResponse.json(
      { ok: false, error: "La photo de la pièce d'identité est obligatoire." },
      { status: 400 }
    );
  }
  if (photo.size > MAX_PHOTO_BYTES) {
    return NextResponse.json({ ok: false, error: "La photo est trop volumineuse." }, { status: 400 });
  }

  const supabase = createAdminClient();

  const photoPath = `${crypto.randomUUID()}.jpg`;
  const photoBuffer = Buffer.from(await photo.arrayBuffer());
  const { error: uploadError } = await supabase.storage
    .from("pieces-identite")
    .upload(photoPath, photoBuffer, { contentType: "image/jpeg", upsert: false });

  if (uploadError) {
    console.error("Erreur d'upload de la photo", uploadError);
    return NextResponse.json(
      { ok: false, error: "La photo n'a pas pu être enregistrée. Réessayez." },
      { status: 500 }
    );
  }

  const { data: demande, error: insertError } = await supabase
    .from("demandes")
    .insert({
      nom: fields.nom,
      prenom: fields.prenom,
      type_piece: fields.typePiece,
      numero_piece: fields.numeroPiece,
      telephone: fields.telephone,
      village: fields.village,
      type_terrain: fields.typeTerrain,
      type_service: fields.typeService,
      photo_piece_path: photoPath,
    })
    .select()
    .single();

  if (insertError) {
    console.error("Erreur d'enregistrement de la demande", insertError);
    await supabase.storage.from("pieces-identite").remove([photoPath]);
    return NextResponse.json(
      { ok: false, error: "La demande n'a pas pu être enregistrée. Réessayez." },
      { status: 500 }
    );
  }

  const { data: gerant } = await supabase.from("config_gerant").select("telephone").eq("id", true).single();

  const terrainLabel = TERRAIN_LABELS[fields.typeTerrain];
  const serviceLabel = SERVICE_TYPES_META[fields.typeService].label;
  const message = `Nouvelle demande LOCMECA: ${fields.prenom} ${fields.nom} - ${terrainLabel} a ${fields.village} (${serviceLabel}). Contact client: ${fields.telephone}.`;

  const smsResult = await sendSms({ to: gerant?.telephone, body: message });

  const { data: notification } = await supabase
    .from("notifications")
    .insert({
      demande_id: demande.id,
      destinataire: gerant?.telephone || null,
      message,
      canal: "SMS",
      statut: smsResult.statut,
    })
    .select()
    .single();

  return NextResponse.json({ ok: true, demande, notification });
}
