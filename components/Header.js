"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ClipboardList, BarChart3, Settings, LogOut } from "lucide-react";
import BladeMark from "@/components/BladeMark";
import { createClient } from "@/lib/supabase/client";
import { COLORS } from "@/lib/constants";

function NavLink({ href, active, icon: Icon, children }) {
  return (
    <Link
      href={href}
      style={{
        display: "flex",
        alignItems: "center",
        gap: 6,
        padding: "8px 14px",
        borderRadius: 6,
        textDecoration: "none",
        fontFamily: "var(--font-barlow-condensed)",
        fontWeight: 700,
        textTransform: "uppercase",
        fontSize: 14,
        letterSpacing: 0.5,
        background: active ? COLORS.accent : "transparent",
        color: active ? "#fff" : COLORS.khaki,
      }}
    >
      <Icon size={16} /> {children}
    </Link>
  );
}

export default function Header({ authenticated = false }) {
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  };

  return (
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
              fontFamily: "var(--font-barlow-condensed)",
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

      <nav style={{ display: "flex", gap: 8, alignItems: "center" }}>
        <NavLink href="/" active={pathname === "/"} icon={ClipboardList}>
          Nouvelle demande
        </NavLink>
        <NavLink href="/dashboard" active={pathname === "/dashboard"} icon={BarChart3}>
          Tableau de bord
        </NavLink>
        <NavLink
          href="/dashboard/parametres"
          active={pathname === "/dashboard/parametres"}
          icon={Settings}
        >
          Paramètres
        </NavLink>
        {authenticated && (
          <button
            onClick={handleLogout}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 6,
              padding: "8px 14px",
              borderRadius: 6,
              border: `1.5px solid ${COLORS.khaki}55`,
              cursor: "pointer",
              fontFamily: "var(--font-barlow-condensed)",
              fontWeight: 700,
              textTransform: "uppercase",
              fontSize: 14,
              letterSpacing: 0.5,
              background: "transparent",
              color: COLORS.khaki,
            }}
          >
            <LogOut size={16} /> Déconnexion
          </button>
        )}
      </nav>
    </header>
  );
}
