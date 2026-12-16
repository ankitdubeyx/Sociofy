"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { MotionConfig } from "framer-motion";
import { Theme } from "@astryxdesign/core/theme";
import { sociofyTheme } from "@/themes/sociofy";
import { siteConfig } from "@/lib/siteConfig";

export type ThemePreference = "system" | "light" | "dark";

interface SiteContextValue {
  themePreference: ThemePreference;
  resolvedMode: "light" | "dark";
  setThemePreference: (next: ThemePreference) => void;
  cycleThemePreference: () => void;
  selectedService: string;
  setSelectedService: (service: string) => void;
  selectServiceAndScroll: (service: string) => void;
}

const SiteContext = createContext<SiteContextValue | null>(null);

const THEME_STORAGE_KEY = "sociofy_theme_preference_v1";

export function useSiteContext(): SiteContextValue {
  const ctx = useContext(SiteContext);
  if (!ctx) {
    throw new Error("useSiteContext must be used inside AstryxProvider");
  }
  return ctx;
}

export function AstryxProvider({ children }: { children: ReactNode }) {
  const [themePreference, setThemePreferenceState] = useState<ThemePreference>("system");
  const [systemDark, setSystemDark] = useState(false);
  const [selectedService, setSelectedService] = useState<string>(
    siteConfig.services.items[0].title
  );

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
      if (saved === "light" || saved === "dark" || saved === "system") {
        setThemePreferenceState(saved);
      }
    } catch {
      // Ignore storage read errors
    }

    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    setSystemDark(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setSystemDark(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  const setThemePreference = useCallback((next: ThemePreference) => {
    setThemePreferenceState(next);
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, next);
    } catch {
      // Ignore storage write errors
    }
  }, []);

  const cycleThemePreference = useCallback(() => {
    setThemePreference(
      themePreference === "system"
        ? "light"
        : themePreference === "light"
        ? "dark"
        : "system"
    );
  }, [themePreference, setThemePreference]);

  const selectServiceAndScroll = useCallback((service: string) => {
    setSelectedService(service);
    const el = document.getElementById("contact");
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
  }, []);

  const resolvedMode: "light" | "dark" =
    themePreference === "system" ? (systemDark ? "dark" : "light") : themePreference;

  return (
    <SiteContext.Provider
      value={{
        themePreference,
        resolvedMode,
        setThemePreference,
        cycleThemePreference,
        selectedService,
        setSelectedService,
        selectServiceAndScroll,
      }}
    >
      <Theme theme={sociofyTheme} mode={themePreference}>
        <MotionConfig reducedMotion="user">{children}</MotionConfig>
      </Theme>
    </SiteContext.Provider>
  );
}
