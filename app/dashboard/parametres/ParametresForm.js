"use client";

import { useState } from "react";
import { Phone, Bell } from "lucide-react";
import { Field, TextInput, PrimaryButton } from "@/components/FormControls";
import { COLORS } from "@/lib/constants";

export default function ParametresForm({ initialGerant }) {
  const [gerant, setGerant] = useState(initialGerant);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  const handleSave = async () => {
    setSaving(true);
    setSaved(false);
    setError("");
    try {
      const res = await fetch("/api/config", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(gerant),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.error || "Échec de l'enregistrement");
      setSaved(true);
    } catch (e) {
      console.error(e);
      setError("L'enregistrement a échoué. Réessayez.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <h2
        style={{
          fontFamily: "var(--font-barlow-condensed)",
          fontWeight: 800,
          fontSize: 26,
          color: COLORS.primary,
          marginBottom: 4,
        }}
      >
        Notifications du gérant
      </h2>
      <p style={{ color: COLORS.textLight, marginTop: 0, marginBottom: 24, fontSize: 15 }}>
        Ce numéro reçoit un SMS à chaque nouvelle demande validée par un client.
      </p>

      <div
        style={{
          background: COLORS.card,
          borderRadius: 14,
          padding: "28px 24px",
          border: `1px solid ${COLORS.line}`,
          maxWidth: 420,
        }}
      >
        <Field label="Téléphone du gérant" icon={Phone}>
          <TextInput
            value={gerant.telephone || ""}
            onChange={(e) => setGerant((g) => ({ ...g, telephone: e.target.value }))}
            placeholder="ex. +237 6xx xx xx xx"
          />
        </Field>
        <Field label="Email du gérant (optionnel)" icon={Bell}>
          <TextInput
            value={gerant.email || ""}
            onChange={(e) => setGerant((g) => ({ ...g, email: e.target.value }))}
            placeholder="ex. gerant@locmeca.com"
          />
        </Field>

        {error && <p style={{ color: COLORS.accent, fontSize: 14, fontWeight: 600 }}>{error}</p>}
        {saved && !error && (
          <p style={{ color: COLORS.primary, fontSize: 14, fontWeight: 600 }}>Paramètres enregistrés.</p>
        )}

        <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 8 }}>
          <PrimaryButton onClick={handleSave} disabled={saving}>
            {saving ? "Enregistrement..." : "Enregistrer"}
          </PrimaryButton>
        </div>
      </div>
    </div>
  );
}
