"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { supabase } from "../../lib/supabase";
import { isStrongPassword } from "../../lib/password-policy";

export default function SignupPage() {
  const router = useRouter();
  const [accountType, setAccountType] = useState<"brand" | "organization">("brand");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [confirmationMessage, setConfirmationMessage] = useState("");

  async function handleSignup(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setConfirmationMessage("");

    const normalizedName = fullName.trim();
    const normalizedEmail = email.trim().toLowerCase();

    if (!normalizedName || !normalizedEmail || !password) {
      setError("Please fill in all fields.");
      return;
    }
    if (!isStrongPassword(password)) {
      setError("Use at least 8 characters, including a lowercase letter, an uppercase letter, a number, and a special character.");
      return;
    }
    const normalizedPhone = phoneNumber.trim();
    const phoneDigits = normalizedPhone.replace(/\D/g, "");
    if (
      normalizedPhone &&
      (!/^\+?[0-9\s().-]+$/.test(normalizedPhone) ||
        phoneDigits.length < 7 ||
        phoneDigits.length > 15)
    ) {
      setError("Enter a valid international phone number, or leave this field blank.");
      return;
    }

    setLoading(true);
    try {
      const { data, error: signupError } = await supabase.auth.signUp({
        email: normalizedEmail,
        password,
        options: {
          data: {
            full_name: normalizedName,
            account_type: accountType,
            ...(normalizedPhone ? { phone_number: normalizedPhone } : {}),
          },
        },
      });

      if (signupError) {
        const message = signupError.message.toLowerCase();
        if (message.includes("already registered") || message.includes("already been registered") || message.includes("user already")) {
          setError("An account with this email already exists. Please log in or reset your password instead.");
        } else {
          setError(signupError.message);
        }
        return;
      }

      if (!data.user) {
        setError("Supabase did not return a user record. Please try again.");
        return;
      }

      // With email confirmation enabled, Supabase can return an obfuscated
      // user with no identities for an email that is already registered.
      if (data.user.identities?.length === 0) {
        setError("An account with this email already exists. Please log in or reset your password instead.");
        return;
      }

      // Supabase may require email confirmation. In that case there is no
      // authenticated session yet, so sending the user to the dashboard
      // would immediately bounce them back to login.
      if (!data.session) {
        setConfirmationMessage(
          "Your account has been created. Check your inbox for the confirmation link, verify your email, then sign in. If the email does not arrive, check spam or request another confirmation email."
        );
        return;
      }

      // The database Auth trigger creates profiles atomically at signup.
      // The client intentionally has no permission to insert or change roles.
      const { data: profile, error: profileError } = await supabase
        .from("profiles")
        .select("id")
        .eq("id", data.user.id)
        .maybeSingle();

      if (profileError || !profile) {
        setError(
          "Your login was created, but WSL could not verify the profile record. Please contact support before creating another account."
        );
        return;
      }

      router.replace("/dashboard");
      router.refresh();
    } catch (signupException) {
      setError(
        signupException instanceof Error
          ? signupException.message
          : "We could not complete signup. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-black text-white flex items-center justify-center px-6 py-12">
      <div className="w-full max-w-md">
        <Link href="/" className="block text-center mb-10">
          <div className="text-3xl font-bold"><span className="text-blue-500">WSL</span></div>
          <p className="text-gray-500 text-sm mt-1">World Sponsor Link</p>
        </Link>

        <div className="bg-zinc-950 border border-zinc-800 rounded-2xl p-8 shadow-2xl">
          <h1 className="text-3xl font-bold text-center">Create your account</h1>
          <p className="text-gray-400 text-center mt-2 mb-8">Join the sponsorship marketplace</p>

          <form onSubmit={handleSignup}>
            <label className="block text-sm font-medium mb-3">I want to...</label>
            <div className="grid grid-cols-2 gap-3 mb-6">
              <button type="button" onClick={() => setAccountType("brand")} aria-pressed={accountType === "brand"} className={`p-4 rounded-xl border text-left transition ${accountType === "brand" ? "border-blue-500 bg-blue-500/10" : "border-zinc-700 hover:border-zinc-500"}`}>
                <div className="font-semibold">🏢 I&apos;m a Brand</div>
                <div className="text-xs text-gray-400 mt-1">Find sponsorship opportunities</div>
              </button>
              <button type="button" onClick={() => setAccountType("organization")} aria-pressed={accountType === "organization"} className={`p-4 rounded-xl border text-left transition ${accountType === "organization" ? "border-blue-500 bg-blue-500/10" : "border-zinc-700 hover:border-zinc-500"}`}>
                <div className="font-semibold">🎯 I Need a Sponsor</div>
                <div className="text-xs text-gray-400 mt-1">Find sponsors for my opportunity</div>
              </button>
            </div>

            <label htmlFor="signup-name" className="block text-sm font-medium mb-2">Full name</label>
            <input id="signup-name" type="text" autoComplete="name" value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="Your name" required className="w-full bg-black border border-zinc-700 rounded-xl px-4 py-3 mb-5 outline-none focus:border-blue-500" />

            <label htmlFor="signup-email" className="block text-sm font-medium mb-2">Email</label>
            <input id="signup-email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" required className="w-full bg-black border border-zinc-700 rounded-xl px-4 py-3 mb-5 outline-none focus:border-blue-500" />

            <label htmlFor="signup-phone" className="block text-sm font-medium mb-2">Phone number <span className="text-gray-500 font-normal">(optional)</span></label>
            <input id="signup-phone" type="tel" autoComplete="tel" value={phoneNumber} onChange={(e) => setPhoneNumber(e.target.value)} placeholder="Your phone number (optional)" className="w-full bg-black border border-zinc-700 rounded-xl px-4 py-3 mb-5 outline-none focus:border-blue-500" />

            <label htmlFor="signup-password" className="block text-sm font-medium mb-2">Password</label>
            <input id="signup-password" type="password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Create a strong password" minLength={8} required className="w-full bg-black border border-zinc-700 rounded-xl px-4 py-3 mb-2 outline-none focus:border-blue-500" />
            <p className="text-xs text-gray-400 mb-5 leading-5">At least 8 characters, with 1 lowercase letter, 1 uppercase letter, 1 number, and 1 special character.</p>

            {error && <div role="alert" className="bg-red-500/10 border border-red-500/30 text-red-400 rounded-xl p-3 text-sm mb-5">{error}</div>}
            {confirmationMessage && <div role="status" className="bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 rounded-xl p-4 text-sm mb-5 leading-6">{confirmationMessage}<Link href="/login" className="block mt-3 font-semibold text-blue-400 hover:text-blue-300">Continue to login →</Link></div>}

            <button type="submit" disabled={loading || Boolean(confirmationMessage)} className="w-full bg-blue-600 hover:bg-blue-500 disabled:bg-blue-900 py-3 rounded-xl font-semibold transition">
              {loading ? "Creating account..." : confirmationMessage ? "Account created" : "Create Account"}
            </button>
          </form>

          <p className="text-center text-gray-400 text-sm mt-6">
            Already have an account?{" "}
            <Link href="/login" className="text-blue-500 hover:text-blue-400">Log in</Link>
          </p>
        </div>
      </div>
    </main>
  );
}
