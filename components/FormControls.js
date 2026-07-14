"use client";

import { useState } from "react";
import { COLORS } from "@/lib/constants";

export function Field({ label, icon: Icon, children }) {
  return (
    <label style={{ display: "block", marginBottom: 20 }}>
      <span
        style={{
          display: "flex",
          alignItems: "center",
          gap: 6,
          fontFamily: "var(--font-barlow-condensed)",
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

export const inputStyle = {
  width: "100%",
  boxSizing: "border-box",
  padding: "10px 12px",
  fontFamily: "var(--font-barlow)",
  fontSize: 15,
  color: COLORS.text,
  background: "#fff",
  border: `1.5px solid ${COLORS.line}`,
  borderRadius: 6,
  outline: "none",
};

export function TextInput(props) {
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

export function PrimaryButton({ children, onClick, disabled, icon: Icon, iconRight, type = "button" }) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 8,
        justifyContent: "center",
        padding: "12px 22px",
        fontFamily: "var(--font-barlow-condensed)",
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

export function SecondaryButton({ children, onClick, icon: Icon, type = "button" }) {
  return (
    <button
      type={type}
      onClick={onClick}
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 8,
        padding: "12px 20px",
        fontFamily: "var(--font-barlow-condensed)",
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
