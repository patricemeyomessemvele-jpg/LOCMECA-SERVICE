import React, { useState, useEffect, useMemo, useCallback } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Cell,
  ResponsiveContainer,
} from "recharts";
import {
  User,
  CreditCard,
  MapPin,
  TreePine,
  Tent,
  Route as RouteIcon,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  ClipboardList,
  BarChart3,
  Phone,
  Loader2,
  Inbox,
  Camera,
  ImageOff,
  Settings,
  Bell,
  X,
  MessageSquareText,
  Wrench,
  Users,
} from "lucide-react";

// ---------------------------------------------------------------------------
// Design tokens (see reasoning: rugged/utility palette drawn from field-work
// and machine-gauge cues rather than default AI palettes)
// ---------------------------------------------------------------------------
const COLORS = {
  bg: "#EDE8DA",
  bgDark: "#20281A",
  primary: "#2F3D22",
  primaryLight: "#4A5C34",
  accent: "#E2570C",
  accentLight: "#F2895A",
  khaki: "#C9BB94",
  card: "#FBF9F2",
  text: "#221F1A",
  textLight: "#6B6555",
  line: "#D8D0BC",
};

const TERRAIN_TYPES = [
  { key: "champ", label: "Champ", icon: TreePine, color: COLORS.primaryLight },
  { key: "camp", label: "Camp", icon: Tent, color: COLORS.khaki },
  { key: "route", label: "Bordure de route", icon: RouteIcon, color: COLORS.accent },
];

const ID_TYPES = ["CNI", "Passeport", "Permis de conduire", "Carte consulaire"];

const SERVICE_TYPES = [
  {
    key: "simple",
    label: "Location simple",
    description: "Vous récupérez la débroussailleuse et l'utilisez vous-même.",
    icon: Wrench,
    color: COLORS.primaryLight,
  },
  {
    key: "main_oeuvre",
    label: "Location + main d'œuvre",
    description: "Un opérateur LOCMECA vient effectuer le travail avec la machine.",
    icon: Users,
    color: COLORS.accent,
  },
];

