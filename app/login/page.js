"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Lock, Mail, Loader2 } from "lucide-react";
import BladeMark from "@/components/BladeMark";
import { Field, TextInput, PrimaryButton } from "@/components/FormControls";
import { createClient } from "@/lib/supabase/client";
import { COLORS } from "@/lib/constants";

export default function LoginPage() {
  return (
    <Suspense fallback={null}>
      <LoginForm />
    </Suspense>
  );
}

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    const supabase = createClient();
    const { error: signInError } = await supabase.auth.signInWithPassword({ email, password });
    setLoading(false);
    if (signInError) {
      setError("Email ou mot de passe incorrect.");
      return;
    }
    router.push(searchParams.get("next") || "/dashboard");
    router.refresh();
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 20,
        background: COLORS.bg,
      }}
    >
      <form
        onSubmit={handleSubmit}
        style={{
          background: COLORS.card,
          borderRadius: 14,
          padding: "32px 28px",
          border: `1px solid ${COLORS.line}`,
          width: "100%",
          maxWidth: 380,
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", marginBottom: 24 }}>
          <BladeMark size={44} />
          <h1
            style={{
              fontFamily: "var(--font-barlow-condensed)",
              fontWeight: 800,
              fontSize: 24,
              color: COLORS.primary,
              marginTop: 10,
              marginBottom: 2,
              letterSpacing: 0.5,
            }}
          >
            ESPACE GÉRANT
          </h1>
          <p style={{ color: COLORS.textLight, fontSize: 14, margin: 0 }}>
            Connexion au tableau de bord LOCMECA
          </p>
        </div>

        <Field label="Email" icon={Mail}>
          <TextInput
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="gerant@locmeca.com"
          />
        </Field>
        <Field label="Mot de passe" icon={Lock}>
          <TextInput
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
          />
        </Field>

        {error && <p style={{ color: COLORS.accent, fontSize: 14, fontWeight: 600 }}>{error}</p>}

        <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 8 }}>
          <PrimaryButton type="submit" disabled={loading} icon={loading ? Loader2 : undefined}>
            {loading ? "Connexion..." : "Se connecter"}
          </PrimaryButton>
        </div>
      </form>
    </div>
  );
}
