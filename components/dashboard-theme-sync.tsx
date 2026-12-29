"use client";

import { useEffect } from "react";
import { supabase } from "../lib/supabase";
import { loadDashboardPreferences } from "../lib/dashboard-preferences";

function applyAccountTheme(userId: string | undefined) {
  const root = document.documentElement;
  if (!userId) {
    root.removeAttribute("data-wsl-theme");
    root.style.removeProperty("--wsl-accent");
    return;
  }
  const preferences = loadDashboardPreferences(userId);
  root.setAttribute("data-wsl-theme", preferences.theme);
  root.style.setProperty("--wsl-accent", preferences.accent);
}

export default function DashboardThemeSync() {
  useEffect(() => {
    let active = true;

    supabase.auth.getUser().then(({ data: { user } }) => {
      if (active) applyAccountTheme(user?.id);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      applyAccountTheme(session?.user.id);
    });

    const refresh = () => {
      supabase.auth.getUser().then(({ data: { user } }) => {
        if (active) applyAccountTheme(user?.id);
      });
    };

    window.addEventListener("wsl-preferences-updated", refresh);
    return () => {
      active = false;
      subscription.unsubscribe();
      window.removeEventListener("wsl-preferences-updated", refresh);
    };
  }, []);

  return null;
}
