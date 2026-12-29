"use client";

import { useEffect, useState, type ChangeEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "../../../lib/supabase";
import {
  DEFAULT_DASHBOARD_PREFERENCES,
  loadDashboardPreferences,
  saveDashboardPreferences,
  type DashboardPreferences,
  type DashboardTheme,
} from "../../../lib/dashboard-preferences";

const themes: { id: DashboardTheme; name: string; description: string; preview: string }[] = [
  { id: "midnight", name: "Midnight", description: "Deep navy and a premium low-light feel.", preview: "linear-gradient(135deg,#070b14,#17233b)" },
  { id: "dark", name: "Carbon", description: "Minimal black and graphite.", preview: "linear-gradient(135deg,#05070b,#292d35)" },
  { id: "light", name: "Cloud", description: "A clean, bright workspace.", preview: "linear-gradient(135deg,#f8fafc,#cbd5e1)" },
];

export default function CustomizeDashboardPage() {
  const router = useRouter();
  const [userId, setUserId] = useState("");
  const [fullName, setFullName] = useState("Your profile");
  const [preferences, setPreferences] = useState<DashboardPreferences>(DEFAULT_DASHBOARD_PREFERENCES);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    async function load() {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        router.push("/login");
        return;
      }
      setUserId(user.id);
      const { data } = await supabase.from("profiles").select("full_name").eq("id", user.id).single();
      if (data?.full_name) setFullName(data.full_name);
      setPreferences(loadDashboardPreferences(user.id));
      setLoading(false);
    }
    load();
  }, [router]);

  function updateImage(event: ChangeEvent<HTMLInputElement>, field: "avatarDataUrl" | "bannerDataUrl") {
    const file = event.target.files?.[0];
    if (!file) return;
    setError("");
    setMessage("");
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setError("Choose a JPG, PNG or WebP image.");
      event.target.value = "";
      return;
    }
    const maxBytes = field === "avatarDataUrl" ? 500 * 1024 : 900 * 1024;
    if (file.size > maxBytes) {
      setError(field === "avatarDataUrl" ? "Profile photos must be 500 KB or smaller." : "Banner images must be 900 KB or smaller.");
      event.target.value = "";
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setPreferences((current) => ({ ...current, [field]: reader.result as string }));
      }
    };
    reader.onerror = () => setError("The selected image could not be read.");
    reader.readAsDataURL(file);
    event.target.value = "";
  }

  function save() {
    setSaving(true);
    setError("");
    setMessage("");
    try {
      saveDashboardPreferences(userId, preferences);
      setMessage("Appearance saved for this account on this browser.");
    } catch {
      setError("Your browser could not store these images. Try smaller image files.");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return <main className="min-h-screen bg-[#070b14] text-white flex items-center justify-center"><p className="text-slate-400">Loading appearance settings...</p></main>;
  }

  const initials = fullName.trim().split(/\s+/).map((part) => part[0]).slice(0, 2).join("").toUpperCase() || "WS";
  const bannerStyle = preferences.bannerDataUrl
    ? { backgroundImage: "linear-gradient(90deg,rgba(3,7,18,.58),rgba(3,7,18,.08)),url(" + preferences.bannerDataUrl + ")" }
    : { backgroundImage: "linear-gradient(120deg," + preferences.accent + "88,#111827 72%)" };
  const light = preferences.theme === "light";

  return (
    <main className={"min-h-screen " + (light ? "bg-slate-100 text-slate-950" : preferences.theme === "dark" ? "bg-[#05070b] text-white" : "bg-[#070b14] text-white")}>
      <div className="max-w-6xl mx-auto px-5 sm:px-8 py-8">
        <div className="flex items-center justify-between gap-4 mb-8">
          <div>
            <Link href="/dashboard" className="text-sm text-slate-400 hover:text-white">← Back to dashboard</Link>
            <h1 className="text-3xl sm:text-4xl font-bold mt-3">Customize your dashboard</h1>
            <p className="text-sm text-slate-400 mt-2">Personalize the appearance of your WSL account.</p>
          </div>
          <span className="text-2xl font-black" style={{ color: preferences.accent }}>WSL</span>
        </div>

        <div className="grid lg:grid-cols-[1fr_1.1fr] gap-6 items-start">
          <div className="space-y-6">
            <section className="rounded-2xl border border-white/10 bg-white/[0.03] p-6">
              <h2 className="text-lg font-bold">Choose a theme</h2>
              <p className="text-sm text-slate-400 mt-1">This changes the look of your dashboard.</p>
              <div className="grid sm:grid-cols-3 gap-3 mt-5">
                {themes.map((theme) => (
                  <button key={theme.id} type="button" onClick={() => setPreferences((current) => ({ ...current, theme: theme.id }))} className={"rounded-xl border p-2 text-left transition " + (preferences.theme === theme.id ? "border-blue-400 ring-2 ring-blue-400/20" : "border-white/10 hover:border-white/30")}>
                    <span className="block h-16 rounded-lg" style={{ background: theme.preview }} />
                    <span className="block text-sm font-semibold mt-3">{theme.name}</span>
                    <span className="block text-xs text-slate-400 mt-1 leading-5">{theme.description}</span>
                    <span className="block text-xs mt-2" style={{ color: preferences.theme === theme.id ? preferences.accent : "#94a3b8" }}>{preferences.theme === theme.id ? "Selected" : "Select theme"}</span>
                  </button>
                ))}
              </div>
            </section>

            <section className="rounded-2xl border border-white/10 bg-white/[0.03] p-6">
              <h2 className="text-lg font-bold">Accent colour</h2>
              <p className="text-sm text-slate-400 mt-1">Choose the colour used for highlights and actions.</p>
              <div className="flex items-center gap-4 mt-5">
                <input aria-label="Dashboard accent colour" type="color" value={preferences.accent} onChange={(event) => setPreferences((current) => ({ ...current, accent: event.target.value }))} className="h-12 w-16 rounded-lg border-0 bg-transparent cursor-pointer" />
                <div><p className="font-semibold">{preferences.accent.toUpperCase()}</p><p className="text-xs text-slate-400">Custom accent</p></div>
                <button type="button" onClick={() => setPreferences((current) => ({ ...current, accent: "#3b82f6" }))} className="ml-auto text-sm text-slate-300 underline underline-offset-4">Reset blue</button>
              </div>
              <div className="flex flex-wrap gap-2 mt-5">
                {["#3b82f6", "#8b5cf6", "#10b981", "#f59e0b", "#f43f5e", "#06b6d4"].map((colour) => (
                  <button key={colour} type="button" aria-label={"Use " + colour + " accent"} onClick={() => setPreferences((current) => ({ ...current, accent: colour }))} className="h-8 w-8 rounded-full border-2" style={{ backgroundColor: colour, borderColor: preferences.accent === colour ? "white" : "transparent" }} />
                ))}
              </div>
            </section>

            <section className="rounded-2xl border border-white/10 bg-white/[0.03] p-6">
              <h2 className="text-lg font-bold">Profile photo and banner</h2>
              <p className="text-sm text-slate-400 mt-1">Use clear images that represent you or your organization.</p>
              <label className="block text-sm font-medium mt-5 mb-2">Profile photo <span className="text-slate-500 font-normal">(JPG, PNG or WebP · max 500 KB)</span></label>
              <input type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => updateImage(event, "avatarDataUrl")} className="block w-full text-sm text-slate-400 file:mr-4 file:rounded-lg file:border-0 file:bg-white/10 file:px-4 file:py-2 file:text-white hover:file:bg-white/15" />
              {preferences.avatarDataUrl && <button type="button" onClick={() => setPreferences((current) => ({ ...current, avatarDataUrl: "" }))} className="mt-2 text-xs text-rose-400 underline">Remove profile photo</button>}
              <label className="block text-sm font-medium mt-6 mb-2">Profile banner <span className="text-slate-500 font-normal">(JPG, PNG or WebP · max 900 KB)</span></label>
              <input type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => updateImage(event, "bannerDataUrl")} className="block w-full text-sm text-slate-400 file:mr-4 file:rounded-lg file:border-0 file:bg-white/10 file:px-4 file:py-2 file:text-white hover:file:bg-white/15" />
              {preferences.bannerDataUrl && <button type="button" onClick={() => setPreferences((current) => ({ ...current, bannerDataUrl: "" }))} className="mt-2 text-xs text-rose-400 underline">Remove banner</button>}
              <p className="text-xs text-amber-300/90 mt-5 leading-5">Storage note: these appearance settings are currently saved in this browser and kept separate by account. They will not sync to another device until WSL profile storage is connected to the database.</p>
            </section>
          </div>

          <section className="lg:sticky lg:top-6 rounded-2xl border border-white/10 bg-white/[0.03] p-5 sm:p-6">
            <div className="flex items-center justify-between mb-4">
              <div><h2 className="font-bold">Live preview</h2><p className="text-xs text-slate-400 mt-1">Changes appear here before saving.</p></div>
              <span className="text-xs text-slate-500">WSL dashboard</span>
            </div>
            <div className={"overflow-hidden rounded-2xl border " + (light ? "border-slate-200 bg-slate-100 text-slate-950" : "border-white/10 bg-[#080d17] text-white")}>
              <div className="h-36 bg-cover bg-center" style={bannerStyle} />
              <div className="px-5 pb-5">
                <div className="flex items-end gap-3 -mt-9">
                  <div className="h-[72px] w-[72px] rounded-2xl border-4 border-[#080d17] flex items-center justify-center text-xl font-bold text-white overflow-hidden" style={preferences.avatarDataUrl ? { backgroundImage: "url(" + preferences.avatarDataUrl + ")", backgroundSize: "cover", backgroundPosition: "center" } : { backgroundColor: preferences.accent }}>{preferences.avatarDataUrl ? "" : initials}</div>
                  <div className="pb-1 min-w-0"><p className="text-xs font-semibold uppercase tracking-widest" style={{ color: preferences.accent }}>Your account</p><p className="font-bold truncate">{fullName}</p></div>
                </div>
                <p className={"text-sm mt-4 " + (light ? "text-slate-600" : "text-slate-400")}>Your WSL workspace is ready to be personalized.</p>
                <div className="grid grid-cols-2 gap-3 mt-5">
                  <div className="rounded-xl border border-white/10 p-3"><span className="block h-2 w-10 rounded-full" style={{ backgroundColor: preferences.accent }} /><span className="block text-xs mt-3">Workspace</span></div>
                  <div className="rounded-xl border border-white/10 p-3"><span className="block h-2 w-10 rounded-full bg-slate-500" /><span className="block text-xs mt-3">Partnerships</span></div>
                </div>
              </div>
            </div>
            {error && <p role="alert" className="rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-300 p-3 text-sm mt-5">{error}</p>}
            {message && <p role="status" className="rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 p-3 text-sm mt-5">{message}</p>}
            <button type="button" onClick={save} disabled={saving || !userId} className="w-full rounded-xl py-3 mt-5 font-semibold text-white transition hover:brightness-110 disabled:opacity-50" style={{ backgroundColor: preferences.accent }}>{saving ? "Saving…" : "Save appearance"}</button>
            <button type="button" onClick={() => { setPreferences(DEFAULT_DASHBOARD_PREFERENCES); setMessage(""); setError(""); }} className="w-full rounded-xl border border-white/10 py-3 mt-2 text-sm text-slate-300 hover:bg-white/5">Reset preview</button>
            <Link href="/dashboard" className="block text-center text-sm text-slate-400 hover:text-white mt-4">Return to dashboard</Link>
          </section>
        </div>
      </div>
    </main>
  );
}
