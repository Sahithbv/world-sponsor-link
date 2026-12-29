"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "../../lib/supabase";
import {
  DEFAULT_DASHBOARD_PREFERENCES,
  loadDashboardPreferences,
  type DashboardPreferences,
} from "../../lib/dashboard-preferences";

type Profile = {
  full_name: string;
  account_type: "brand" | "organization";
  account_role: "member" | "founder";
};

export default function DashboardPage() {
  const router = useRouter();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [preferences, setPreferences] = useState<DashboardPreferences>(DEFAULT_DASHBOARD_PREFERENCES);
  const [loading, setLoading] = useState(true);
  const [loggingOut, setLoggingOut] = useState(false);
  const [switchingAccount, setSwitchingAccount] = useState(false);
  const [accountSwitchMessage, setAccountSwitchMessage] = useState("");
  const [canSwitchAccount, setCanSwitchAccount] = useState(false);

  useEffect(() => {
    async function loadDashboard() {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        router.push("/login");
        return;
      }
      setCanSwitchAccount(user.email?.toLowerCase() === "sahithshanmukhabv@gmail.com");
      const metadata = user.user_metadata ?? {};
      const metadataName =
        typeof metadata.full_name === "string" && metadata.full_name.trim()
          ? metadata.full_name.trim()
          : user.email?.split("@")[0] || "WSL member";
      const metadataAccountType =
        metadata.account_type === "organization" ? "organization" : "brand";

      const { data, error } = await supabase
        .from("profiles")
        .select("full_name, account_type, account_role")
        .eq("id", user.id)
        .maybeSingle();

      if (data) {
        setProfile(data);
      } else {
        console.error(
          "Unable to load the Auth-triggered profile:",
          error?.message
        );
        // Display safe Auth metadata as a temporary UI fallback only. The
        // database remains authoritative and the client cannot create roles.
        setProfile({
          full_name: metadataName,
          account_type: metadataAccountType,
          account_role: user.email?.toLowerCase() === "sahithshanmukhabv@gmail.com" ? "founder" : "member",
        });
      }
      const resolvedProfile = data ?? {
        full_name: metadataName,
        account_type: metadataAccountType,
        account_role: user.email?.toLowerCase() === "sahithshanmukhabv@gmail.com" ? "founder" as const : "member" as const,
      };
      setCanSwitchAccount(user.email?.toLowerCase() === "sahithshanmukhabv@gmail.com" && resolvedProfile.account_role === "founder");
      setPreferences(loadDashboardPreferences(user.id));
      setLoading(false);
    }
    loadDashboard();
  }, [router]);

  async function handleLogout() {
    setLoggingOut(true);
    await supabase.auth.signOut();
    router.push("/login");
  }

  async function handleSwitchAccount() {
    if (!profile || switchingAccount) return;
    setSwitchingAccount(true);
    setAccountSwitchMessage("");
    const nextType = profile.account_type === "brand" ? "organization" : "brand";
    const { data, error } = await supabase.rpc("switch_wsl_account_type", {
      p_account_type: nextType,
    });
    if (error) {
      setAccountSwitchMessage(error.message);
      setSwitchingAccount(false);
      return;
    }
    setProfile({ ...profile, account_type: data as "brand" | "organization" });
    setAccountSwitchMessage("Workspace switched. Your account and login remain the same.");
    setSwitchingAccount(false);
    router.refresh();
  }

  if (loading) {
    return <main className="min-h-screen bg-[#070b14] text-white flex items-center justify-center"><p className="text-slate-400">Loading your workspace...</p></main>;
  }

  const isOrganization = profile?.account_type === "organization";
  const firstName = profile?.full_name?.trim().split(" ")[0] || "there";
  const isLight = preferences.theme === "light";
  const pageBackground = isLight ? "bg-slate-100 text-slate-950" : preferences.theme === "dark" ? "bg-[#05070b] text-white" : "bg-[#070b14] text-white";
  const panel = isLight ? "bg-white border-slate-200 text-slate-900" : "bg-[#0d1422] border-white/10 text-white";
  const muted = isLight ? "text-slate-600" : "text-slate-400";
  const bannerStyle = preferences.bannerDataUrl
    ? { backgroundImage: "linear-gradient(90deg, rgba(4,8,16,.76), rgba(4,8,16,.18)), url(" + preferences.bannerDataUrl + ")" }
    : { backgroundImage: "linear-gradient(115deg, " + preferences.accent + "88, #0b1220 58%, #111827)" };

  return (
    <main className={"min-h-screen " + pageBackground}>
      <nav className={"border-b " + (isLight ? "border-slate-200 bg-white/90" : "border-white/10 bg-[#080d17]/90") + " backdrop-blur"}>
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-4 flex items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-3">
            <span className="text-2xl font-black tracking-tight" style={{ color: preferences.accent }}>WSL</span>
            <span className={"hidden sm:block text-sm " + muted}>World Sponsor Link</span>
          </Link>
          <div className="flex items-center gap-2 sm:gap-3 text-sm">
            <Link href="/opportunities" className={"hidden sm:inline px-3 py-2 " + muted + " hover:opacity-80"}>Marketplace</Link>
            <Link href="/notifications" className={"px-3 py-2 " + muted + " hover:opacity-80"}>Notifications</Link>
            <Link href="/profile" className={"px-3 py-2 " + muted + " hover:opacity-80"}>Profile</Link>
            <button onClick={handleLogout} disabled={loggingOut} className="rounded-xl border border-rose-500/30 px-3 py-2 text-rose-400 hover:bg-rose-500/10 disabled:opacity-50">
              {loggingOut ? "Logging out…" : "Log out"}
            </button>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-5 sm:px-8 py-8 sm:py-10">
        <section className={"relative overflow-hidden rounded-3xl border " + panel}>
          <div className="h-44 sm:h-56 bg-cover bg-center" style={bannerStyle} />
          <div className="px-5 sm:px-8 pb-7">
            <div className="flex flex-col sm:flex-row sm:items-end gap-4 -mt-12">
              <div className={"h-24 w-24 rounded-2xl border-4 " + (isLight ? "border-white bg-slate-200" : "border-[#0d1422] bg-slate-800") + " overflow-hidden flex items-center justify-center text-3xl font-bold text-white shadow-xl"} style={preferences.avatarDataUrl ? { backgroundImage: "url(" + preferences.avatarDataUrl + ")", backgroundSize: "cover", backgroundPosition: "center" } : { backgroundColor: preferences.accent }}>
                {!preferences.avatarDataUrl && firstName.charAt(0).toUpperCase()}
              </div>
              <div className="flex-1 min-w-0 sm:pb-1">
                <p className="text-xs font-semibold uppercase tracking-[.22em]" style={{ color: preferences.accent }}>{isOrganization ? "Organization workspace" : "Company workspace"}</p>
                <h1 className="text-3xl sm:text-4xl font-bold mt-1">Welcome, {firstName}.</h1>
                <p className={"mt-2 " + muted}>{isOrganization ? "Build visibility for your opportunities and manage incoming sponsorship interest." : "Discover opportunities, build relationships and manage your sponsorship partnerships."}</p>
              </div>
              <Link href="/dashboard/customize" className="inline-flex items-center justify-center rounded-xl px-4 py-3 text-sm font-semibold text-white transition hover:brightness-110" style={{ backgroundColor: preferences.accent }}>
                Customize dashboard
              </Link>
            </div>
            <div className="mt-5 flex flex-wrap gap-2">
              {canSwitchAccount && <span className="rounded-full border border-blue-500/40 bg-blue-500/10 px-3 py-1.5 text-xs font-semibold text-blue-400">Founder account</span>}
              <span className={"rounded-full border px-3 py-1.5 text-xs " + (isLight ? "border-slate-200 bg-slate-50" : "border-white/10 bg-white/5") + " " + muted}>Active workspace: <strong className="ml-1">{isOrganization ? "Organization" : "Company"}</strong></span>
              <span className={"rounded-full border px-3 py-1.5 text-xs " + (isLight ? "border-slate-200 bg-slate-50" : "border-white/10 bg-white/5") + " " + muted}>Your personal workspace</span>
            </div>
            {canSwitchAccount && (
              <div className="mt-4 flex flex-wrap items-center gap-3">
                <button type="button" onClick={handleSwitchAccount} disabled={switchingAccount} className="rounded-xl border border-blue-500/40 px-4 py-2 text-sm font-semibold text-blue-400 hover:bg-blue-500/10 disabled:opacity-50">
                  {switchingAccount ? "Switching…" : "Switch to " + (isOrganization ? "Company" : "Organization") + " mode"}
                </button>
                {accountSwitchMessage && <span role="status" className="text-sm text-slate-400">{accountSwitchMessage}</span>}
              </div>
            )}
          </div>
        </section>

        <section className="mt-9">
          <div className="mb-5">
            <p className="text-xs font-semibold uppercase tracking-[.2em]" style={{ color: preferences.accent }}>Your workspace</p>
            <h2 className="text-2xl font-bold mt-2">{isOrganization ? "Manage your sponsorship presence" : "Find your next partnership"}</h2>
            <p className={"mt-1 " + muted}>{isOrganization ? "Create opportunities and keep track of the brands interested in them." : "Explore opportunities and keep your applications and partnerships organized."}</p>
          </div>
          <div className="grid md:grid-cols-3 gap-4">
            {isOrganization ? (
              <>
                <DashboardAction href="/create-opportunity" icon="＋" title="Create an opportunity" description="Publish an event, team, project or community that needs sponsorship." accent={preferences.accent} panel={panel} muted={muted} />
                <DashboardAction href="/opportunities" icon="◈" title="Browse marketplace" description="Explore the wider marketplace and see current listings." accent={preferences.accent} panel={panel} muted={muted} />
                <DashboardAction href="/partnerships" icon="⇄" title="Review partnerships" description="Review sponsorship applications and manage incoming interest." accent={preferences.accent} panel={panel} muted={muted} />
              </>
            ) : (
              <>
                <DashboardAction href="/opportunities" icon="⌕" title="Find opportunities" description="Discover events, creators, teams and organizations seeking sponsors." accent={preferences.accent} panel={panel} muted={muted} />
                <DashboardAction href="/partnerships" icon="⇄" title="My partnerships" description="Track your sponsorship applications and partnership progress." accent={preferences.accent} panel={panel} muted={muted} />
                <DashboardAction href="/profile" icon="◎" title="Company profile" description="Keep your company details up to date and make your presence recognizable." accent={preferences.accent} panel={panel} muted={muted} />
              </>
            )}
          </div>
        </section>

        <section className={"mt-8 rounded-2xl border p-6 sm:p-7 " + panel}>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[.2em]" style={{ color: preferences.accent }}>Make it yours</p>
              <h2 className="text-xl font-bold mt-2">Your dashboard, your identity.</h2>
              <p className={"mt-2 max-w-2xl " + muted}>Set your profile image, cover banner, theme and accent colour. Preferences are saved separately for this signed-in account on this browser.</p>
            </div>
            <Link href="/dashboard/customize" className="shrink-0 rounded-xl border px-4 py-3 text-sm font-semibold transition hover:brightness-110" style={{ borderColor: preferences.accent, color: preferences.accent }}>
              Open appearance settings →
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}

function DashboardAction({ href, icon, title, description, accent, panel, muted }: {
  href: string;
  icon: string;
  title: string;
  description: string;
  accent: string;
  panel: string;
  muted: string;
}) {
  return (
    <Link href={href} className={"group rounded-2xl border p-6 transition hover:-translate-y-0.5 hover:shadow-xl " + panel} style={{ borderColor: accent + "55" }}>
      <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl text-xl font-bold text-white" style={{ backgroundColor: accent }}>{icon}</span>
      <h3 className="text-lg font-bold mt-5 group-hover:opacity-80">{title}</h3>
      <p className={"text-sm leading-6 mt-2 " + muted}>{description}</p>
      <span className="inline-block text-sm font-semibold mt-5" style={{ color: accent }}>Open →</span>
    </Link>
  );
}
