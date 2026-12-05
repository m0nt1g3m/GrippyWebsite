import type { CSSProperties } from "react";

export type CardThemeName = "amber" | "rose" | "teal" | "sage" | "lilac" | "mist";

export type CardTheme = {
  name: CardThemeName;
};

export const CARD_THEMES: CardTheme[] = [
  { name: "amber" },
  { name: "rose" },
  { name: "teal" },
  { name: "sage" },
  { name: "lilac" },
  { name: "mist" },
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
    "--card-bg": `var(--card-${theme.name}-bg)`,
    "--card-ink": `var(--card-${theme.name}-ink)`,
    "--card-soft": `var(--card-${theme.name}-soft)`,
    "--card-badge": `var(--card-${theme.name}-badge)`,
  } as CSSProperties;
}
