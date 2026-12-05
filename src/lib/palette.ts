import type { CSSProperties } from "react";

export type CardTheme = {
  name: string;
  bg: string;
  ink: string;
  soft: string;
  badge: string;
};

export const CARD_THEMES: CardTheme[] = [
  {
    name: "amber",
    bg: "#e7ae5e",
    ink: "#1c1408",
    soft: "rgba(28, 20, 8, 0.12)",
    badge: "rgba(255, 250, 240, 0.55)",
  },
  {
    name: "rose",
    bg: "#ca8282",
    ink: "#211010",
    soft: "rgba(33, 16, 16, 0.12)",
    badge: "rgba(255, 246, 244, 0.5)",
  },
  {
    name: "teal",
    bg: "#94c4bd",
    ink: "#0e1f1d",
    soft: "rgba(14, 31, 29, 0.12)",
    badge: "rgba(244, 255, 253, 0.5)",
  },
  {
    name: "sage",
    bg: "#b9c983",
    ink: "#151b09",
    soft: "rgba(21, 27, 9, 0.12)",
    badge: "rgba(251, 255, 238, 0.5)",
  },
  {
    name: "lilac",
    bg: "#bfb0d3",
    ink: "#181020",
    soft: "rgba(24, 16, 32, 0.12)",
    badge: "rgba(251, 247, 255, 0.5)",
  },
  {
    name: "mist",
    bg: "#c6cec7",
    ink: "#111512",
    soft: "rgba(17, 21, 18, 0.12)",
    badge: "rgba(250, 253, 250, 0.5)",
  },
];

export function themeForId(id: string): CardTheme {
  let hash = 0;
  for (let index = 0; index < id.length; index += 1) {
    hash = (hash * 31 + id.charCodeAt(index)) >>> 0;
  }
  return CARD_THEMES[hash % CARD_THEMES.length];
}
export function themeAt(index: number): CardTheme {
  return CARD_THEMES[index % CARD_THEMES.length];
}

export function themeStyle(theme: CardTheme): CSSProperties {
  return {
    "--card-bg": theme.bg,
    "--card-ink": theme.ink,
    "--card-soft": theme.soft,
    "--card-badge": theme.badge,
  } as CSSProperties;
}
