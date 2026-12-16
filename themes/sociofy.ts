import { defineTheme } from "@astryxdesign/core/theme";
import { matchaTheme } from "@astryxdesign/theme-matcha";

export const sociofyTheme = defineTheme({
  name: "sociofy",
  extends: matchaTheme,
  typography: {
    heading: {
      family: "var(--font-bricolage)",
      fallbacks: "system-ui, -apple-system, sans-serif",
    },
    body: {
      family: "var(--font-jakarta)",
      fallbacks: "system-ui, -apple-system, sans-serif",
    },
    code: {
      family: "var(--font-jakarta)",
      fallbacks: "ui-monospace, monospace",
    },
  },
  radius: {
    base: 4,
    multiplier: 1.5,
  },
  tokens: {
    // Signature magenta-rose from the Sociofy logo's "O" + accent bar
    "--color-accent": ["#D61663", "#FF478B"],
    "--color-on-accent": ["#FFFFFF", "#0E0F12"],
    "--color-text-accent": ["#C41259", "#FF5C98"],
    "--color-icon-accent": ["#D61663", "#FF478B"],
    "--color-accent-muted": ["#D6166314", "#FF478B20"],

    // Unified, adaptive light & dark surface ramp (never jarring black blocks on light pages)
    "--color-background-body": ["#FFFFFF", "#0E0F12"],
    "--color-background-surface": ["#F5F6F9", "#15171C"],
    "--color-background-card": ["#FFFFFF", "#191C23"],
    "--color-background-muted": ["#ECEEF3", "#1F232C"],

    // Crisp, high-contrast inks across both modes
    "--color-text-primary": ["#111216", "#F5F6F8"],
    "--color-text-secondary": ["#424854", "#B8C0CC"],
    "--color-icon-primary": ["#111216", "#F5F6F8"],
    "--color-icon-secondary": ["#424854", "#B8C0CC"],

    // Sleek hairlines
    "--color-border": ["#11121614", "#F5F6F818"],
    "--color-border-emphasized": ["#11121626", "#F5F6F82E"],
    "--color-border-control": ["#42485455", "#B8C0CC44"],

    "--text-heading-1-weight": "600",
    "--text-heading-2-weight": "600",
    "--text-heading-3-weight": "600",
    "--text-display-1-weight": "600",
    "--text-display-2-weight": "600",
    "--text-display-3-weight": "600",
  },
});

export default sociofyTheme;
