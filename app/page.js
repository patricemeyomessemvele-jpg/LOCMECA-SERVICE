"use client";

import { useState } from "react";
import {
  User,
  CreditCard,
  MapPin,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  ClipboardList,
  Phone,
  Loader2,
  Camera,
  ImageOff,
  MessageSquareText,
} from "lucide-react";
import Header from "@/components/Header";
import GaugeStep from "@/components/GaugeStep";
import { Field, TextInput, inputStyle, PrimaryButton, SecondaryButton } from "@/components/FormControls";
import { resizeImageFile } from "@/lib/resizeImage";
import { COLORS, ID_TYPES } from "@/lib/constants";
import { TERRAIN_TYPES, SERVICE_TYPES } from "@/lib/typesMeta";

const emptyForm = {
  nom: "",
  prenom: "",
  typePiece: ID_TYPES[0],
  numeroPiece: "",
  telephone: "",
  village: "",
  typeTerrain: "",
  typeService: "",
};

export default function RequestPage() {
  const [step, setStep] = useState(1);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [scanLoading, setScanLoading] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [photoBlob, setPhotoBlob] = useState(null);
  const [photoPreviewUrl, setPhotoPreviewUrl] = useState("");
  const [lastNotification, setLastNotification] = useState(null);

  const update = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const handleScanUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setScanLoading(true);
    setError("");
    try {
      const blob = await resizeImageFile(file);
      setPhotoBlob(blob);
      setPhotoPreviewUrl((prev) => {
        if (prev) URL.revokeObjectURL(prev);
        return URL.createObjectURL(blob);
      });
    } catch (err) {
      console.error(err);
      setError("Impossible de lire cette image, réessayez avec une autre photo.");
    } finally {
      setScanLoading(false);
    }
  };

  const validateStep1 = () => {
    if (!form.nom.trim() || !form.prenom.trim() || !form.numeroPiece.trim() || !form.telephone.trim()) {
      setError("Merci de remplir tous les champs pour continuer.");
      return false;
    }
    setError("");
    return true;
  };

  const validateScanStep = () => {
    if (!photoBlob) {
      setError("Merci de scanner ou photographier la pièce d'identité avant de continuer.");
      return false;
    }
    setError("");
    return true;
  };

  const validateStep3 = () => {
    if (!form.village.trim() || !form.typeTerrain) {
      setError("Indiquez le village et le type de zone à débroussailler.");
      return false;
    }
    setError("");
    return true;
  };

  const validateStep4 = () => {
    if (!form.typeService) {
      setError("Choisissez une formule : location simple ou avec main d'œuvre.");
      return false;
    }
    setError("");
    return true;
  };

  const goNext = () => {
    if (step === 1 && validateStep1()) setStep(2);
    else if (step === 2 && validateScanStep()) setStep(3);
    else if (step === 3 && validateStep3()) setStep(4);
  };

  const submitRequest = async () => {
    if (!validateStep4()) return;
    setSaving(true);
    setError("");
    try {
      const body = new FormData();
      Object.entries(form).forEach(([key, value]) => body.append(key, value));
      body.append("photo", photoBlob, "piece-identite.jpg");

      const res = await fetch("/api/demandes", { method: "POST", body });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        throw new Error(data.error || "Échec de la sauvegarde");
      }

      setLastNotification(data.notification || null);
      setStep(5);
    } catch (e) {
      console.error(e);
      setError("La demande n'a pas pu être enregistrée. Réessayez.");
    } finally {
      setSaving(false);
    }
  };

  const resetForm = () => {
    if (photoPreviewUrl) URL.revokeObjectURL(photoPreviewUrl);
    setForm(emptyForm);
    setPhotoBlob(null);
    setPhotoPreviewUrl("");
    setStep(1);
    setError("");
    setLastNotification(null);
  };

  return (
    <div style={{ minHeight: "100vh" }}>
      <Header authenticated={false} />

      <main style={{ maxWidth: 760, margin: "0 auto", padding: "32px 20px 60px" }}>
        <div
          style={{
            background: COLORS.card,
            borderRadius: 14,
            padding: "32px 28px",
            border: `1px solid ${COLORS.line}`,
          }}
        >
          {step < 5 && (
            <div style={{ display: "flex", justifyContent: "center", marginBottom: 20 }}>
              <GaugeStep
                step={step}
                total={4}
                label={
                  step === 1
                    ? "Identification"
                    : step === 2
                    ? "Pièce d'identité"
                    : step === 3
                    ? "Détails de la demande"
                    : "Formule de location"
                }
              />
            </div>
          )}

          {step === 1 && (
            <div>
              <h2 style={titleStyle}>Qui êtes-vous ?</h2>
              <p style={subtitleStyle}>
                Ces informations nous permettent de confirmer votre identité avant chaque location.
              </p>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
                <Field label="Nom" icon={User}>
                  <TextInput value={form.nom} onChange={update("nom")} placeholder="ex. MESSOLO" />
                </Field>
                <Field label="Prénom" icon={User}>
                  <TextInput value={form.prenom} onChange={update("prenom")} placeholder="ex. HONORINE BALBINE" />
                </Field>
              </div>
              <Field label="Type de pièce d'identité" icon={CreditCard}>
                <select value={form.typePiece} onChange={update("typePiece")} style={{ ...inputStyle, cursor: "pointer" }}>
                  {ID_TYPES.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Numéro de la pièce d'identité" icon={CreditCard}>
                <TextInput
                  value={form.numeroPiece}
                  onChange={update("numeroPiece")}
                  placeholder="Numéro figurant sur le document"
                />
              </Field>
              <Field label="Téléphone" icon={Phone}>
                <TextInput
                  value={form.telephone}
                  onChange={update("telephone")}
                  placeholder="Pour vous recontacter au sujet de la demande"
                />
              </Field>

              {error && <p style={errorStyle}>{error}</p>}

              <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 12 }}>
                <PrimaryButton onClick={goNext} icon={ArrowRight} iconRight>
                  Suivant
                </PrimaryButton>
              </div>
            </div>
          )}

          {step === 2 && (
            <div>
              <h2 style={titleStyle}>Scan de la pièce d&apos;identité</h2>
              <p style={subtitleStyle}>
                Prenez une photo nette du recto de votre {form.typePiece.toLowerCase()}. Elle est conservée avec
                votre demande pour vérification.
              </p>

              <div
                style={{
                  border: `2px dashed ${photoPreviewUrl ? COLORS.primary : COLORS.line}`,
                  borderRadius: 12,
                  padding: 20,
                  textAlign: "center",
                  marginBottom: 16,
                  background: "#fff",
                }}
              >
                {photoPreviewUrl ? (
                  <img
                    src={photoPreviewUrl}
                    alt="Aperçu de la pièce d'identité scannée"
                    style={{ maxWidth: "100%", maxHeight: 220, borderRadius: 8, marginBottom: 12 }}
                  />
                ) : (
                  <div style={{ color: COLORS.textLight, marginBottom: 12 }}>
                    <ImageOff size={36} style={{ marginBottom: 8 }} />
                    <div>Aucune photo enregistrée pour le moment</div>
                  </div>
                )}

                <label
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 8,
                    padding: "10px 18px",
                    borderRadius: 7,
                    cursor: "pointer",
                    fontFamily: "var(--font-barlow-condensed)",
                    fontWeight: 700,
                    textTransform: "uppercase",
                    fontSize: 14,
                    letterSpacing: 0.5,
                    color: COLORS.primary,
                    border: `1.5px solid ${COLORS.primary}`,
                  }}
                >
                  <Camera size={18} />
                  {scanLoading ? "Traitement..." : photoPreviewUrl ? "Reprendre la photo" : "Scanner / Prendre une photo"}
                  <input
                    type="file"
                    accept="image/*"
                    capture="environment"
                    onChange={handleScanUpload}
                    style={{ display: "none" }}
                  />
                </label>
              </div>

              {error && <p style={errorStyle}>{error}</p>}

              <div style={{ display: "flex", justifyContent: "space-between", marginTop: 12 }}>
                <SecondaryButton onClick={() => setStep(1)} icon={ArrowLeft}>
                  Retour
                </SecondaryButton>
                <PrimaryButton onClick={goNext} icon={ArrowRight} iconRight disabled={scanLoading}>
                  Suivant
                </PrimaryButton>
              </div>
            </div>
          )}

          {step === 3 && (
            <div>
              <h2 style={titleStyle}>Où intervenir ?</h2>
              <p style={subtitleStyle}>Précisez le village et le type de zone à débroussailler.</p>
              <Field label="Village" icon={MapPin}>
                <TextInput value={form.village} onChange={update("village")} placeholder="Nom du village" />
              </Field>

              <span style={sectionLabelStyle}>Type de zone</span>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 12, marginBottom: 12 }}>
                {TERRAIN_TYPES.map((t) => {
                  const Icon = t.icon;
                  const selected = form.typeTerrain === t.key;
                  return (
                    <button
                      key={t.key}
                      onClick={() => setForm((f) => ({ ...f, typeTerrain: t.key }))}
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        gap: 8,
                        padding: "18px 8px",
                        borderRadius: 10,
                        cursor: "pointer",
                        border: selected ? `2px solid ${COLORS.accent}` : `1.5px solid ${COLORS.line}`,
                        background: selected ? `${COLORS.accent}14` : "#fff",
                      }}
                    >
                      <Icon size={26} color={selected ? COLORS.accent : COLORS.primary} />
                      <span
                        style={{
                          fontFamily: "var(--font-barlow-condensed)",
                          fontWeight: 700,
                          fontSize: 14,
                          textTransform: "uppercase",
                          color: selected ? COLORS.accent : COLORS.text,
                          textAlign: "center",
                        }}
                      >
                        {t.label}
                      </span>
                    </button>
                  );
                })}
              </div>

              {error && <p style={errorStyle}>{error}</p>}

              <div style={{ display: "flex", justifyContent: "space-between", marginTop: 20 }}>
                <SecondaryButton onClick={() => setStep(2)} icon={ArrowLeft}>
                  Retour
                </SecondaryButton>
                <PrimaryButton onClick={goNext} icon={ArrowRight} iconRight>
                  Suivant
                </PrimaryButton>
              </div>
            </div>
          )}

          {step === 4 && (
            <div>
              <h2 style={titleStyle}>Quelle formule ?</h2>
              <p style={subtitleStyle}>Choisissez si vous souhaitez la machine seule ou avec un opérateur LOCMECA.</p>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, marginBottom: 12 }}>
                {SERVICE_TYPES.map((s) => {
                  const Icon = s.icon;
                  const selected = form.typeService === s.key;
                  return (
                    <button
                      key={s.key}
                      onClick={() => setForm((f) => ({ ...f, typeService: s.key }))}
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        textAlign: "center",
                        gap: 8,
                        padding: "22px 14px",
                        borderRadius: 10,
                        cursor: "pointer",
                        border: selected ? `2px solid ${COLORS.accent}` : `1.5px solid ${COLORS.line}`,
                        background: selected ? `${COLORS.accent}14` : "#fff",
                      }}
                    >
                      <Icon size={30} color={selected ? COLORS.accent : COLORS.primary} />
                      <span
                        style={{
                          fontFamily: "var(--font-barlow-condensed)",
                          fontWeight: 700,
                          fontSize: 15,
                          textTransform: "uppercase",
                          color: selected ? COLORS.accent : COLORS.text,
                        }}
                      >
                        {s.label}
                      </span>
                      <span style={{ fontSize: 12.5, color: COLORS.textLight, lineHeight: 1.3 }}>{s.description}</span>
                    </button>
                  );
                })}
              </div>

              {error && <p style={errorStyle}>{error}</p>}

              <div style={{ display: "flex", justifyContent: "space-between", marginTop: 20 }}>
                <SecondaryButton onClick={() => setStep(3)} icon={ArrowLeft}>
                  Retour
                </SecondaryButton>
                <PrimaryButton onClick={submitRequest} disabled={saving} icon={saving ? Loader2 : ArrowRight} iconRight>
                  {saving ? "Envoi..." : "Envoyer la demande"}
                </PrimaryButton>
              </div>
            </div>
          )}

          {step === 5 && (
            <div style={{ textAlign: "center", padding: "20px 0" }}>
              <CheckCircle2 size={56} color={COLORS.primary} style={{ marginBottom: 12 }} />
              <h2 style={titleStyle}>Demande enregistrée</h2>
              <p style={{ color: COLORS.textLight, marginBottom: 20 }}>
                Merci {form.prenom} {form.nom}, nous vous recontacterons au {form.telephone} pour organiser
                l&apos;intervention à <strong>{form.village}</strong>.
              </p>

              {lastNotification && (
                <div
                  style={{
                    display: "inline-flex",
                    alignItems: "flex-start",
                    gap: 10,
                    textAlign: "left",
                    background: `${COLORS.primary}0f`,
                    border: `1px solid ${COLORS.primary}33`,
                    borderRadius: 10,
                    padding: "12px 16px",
                    marginBottom: 24,
                    maxWidth: 440,
                  }}
                >
                  <MessageSquareText size={20} color={COLORS.primary} style={{ flexShrink: 0, marginTop: 2 }} />
                  <div style={{ fontSize: 13, color: COLORS.text }}>
                    <strong>
                      {lastNotification.statut === "envoye"
                        ? "SMS envoyé au gérant"
                        : "Gérant notifié (via le tableau de bord)"}
                    </strong>
                    <div style={{ color: COLORS.textLight, marginTop: 2 }}>{lastNotification.message}</div>
                  </div>
                </div>
              )}
              <br />
              <PrimaryButton onClick={resetForm} icon={ClipboardList}>
                Nouvelle demande
              </PrimaryButton>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

const titleStyle = {
  fontFamily: "var(--font-barlow-condensed)",
  fontWeight: 800,
  fontSize: 26,
  color: COLORS.primary,
  marginBottom: 4,
};

const subtitleStyle = { color: COLORS.textLight, marginTop: 0, marginBottom: 24, fontSize: 15 };

const errorStyle = { color: COLORS.accent, fontSize: 14, fontWeight: 600 };

const sectionLabelStyle = {
  display: "block",
  fontFamily: "var(--font-barlow-condensed)",
  fontWeight: 700,
  fontSize: 15,
  textTransform: "uppercase",
  letterSpacing: 0.5,
  color: COLORS.primary,
  marginBottom: 10,
};