// Redimensionne et compresse une photo avant de la stocker (évite de dépasser
// les limites de stockage et accélère le chargement du tableau de bord).
function resizeImageFile(file, maxWidth = 900, quality = 0.72) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Lecture du fichier impossible"));
    reader.onload = () => {
      const img = new window.Image();
      img.onerror = () => reject(new Error("Image invalide"));
      img.onload = () => {
        const scale = Math.min(1, maxWidth / img.width);
        const canvas = document.createElement("canvas");
        canvas.width = img.width * scale;
        canvas.height = img.height * scale;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", quality));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

const FONT_IMPORT =
  "@import url('https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@600;700;800&family=Barlow:wght@400;500;600&family=JetBrains+Mono:wght@500;700&display=swap');";

// ---------------------------------------------------------------------------
// Logo mark — stylised 3-blade cutting disc, tying the brand to the actual
// equipment (débroussailleuse blade) rather than a generic icon.
// ---------------------------------------------------------------------------
function BladeMark({ size = 40 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <circle cx="32" cy="32" r="30" fill={COLORS.primary} />
      <g fill={COLORS.accent}>
        <path d="M32 32 L32 10 A22 22 0 0 1 51 24 Z" />
        <path d="M32 32 L51 24 A22 22 0 0 1 41 49 Z" opacity="0.85" />
        <path d="M32 32 L41 49 A22 22 0 0 1 23 49 Z" opacity="0.7" />
      </g>
      <circle cx="32" cy="32" r="5.5" fill={COLORS.bg} />
    </svg>
  );
}

// ---------------------------------------------------------------------------
// Gauge-style step indicator — echoes a fuel/RPM gauge on the machine itself.
// ---------------------------------------------------------------------------
function GaugeStep({ step, total, label }) {
  const pct = step / total;
  const angle = -90 + pct * 180; // needle sweeps left (-90) to right (+90)
  const ticks = Array.from({ length: total }, (_, i) => i);

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
      <svg width="180" height="104" viewBox="0 0 180 104" aria-hidden="true">
        <path
          d="M 12 96 A 78 78 0 0 1 168 96"
          fill="none"
          stroke={COLORS.line}
          strokeWidth="10"
          strokeLinecap="round"
        />
        <path
          d="M 12 96 A 78 78 0 0 1 168 96"
          fill="none"
          stroke={COLORS.accent}
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={`${pct * 245} 245`}
          style={{ transition: "stroke-dasharray 0.4s ease" }}
        />
        {ticks.map((i) => {
          const tAngle = -90 + ((i + 0.5) / total) * 180;
          const rad = (tAngle * Math.PI) / 180;
          const x1 = 90 + 62 * Math.cos(rad);
          const y1 = 96 + 62 * Math.sin(rad);
          const x2 = 90 + 72 * Math.cos(rad);
          const y2 = 96 + 72 * Math.sin(rad);
          return (
            <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={COLORS.textLight} strokeWidth="2" />
          );
        })}
        <line
          x1="90"
          y1="96"
          x2={90 + 52 * Math.cos((angle * Math.PI) / 180)}
          y2={96 + 52 * Math.sin((angle * Math.PI) / 180)}
          stroke={COLORS.primary}
          strokeWidth="4"
          strokeLinecap="round"
          style={{ transition: "all 0.4s ease" }}
        />
        <circle cx="90" cy="96" r="6" fill={COLORS.primary} />
      </svg>
      <div
        style={{
          fontFamily: "'JetBrains Mono', monospace",
          fontSize: 13,
          fontWeight: 700,
          color: COLORS.accent,
          letterSpacing: 1,
        }}
      >
        ÉTAPE {step} / {total}
      </div>
      <div
        style={{
          fontFamily: "'Barlow Condensed', sans-serif",
          fontSize: 15,
          fontWeight: 700,
          textTransform: "uppercase",
          letterSpacing: 1,
          color: COLORS.text,
        }}
      >
        {label}
      </div>
    </div>
  );
}

function Field({ label, icon: Icon, children }) {
  return (
    <label style={{ display: "block", marginBottom: 20 }}>
      <span
        style={{
          display: "flex",
          alignItems: "center",
          gap: 6,
          fontFamily: "'Barlow Condensed', sans-serif",
          fontWeight: 700,
          fontSize: 15,
          textTransform: "uppercase",
          letterSpacing: 0.5,
          color: COLORS.primary,
          marginBottom: 6,
        }}
      >
        {Icon && <Icon size={16} />}
        {label}
      </span>
      {children}
    </label>
  );
}

const inputStyle = {
  width: "100%",
  boxSizing: "border-box",
  padding: "10px 12px",
  fontFamily: "'Barlow', sans-serif",
  fontSize: 15,
  color: COLORS.text,
  background: "#fff",
  border: `1.5px solid ${COLORS.line}`,
  borderRadius: 6,
  outline: "none",
};

function TextInput(props) {
  const [focused, setFocused] = useState(false);
  return (
    <input
      {...props}
      onFocus={(e) => {
        setFocused(true);
        props.onFocus?.(e);
      }}
      onBlur={(e) => {
        setFocused(false);
        props.onBlur?.(e);
      }}
      style={{
        ...inputStyle,
        borderColor: focused ? COLORS.accent : COLORS.line,
        boxShadow: focused ? `0 0 0 3px ${COLORS.accentLight}55` : "none",
      }}
    />
  );
}

function PrimaryButton({ children, onClick, disabled, icon: Icon, iconRight }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 8,
        justifyContent: "center",
        padding: "12px 22px",
        fontFamily: "'Barlow Condensed', sans-serif",
        fontWeight: 700,
        fontSize: 16,
        textTransform: "uppercase",
        letterSpacing: 0.5,
        color: "#fff",
        background: disabled ? COLORS.line : COLORS.accent,
        border: "none",
        borderRadius: 7,
        cursor: disabled ? "not-allowed" : "pointer",
        transition: "background 0.15s ease, transform 0.1s ease",
      }}
      onMouseDown={(e) => {
        if (!disabled) e.currentTarget.style.transform = "scale(0.98)";
      }}
      onMouseUp={(e) => {
        e.currentTarget.style.transform = "scale(1)";
      }}
    >
      {Icon && !iconRight && <Icon size={18} />}
      {children}
      {Icon && iconRight && <Icon size={18} />}
    </button>
  );
}

function SecondaryButton({ children, onClick, icon: Icon }) {
  return (
    <button
      onClick={onClick}
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 8,
        padding: "12px 20px",
        fontFamily: "'Barlow Condensed', sans-serif",
        fontWeight: 700,
        fontSize: 16,
        textTransform: "uppercase",
        letterSpacing: 0.5,
        color: COLORS.primary,
        background: "transparent",
        border: `1.5px solid ${COLORS.primary}`,
        borderRadius: 7,
        cursor: "pointer",
      }}
    >
      {Icon && <Icon size={18} />}
      {children}
    </button>
  );
}

