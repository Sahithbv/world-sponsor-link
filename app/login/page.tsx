"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { supabase } from "../../lib/supabase";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const { data, error: loginError } = await supabase.auth.signInWithPassword({
        email: email.trim().toLowerCase(),
        password,
      });
      if (loginError) {
        const message = loginError.message.toLowerCase();
        if (loginError.code === "weak_password" || loginError.name === "AuthWeakPasswordError") {
          setError("Your existing password no longer meets WSL's updated security requirements. Please use Forgot password to set a stronger password, then sign in again.");
        } else if (message.includes("email not confirmed")) {
          setError("Please confirm your email using the link we sent before signing in.");
        } else if (message.includes("invalid login credentials")) {
          setError("Email or password is incorrect. If you have not created an account yet, sign up first; otherwise use Forgot password.");
        } else {
          setError(loginError.message);
        }
        return;
      }
      if (!data.session) {
        setError("Sign-in did not create a session. Please try again.");
        return;
      }
      router.replace("/dashboard");
      router.refresh();
    } catch (loginException) {
      setError(loginException instanceof Error ? loginException.message : "We could not sign you in. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main style={{ minHeight: "100vh", background: "#050505", color: "white", display: "flex", alignItems: "center", justifyContent: "center", padding: "40px 20px" }}>
      <div style={{ width: "100%", maxWidth: "520px" }}>
        <div style={{ textAlign: "center", marginBottom: "30px" }}>
          <div style={{ width: "68px", height: "68px", borderRadius: "18px", background: "#2563eb", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 25px", fontSize: "30px", fontWeight: "bold" }}>W</div>
          <h1 style={{ fontSize: "42px", margin: "0 0 10px" }}>Welcome back</h1>
          <p style={{ color: "#9ca3af", fontSize: "18px" }}>Sign in to your World Sponsor Link account.</p>
        </div>
        <div style={{ background: "#090909", border: "1px solid #292929", borderRadius: "24px", padding: "35px" }}>
          <form onSubmit={handleLogin}>
            <label htmlFor="login-email" style={{ display: "block", marginBottom: "10px", fontWeight: "600" }}>Email address</label>
            <input id="login-email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" required style={{ width: "100%", boxSizing: "border-box", padding: "16px", borderRadius: "14px", border: "1px solid #333", background: "#000", color: "white", fontSize: "16px", marginBottom: "24px" }} />
            <label htmlFor="login-password" style={{ display: "block", marginBottom: "10px", fontWeight: "600" }}>Password</label>
            <input id="login-password" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Enter your password" required style={{ width: "100%", boxSizing: "border-box", padding: "16px", borderRadius: "14px", border: "1px solid #333", background: "#000", color: "white", fontSize: "16px", marginBottom: "10px" }} />
            <div style={{ textAlign: "right", marginBottom: "24px" }}>
              <Link href="/forgot-password" style={{ color: "#3b82f6", textDecoration: "none", fontSize: "14px", fontWeight: "600" }}>Forgot password?</Link>
            </div>
            {error && <div role="alert" style={{ background: "#2b0808", border: "1px solid #8b1e1e", color: "#ff7777", padding: "14px", borderRadius: "12px", marginBottom: "20px" }}>{error}</div>}
            <button type="submit" disabled={loading} style={{ width: "100%", padding: "16px", borderRadius: "14px", border: "none", background: loading ? "#1e40af" : "#2563eb", color: "white", fontSize: "18px", fontWeight: "700", cursor: loading ? "not-allowed" : "pointer" }}>
              {loading ? "Signing in..." : "Sign in →"}
            </button>
          </form>
          <div style={{ textAlign: "center", marginTop: "28px", color: "#9ca3af" }}>
            Don&apos;t have an account?{" "}
            <Link href="/signup" style={{ color: "#60a5fa", fontWeight: "600", textDecoration: "none" }}>Create one</Link>
          </div>
          <div style={{ textAlign: "center", marginTop: "20px" }}>
            <Link href="/" style={{ color: "#9ca3af", textDecoration: "none" }}>← Back to home</Link>
          </div>
        </div>
      </div>
    </main>
  );
}
