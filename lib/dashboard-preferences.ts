export type DashboardTheme = "midnight" | "dark" | "light";

export type DashboardPreferences = {
  theme: DashboardTheme;
  accent: string;
  avatarDataUrl: string;
  bannerDataUrl: string;
};

export const DEFAULT_DASHBOARD_PREFERENCES: DashboardPreferences = {
  theme: "midnight",
  accent: "#3b82f6",
  avatarDataUrl: "",
  bannerDataUrl: "",
};

const STORAGE_PREFIX = "wsl-dashboard-preferences-v1";

export function dashboardPreferencesKey(userId: string) {
  return STORAGE_PREFIX + ":" + userId;
}

export function loadDashboardPreferences(userId: string): DashboardPreferences {
  if (typeof window === "undefined") return DEFAULT_DASHBOARD_PREFERENCES;
  try {
    const raw = window.localStorage.getItem(dashboardPreferencesKey(userId));
    if (!raw) return DEFAULT_DASHBOARD_PREFERENCES;
    const parsed = JSON.parse(raw) as Partial<DashboardPreferences>;
    const validTheme: DashboardTheme =
      parsed.theme === "dark" || parsed.theme === "light" || parsed.theme === "midnight"
        ? parsed.theme
        : "midnight";
    const validAccent =
      typeof parsed.accent === "string" && /^#[0-9a-fA-F]{6}$/.test(parsed.accent)
        ? parsed.accent
        : DEFAULT_DASHBOARD_PREFERENCES.accent;
    return {
      theme: validTheme,
      accent: validAccent,
      avatarDataUrl: typeof parsed.avatarDataUrl === "string" ? parsed.avatarDataUrl : "",
      bannerDataUrl: typeof parsed.bannerDataUrl === "string" ? parsed.bannerDataUrl : "",
    };
  } catch {
    return DEFAULT_DASHBOARD_PREFERENCES;
  }
}

export function saveDashboardPreferences(userId: string, preferences: DashboardPreferences) {
  window.localStorage.setItem(dashboardPreferencesKey(userId), JSON.stringify(preferences));
  window.dispatchEvent(new Event("wsl-preferences-updated"));
}
