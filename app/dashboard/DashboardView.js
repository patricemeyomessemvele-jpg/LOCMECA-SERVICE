"use client";

import { useMemo } from "react";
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
import { Inbox, CheckCircle2, ImageOff, Bell } from "lucide-react";
import StatCard from "@/components/StatCard";
import SectionTitle from "@/components/SectionTitle";
import { COLORS } from "@/lib/constants";
import { TERRAIN_TYPES, SERVICE_TYPES } from "@/lib/typesMeta";

export default function DashboardView({ demandes, notifications, gerant }) {
  const stats = useMemo(() => {
    const total = demandes.length;
    const byType = TERRAIN_TYPES.map((t) => ({
      type: t.label,
      key: t.key,
      count: demandes.filter((d) => d.type_terrain === t.key).length,
      color: t.color,
    }));
    const villageCounts = {};
    demandes.forEach((d) => {
      const v = (d.village || "").trim();
      if (!v) return;
      villageCounts[v] = (villageCounts[v] || 0) + 1;
    });
    const topVillages = Object.entries(villageCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);
    return { total, byType, topVillages };
  }, [demandes]);

  return (
    <div>
      <h2
        style={{
          fontFamily: "var(--font-barlow-condensed)",
          fontWeight: 800,
          fontSize: 26,
          color: COLORS.primary,
          marginBottom: 20,
        }}
      >
        Tendances des demandes
      </h2>

      {demandes.length === 0 ? (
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
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))",
              gap: 14,
              marginBottom: 28,
            }}
          >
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
                  <XAxis dataKey="type" tick={{ fontSize: 13, fill: COLORS.text }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                  <Tooltip contentStyle={{ borderRadius: 8, border: `1px solid ${COLORS.line}` }} />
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
              <p style={{ color: COLORS.textLight }}>Aucun village renseigné pour l&apos;instant.</p>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {stats.topVillages.map(([village, count]) => {
                  const max = stats.topVillages[0][1];
                  const pct = Math.max(8, (count / max) * 100);
                  return (
                    <div key={village}>
                      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 14, marginBottom: 4 }}>
                        <span style={{ fontWeight: 600 }}>{village}</span>
                        <span style={{ fontFamily: "var(--font-jetbrains-mono)", color: COLORS.accent }}>{count}</span>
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

          <div style={{ background: COLORS.card, borderRadius: 12, padding: "20px", border: `1px solid ${COLORS.line}` }}>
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
                  {demandes.slice(0, 20).map((d) => (
                    <tr key={d.id} style={{ borderTop: `1px solid ${COLORS.line}` }}>
                      <td style={{ padding: "8px" }}>
                        {d.prenom} {d.nom}
                      </td>
                      <td style={{ padding: "8px" }}>{d.village}</td>
                      <td style={{ padding: "8px" }}>
                        {TERRAIN_TYPES.find((t) => t.key === d.type_terrain)?.label || d.type_terrain}
                      </td>
                      <td style={{ padding: "8px" }}>
                        {SERVICE_TYPES.find((s) => s.key === d.type_service)?.label || "—"}
                      </td>
                      <td style={{ padding: "8px" }}>{d.telephone}</td>
                      <td style={{ padding: "8px" }}>
                        {d.photo_piece_path ? (
                          <a
                            href={`/api/photo/${d.id}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            title="Voir la pièce d'identité"
                          >
                            <CheckCircle2 size={16} color={COLORS.primary} />
                          </a>
                        ) : (
                          <ImageOff size={16} color={COLORS.textLight} />
                        )}
                      </td>
                      <td style={{ padding: "8px" }}>
                        {d.date_creation ? new Date(d.date_creation).toLocaleDateString("fr-FR") : "—"}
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
                Aucun numéro de gérant configuré — ouvrez « Paramètres » dans l&apos;en-tête pour l&apos;ajouter.
              </p>
            )}
            {notifications.length === 0 ? (
              <p style={{ color: COLORS.textLight }}>Aucune notification envoyée pour l&apos;instant.</p>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {notifications.map((n) => (
                  <div key={n.id} style={{ display: "flex", gap: 10, padding: "10px 12px", background: COLORS.bg, borderRadius: 8 }}>
                    <Bell size={16} color={COLORS.accent} style={{ flexShrink: 0, marginTop: 2 }} />
                    <div style={{ fontSize: 13 }}>
                      <div style={{ color: COLORS.textLight, marginBottom: 2 }}>
                        {n.canal} ({statutLabel(n.statut)}) → {n.destinataire || "(non configuré)"} ·{" "}
                        {n.date_envoi ? new Date(n.date_envoi).toLocaleString("fr-FR") : ""}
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
  );
}

function statutLabel(statut) {
  if (statut === "envoye") return "envoyé";
  if (statut === "echec") return "échec";
  return "non configuré";
}