// ---------------------------------------------------------------------------
// Main App
// ---------------------------------------------------------------------------
export default function App() {
  const [view, setView] = useState("form"); // 'form' | 'dashboard'
  const [step, setStep] = useState(1); // 1 identité, 2 scan CNI, 3 détails, 4 confirmation
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [requests, setRequests] = useState([]);
  const [loadingRequests, setLoadingRequests] = useState(true);
  const [notifications, setNotifications] = useState([]);
  const [lastNotification, setLastNotification] = useState(null);
  const [scanLoading, setScanLoading] = useState(false);

  const [showSettings, setShowSettings] = useState(false);
  const [gerant, setGerant] = useState({ telephone: "", email: "" });
  const [gerantDraft, setGerantDraft] = useState({ telephone: "", email: "" });
  const [savingGerant, setSavingGerant] = useState(false);

  const [form, setForm] = useState({
    nom: "",
    prenom: "",
    typePiece: ID_TYPES[0],
    numeroPiece: "",
    telephone: "",
    pieceIdentiteImage: "",
    village: "",
    typeTerrain: "",
    typeService: "",
  });

  const update = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const handleScanUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setScanLoading(true);
    setError("");
    try {
      const dataUrl = await resizeImageFile(file);
      setForm((f) => ({ ...f, pieceIdentiteImage: dataUrl }));
    } catch (err) {
      console.error(err);
      setError("Impossible de lire cette image, réessayez avec une autre photo.");
    } finally {
      setScanLoading(false);
    }
  };

  const loadGerantConfig = useCallback(async () => {
    try {
      const r = await window.storage.get("config:gerant", true);
      if (r) {
        const parsed = JSON.parse(r.value);
        setGerant(parsed);
        setGerantDraft(parsed);
      }
    } catch {
      // pas encore configuré — normal au premier lancement
    }
  }, []);

  const saveGerantConfig = async () => {
    setSavingGerant(true);
    try {
      await window.storage.set("config:gerant", JSON.stringify(gerantDraft), true);
      setGerant(gerantDraft);
      setShowSettings(false);
    } catch (e) {
      console.error(e);
    } finally {
      setSavingGerant(false);
    }
  };

  const loadNotifications = useCallback(async () => {
    try {
      const listResult = await window.storage.list("notification:", true);
      const keys = listResult?.keys || [];
      const items = await Promise.all(
        keys.map(async (k) => {
          try {
            const r = await window.storage.get(k, true);
            return r ? JSON.parse(r.value) : null;
          } catch {
            return null;
          }
        })
      );
      setNotifications(items.filter(Boolean).sort((a, b) => (b.date || "").localeCompare(a.date || "")));
    } catch (e) {
      console.error("Erreur de chargement des notifications", e);
    }
  }, []);

  const loadRequests = useCallback(async () => {
    setLoadingRequests(true);
    try {
      const listResult = await window.storage.list("demande:", true);
      const keys = listResult?.keys || [];
      const items = await Promise.all(
        keys.map(async (k) => {
          try {
            const r = await window.storage.get(k, true);
            return r ? JSON.parse(r.value) : null;
          } catch {
            return null;
          }
        })
      );
      const clean = items.filter(Boolean).sort((a, b) => (b.date || "").localeCompare(a.date || ""));
      setRequests(clean);
    } catch (e) {
      console.error("Erreur de chargement des demandes", e);
    } finally {
      setLoadingRequests(false);
    }
  }, []);

  useEffect(() => {
    loadRequests();
    loadGerantConfig();
    loadNotifications();
  }, [loadRequests, loadGerantConfig, loadNotifications]);

  const validateStep1 = () => {
    if (!form.nom.trim() || !form.prenom.trim() || !form.numeroPiece.trim() || !form.telephone.trim()) {
      setError("Merci de remplir tous les champs pour continuer.");
      return false;
    }
    setError("");
    return true;
  };

  const validateScanStep = () => {
    if (!form.pieceIdentiteImage) {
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
    try {
      const id = `demande:${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      const record = { ...form, id, date: new Date().toISOString() };
      const result = await window.storage.set(id, JSON.stringify(record), true);
      if (!result) throw new Error("Échec de la sauvegarde");
      await loadRequests();

      // Simulation de la notification SMS envoyée au gérant à la validation
      // de la commande. Voir note ci-dessous concernant l'envoi réel.
      const terrainLabel = TERRAIN_TYPES.find((t) => t.key === form.typeTerrain)?.label || form.typeTerrain;
      const serviceLabel = SERVICE_TYPES.find((s) => s.key === form.typeService)?.label || form.typeService;
      const message = `Nouvelle demande validee: ${form.prenom} ${form.nom} - ${terrainLabel} a ${form.village} (${serviceLabel}). Contact client: ${form.telephone}.`;
      const notif = {
        id: `notification:${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        date: new Date().toISOString(),
        destinataire: gerant.telephone || "(numéro du gérant non configuré)",
        message,
        canal: "SMS (simulé)",
      };
      try {
        await window.storage.set(notif.id, JSON.stringify(notif), true);
        await loadNotifications();
        setLastNotification(notif);
      } catch (notifErr) {
        console.error("Erreur d'enregistrement de la notification", notifErr);
      }

      setStep(5);
      setError("");
    } catch (e) {
      console.error(e);
      setError("La demande n'a pas pu être enregistrée. Réessayez.");
    } finally {
      setSaving(false);
    }
  };

  const resetForm = () => {
    setForm({
      nom: "",
      prenom: "",
      typePiece: ID_TYPES[0],
      numeroPiece: "",
      telephone: "",
      pieceIdentiteImage: "",
      village: "",
      typeTerrain: "",
      typeService: "",
    });
    setStep(1);
    setError("");
    setLastNotification(null);
  };

  // --- Dashboard derived stats ---
  const stats = useMemo(() => {
    const total = requests.length;
    const byType = TERRAIN_TYPES.map((t) => ({
      type: t.label,
      key: t.key,
      count: requests.filter((r) => r.typeTerrain === t.key).length,
      color: t.color,
    }));
    const villageCounts = {};
    requests.forEach((r) => {
      const v = (r.village || "").trim();
      if (!v) return;
      villageCounts[v] = (villageCounts[v] || 0) + 1;
    });
    const topVillages = Object.entries(villageCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);
    return { total, byType, topVillages };
  }, [requests]);

  return (
    <div
      style={{
        fontFamily: "'Barlow', sans-serif",
        background: COLORS.bg,
        minHeight: "100%",
        color: COLORS.text,
      }}
    >
      <style>{`
        ${FONT_IMPORT}
        * { box-sizing: border-box; }
        button:focus-visible, input:focus-visible, select:focus-visible {
          outline: 3px solid ${COLORS.accentLight};
          outline-offset: 1px;
        }
        @media (prefers-reduced-motion: reduce) {
          * { transition: none !important; animation: none !important; }
        }
      `}</style>

      {/* Header */}
      <header
        style={{
          background: COLORS.bgDark,
          padding: "16px 20px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: 12,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <BladeMark size={38} />
          <div>
            <div
              style={{
                fontFamily: "'Barlow Condensed', sans-serif",
                fontWeight: 800,
                fontSize: 24,
                letterSpacing: 1,
                color: "#fff",
                lineHeight: 1,
              }}
            >
              LOCMECA <span style={{ color: COLORS.accent }}>SERVICES</span>
            </div>
            <div style={{ fontSize: 12, color: COLORS.khaki, letterSpacing: 0.5 }}>
              Location de débroussailleuses — champs, camps &amp; routes
            </div>
          </div>
        </div>

        <nav style={{ display: "flex", gap: 8 }}>
          <button
            onClick={() => setView("form")}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 6,
              padding: "8px 14px",
              borderRadius: 6,
              border: "none",
              cursor: "pointer",
              fontFamily: "'Barlow Condensed', sans-serif",
              fontWeight: 700,
              textTransform: "uppercase",
              fontSize: 14,
              letterSpacing: 0.5,
              background: view === "form" ? COLORS.accent : "transparent",
              color: view === "form" ? "#fff" : COLORS.khaki,
            }}
          >
            <ClipboardList size={16} /> Nouvelle demande
          </button>
          <button
            onClick={() => setView("dashboard")}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 6,
              padding: "8px 14px",
              borderRadius: 6,
              border: "none",
              cursor: "pointer",
              fontFamily: "'Barlow Condensed', sans-serif",
              fontWeight: 700,
              textTransform: "uppercase",
              fontSize: 14,
              letterSpacing: 0.5,
              background: view === "dashboard" ? COLORS.accent : "transparent",
              color: view === "dashboard" ? "#fff" : COLORS.khaki,
            }}
          >
            <BarChart3 size={16} /> Tableau de bord
          </button>
          <button
            onClick={() => {
              setGerantDraft(gerant);
              setShowSettings(true);
            }}
            title="Numéro du gérant pour les notifications"
            style={{
              display: "flex",
              alignItems: "center",
              gap: 6,
              padding: "8px 14px",
              borderRadius: 6,
              border: `1.5px solid ${COLORS.khaki}55`,
              cursor: "pointer",
              fontFamily: "'Barlow Condensed', sans-serif",
              fontWeight: 700,
              textTransform: "uppercase",
              fontSize: 14,
              letterSpacing: 0.5,
              background: "transparent",
              color: COLORS.khaki,
            }}
          >
            <Settings size={16} /> Paramètres
          </button>
        </nav>
      </header>

      {showSettings && (
        <div
          role="dialog"
          aria-modal="true"
          style={{
            position: "fixed",
            inset: 0,
            background: "#000000aa",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: 16,
            zIndex: 50,
          }}
          onClick={() => setShowSettings(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              background: COLORS.card,
              borderRadius: 12,
              padding: 24,
              width: "100%",
              maxWidth: 400,
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
              <h3
                style={{
                  fontFamily: "'Barlow Condensed', sans-serif",
                  fontWeight: 800,
                  fontSize: 20,
                  color: COLORS.primary,
                  margin: 0,
                }}
              >
                Notifications du gérant
              </h3>
              <button
                onClick={() => setShowSettings(false)}
                style={{ background: "none", border: "none", cursor: "pointer", color: COLORS.textLight }}
              >
                <X size={20} />
              </button>
            </div>
            <p style={{ fontSize: 14, color: COLORS.textLight, marginTop: 0 }}>
              Ce numéro reçoit une notification à chaque nouvelle demande validée.
            </p>
            <Field label="Téléphone du gérant" icon={Phone}>
              <TextInput
                value={gerantDraft.telephone}
                onChange={(e) => setGerantDraft((g) => ({ ...g, telephone: e.target.value }))}
                placeholder="ex. 6xx xx xx xx"
              />
            </Field>
            <Field label="Email du gérant (optionnel)" icon={Bell}>
              <TextInput
                value={gerantDraft.email}
                onChange={(e) => setGerantDraft((g) => ({ ...g, email: e.target.value }))}
                placeholder="ex. gerant@locmeca.com"
              />
            </Field>
            <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 8 }}>
              <PrimaryButton onClick={saveGerantConfig} disabled={savingGerant}>
                {savingGerant ? "Enregistrement..." : "Enregistrer"}
              </PrimaryButton>
            </div>
          </div>
        </div>
      )}

      <main style={{ maxWidth: 760, margin: "0 auto", padding: "32px 20px 60px" }}>
        {view === "form" && (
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
                <h2
                  style={{
                    fontFamily: "'Barlow Condensed', sans-serif",
                    fontWeight: 800,
                    fontSize: 26,
                    color: COLORS.primary,
                    marginBottom: 4,
                  }}
                >
                  Qui êtes-vous ?
                </h2>
                <p style={{ color: COLORS.textLight, marginTop: 0, marginBottom: 24, fontSize: 15 }}>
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
                  <select
                    value={form.typePiece}
                    onChange={update("typePiece")}
                    style={{ ...inputStyle, cursor: "pointer" }}
                  >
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

                {error && <p style={{ color: COLORS.accent, fontSize: 14, fontWeight: 600 }}>{error}</p>}

                <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 12 }}>
                  <PrimaryButton onClick={goNext} icon={ArrowRight} iconRight>
                    Suivant
                  </PrimaryButton>
                </div>
              </div>
            )}

            {step === 2 && (
              <div>
                <h2
                  style={{
                    fontFamily: "'Barlow Condensed', sans-serif",
                    fontWeight: 800,
                    fontSize: 26,
                    color: COLORS.primary,
                    marginBottom: 4,
                  }}
                >
                  Scan de la pièce d'identité
                </h2>
                <p style={{ color: COLORS.textLight, marginTop: 0, marginBottom: 20, fontSize: 15 }}>
                  Prenez une photo nette du recto de votre {form.typePiece.toLowerCase()}. Elle est conservée avec
                  votre demande pour vérification.
                </p>

                <div
                  style={{
                    border: `2px dashed ${form.pieceIdentiteImage ? COLORS.primary : COLORS.line}`,
                    borderRadius: 12,
                    padding: 20,
                    textAlign: "center",
                    marginBottom: 16,
                    background: "#fff",
                  }}
                >
                  {form.pieceIdentiteImage ? (
                    <img
                      src={form.pieceIdentiteImage}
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
                      fontFamily: "'Barlow Condensed', sans-serif",
                      fontWeight: 700,
                      textTransform: "uppercase",
                      fontSize: 14,
                      letterSpacing: 0.5,
                      color: COLORS.primary,
                      border: `1.5px solid ${COLORS.primary}`,
                    }}
                  >
                    <Camera size={18} />
                    {scanLoading ? "Traitement..." : form.pieceIdentiteImage ? "Reprendre la photo" : "Scanner / Prendre une photo"}
                    <input
                      type="file"
                      accept="image/*"
                      capture="environment"
                      onChange={handleScanUpload}
                      style={{ display: "none" }}
                    />
                  </label>
                </div>

                {error && <p style={{ color: COLORS.accent, fontSize: 14, fontWeight: 600 }}>{error}</p>}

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
                <h2
                  style={{
                    fontFamily: "'Barlow Condensed', sans-serif",
                    fontWeight: 800,
                    fontSize: 26,
                    color: COLORS.primary,
                    marginBottom: 4,
                  }}
                >
                  Où intervenir ?
                </h2>
                <p style={{ color: COLORS.textLight, marginTop: 0, marginBottom: 24, fontSize: 15 }}>
                  Précisez le village et le type de zone à débroussailler.
                </p>
                <Field label="Village" icon={MapPin}>
                  <TextInput
                    value={form.village}
                    onChange={update("village")}
                    placeholder="Nom du village"
                  />
                </Field>

                <span
                  style={{
                    display: "block",
                    fontFamily: "'Barlow Condensed', sans-serif",
                    fontWeight: 700,
                    fontSize: 15,
                    textTransform: "uppercase",
                    letterSpacing: 0.5,
                    color: COLORS.primary,
                    marginBottom: 10,
                  }}
                >
                  Type de zone
                </span>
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
                            fontFamily: "'Barlow Condensed', sans-serif",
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

                {error && <p style={{ color: COLORS.accent, fontSize: 14, fontWeight: 600 }}>{error}</p>}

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
                <h2
                  style={{
                    fontFamily: "'Barlow Condensed', sans-serif",
                    fontWeight: 800,
                    fontSize: 26,
                    color: COLORS.primary,
                    marginBottom: 4,
                  }}
                >
                  Quelle formule ?
                </h2>
                <p style={{ color: COLORS.textLight, marginTop: 0, marginBottom: 24, fontSize: 15 }}>
                  Choisissez si vous souhaitez la machine seule ou avec un opérateur LOCMECA.
                </p>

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
                            fontFamily: "'Barlow Condensed', sans-serif",
                            fontWeight: 700,
                            fontSize: 15,
                            textTransform: "uppercase",
                            color: selected ? COLORS.accent : COLORS.text,
                          }}
                        >
                          {s.label}
                        </span>
                        <span style={{ fontSize: 12.5, color: COLORS.textLight, lineHeight: 1.3 }}>
                          {s.description}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {error && <p style={{ color: COLORS.accent, fontSize: 14, fontWeight: 600 }}>{error}</p>}

                <div style={{ display: "flex", justifyContent: "space-between", marginTop: 20 }}>
                  <SecondaryButton onClick={() => setStep(3)} icon={ArrowLeft}>
                    Retour
                  </SecondaryButton>
                  <PrimaryButton
                    onClick={submitRequest}
                    disabled={saving}
                    icon={saving ? Loader2 : ArrowRight}
                    iconRight
                  >
                    {saving ? "Envoi..." : "Envoyer la demande"}
                  </PrimaryButton>
                </div>
              </div>
            )}

            {step === 5 && (
              <div style={{ textAlign: "center", padding: "20px 0" }}>
                <CheckCircle2 size={56} color={COLORS.primary} style={{ marginBottom: 12 }} />
                <h2
                  style={{
                    fontFamily: "'Barlow Condensed', sans-serif",
                    fontWeight: 800,
                    fontSize: 26,
                    color: COLORS.primary,
                    marginBottom: 6,
                  }}
                >
                  Demande enregistrée
                </h2>
                <p style={{ color: COLORS.textLight, marginBottom: 20 }}>
                  Merci {form.prenom} {form.nom}, nous vous recontacterons au {form.telephone} pour organiser
                  l'intervention à <strong>{form.village}</strong>.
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
                      <strong>SMS envoyé au gérant</strong> ({lastNotification.destinataire})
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
        )}

        {view === "dashboard" && (
          <div>
            <h2
              style={{
                fontFamily: "'Barlow Condensed', sans-serif",
                fontWeight: 800,
                fontSize: 26,
                color: COLORS.primary,
                marginBottom: 20,
              }}
            >
              Tendances des demandes
            </h2>

            {loadingRequests ? (
              <div style={{ display: "flex", alignItems: "center", gap: 8, color: COLORS.textLight }}>
                <Loader2 size={18} className="spin" /> Chargement des demandes...
              </div>
            ) : requests.length === 0 ? (
              <div
                style={{
                  background: COLORS.card,
                  border: `1px dashed ${COLORS.line}`,
                  borderRadius: 12,
                  padding: 40,
                  textAlign: "center",
                  color: COLORS.textLight,
                }}
              >
                <Inbox size={32} style={{ marginBottom: 8 }} />
                <div>Aucune demande pour le moment. Les tendances apparaîtront ici dès la première demande reçue.</div>
              </div>
            ) : (
              <>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: 14, marginBottom: 28 }}>
                  <StatCard label="Demandes reçues" value={stats.total} />
                  {stats.byType.map((t) => (
                    <StatCard key={t.key} label={t.type} value={t.count} accent={t.color} />
                  ))}
                </div>

                <div
                  style={{
                    background: COLORS.card,
                    borderRadius: 12,
                    padding: "20px 20px 8px",
                    border: `1px solid ${COLORS.line}`,
                    marginBottom: 24,
                  }}
                >
                  <SectionTitle>Répartition par type de zone</SectionTitle>
                  <div style={{ width: "100%", height: 220 }}>
                    <ResponsiveContainer>
                      <BarChart data={stats.byType} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke={COLORS.line} />
                        <XAxis
                          dataKey="type"
                          tick={{ fontFamily: "Barlow, sans-serif", fontSize: 13, fill: COLORS.text }}
                        />
                        <YAxis allowDecimals={false} tick={{ fontFamily: "Barlow, sans-serif", fontSize: 12 }} />
                        <Tooltip
                          contentStyle={{ fontFamily: "Barlow, sans-serif", borderRadius: 8, border: `1px solid ${COLORS.line}` }}
                        />
                        <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                          {stats.byType.map((entry) => (
                            <Cell key={entry.key} fill={entry.color} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div
                  style={{
                    background: COLORS.card,
                    borderRadius: 12,
                    padding: "20px",
                    border: `1px solid ${COLORS.line}`,
                    marginBottom: 24,
                  }}
                >
                  <SectionTitle>Villages les plus demandés</SectionTitle>
                  {stats.topVillages.length === 0 ? (
                    <p style={{ color: COLORS.textLight }}>Aucun village renseigné pour l'instant.</p>
                  ) : (
                    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                      {stats.topVillages.map(([village, count]) => {
                        const max = stats.topVillages[0][1];
                        const pct = Math.max(8, (count / max) * 100);
                        return (
                          <div key={village}>
                            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 14, marginBottom: 4 }}>
                              <span style={{ fontWeight: 600 }}>{village}</span>
                              <span style={{ fontFamily: "'JetBrains Mono', monospace", color: COLORS.accent }}>{count}</span>
                            </div>
                            <div style={{ background: COLORS.bg, borderRadius: 4, height: 8 }}>
                              <div
                                style={{
                                  width: `${pct}%`,
                                  background: COLORS.primary,
                                  height: 8,
                                  borderRadius: 4,
                                  transition: "width 0.4s ease",
                                }}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                <div
                  style={{
                    background: COLORS.card,
                    borderRadius: 12,
                    padding: "20px",
                    border: `1px solid ${COLORS.line}`,
                  }}
                >
                  <SectionTitle>Demandes récentes</SectionTitle>
                  <div style={{ overflowX: "auto" }}>
                    <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 14 }}>
                      <thead>
                        <tr style={{ textAlign: "left", color: COLORS.textLight, textTransform: "uppercase", fontSize: 12 }}>
                          <th style={{ padding: "6px 8px" }}>Client</th>
                          <th style={{ padding: "6px 8px" }}>Village</th>
                          <th style={{ padding: "6px 8px" }}>Type</th>
                          <th style={{ padding: "6px 8px" }}>Formule</th>
                          <th style={{ padding: "6px 8px" }}>Téléphone</th>
                          <th style={{ padding: "6px 8px" }}>Pièce ID</th>
                          <th style={{ padding: "6px 8px" }}>Date</th>
                        </tr>
                      </thead>
                      <tbody>
                        {requests.slice(0, 20).map((r) => (
                          <tr key={r.id} style={{ borderTop: `1px solid ${COLORS.line}` }}>
                            <td style={{ padding: "8px" }}>{r.prenom} {r.nom}</td>
                            <td style={{ padding: "8px" }}>{r.village}</td>
                            <td style={{ padding: "8px" }}>
                              {TERRAIN_TYPES.find((t) => t.key === r.typeTerrain)?.label || r.typeTerrain}
                            </td>
                            <td style={{ padding: "8px" }}>
                              {SERVICE_TYPES.find((s) => s.key === r.typeService)?.label || "—"}
                            </td>
                            <td style={{ padding: "8px" }}>{r.telephone}</td>
                            <td style={{ padding: "8px" }}>
                              {r.pieceIdentiteImage ? (
                                <CheckCircle2 size={16} color={COLORS.primary} />
                              ) : (
                                <ImageOff size={16} color={COLORS.textLight} />
                              )}
                            </td>
                            <td style={{ padding: "8px" }}>
                              {r.date ? new Date(r.date).toLocaleDateString("fr-FR") : "—"}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                <div
                  style={{
                    background: COLORS.card,
                    borderRadius: 12,
                    padding: "20px",
                    border: `1px solid ${COLORS.line}`,
                    marginTop: 24,
                  }}
                >
                  <SectionTitle>Journal des notifications (SMS gérant)</SectionTitle>
                  {!gerant.telephone && (
                    <p style={{ fontSize: 13, color: COLORS.accent, marginTop: -6 }}>
                      Aucun numéro de gérant configuré — ouvrez « Paramètres » dans l'en-tête pour l'ajouter.
                    </p>
                  )}
                  {notifications.length === 0 ? (
                    <p style={{ color: COLORS.textLight }}>Aucune notification envoyée pour l'instant.</p>
                  ) : (
                    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                      {notifications.slice(0, 10).map((n) => (
                        <div
                          key={n.id}
                          style={{
                            display: "flex",
                            gap: 10,
                            padding: "10px 12px",
                            background: COLORS.bg,
                            borderRadius: 8,
                          }}
                        >
                          <Bell size={16} color={COLORS.accent} style={{ flexShrink: 0, marginTop: 2 }} />
                          <div style={{ fontSize: 13 }}>
                            <div style={{ color: COLORS.textLight, marginBottom: 2 }}>
                              {n.canal} → {n.destinataire} ·{" "}
                              {n.date ? new Date(n.date).toLocaleString("fr-FR") : ""}
                            </div>
                            <div>{n.message}</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
        )}
      </main>
    </div>
  );
}

function StatCard({ label, value, accent }) {
  return (
    <div
      style={{
        background: COLORS.card,
        border: `1px solid ${COLORS.line}`,
        borderTop: `4px solid ${accent || COLORS.primary}`,
        borderRadius: 10,
        padding: "16px 14px",
        textAlign: "center",
      }}
    >
      <div
        style={{
          fontFamily: "'JetBrains Mono', monospace",
          fontWeight: 700,
          fontSize: 30,
          color: accent || COLORS.primary,
          lineHeight: 1,
        }}
      >
        {value}
      </div>
      <div
        style={{
          fontFamily: "'Barlow Condensed', sans-serif",
          fontSize: 13,
          textTransform: "uppercase",
          letterSpacing: 0.5,
          color: COLORS.textLight,
          marginTop: 4,
        }}
      >
        {label}
      </div>
    </div>
  );
}

function SectionTitle({ children }) {
  return (
    <h3
      style={{
        fontFamily: "'Barlow Condensed', sans-serif",
        fontWeight: 700,
        fontSize: 16,
        textTransform: "uppercase",
        letterSpacing: 0.5,
        color: COLORS.primary,
        marginTop: 0,
        marginBottom: 14,
      }}
    >
      {children}
    </h3>
  );
}
