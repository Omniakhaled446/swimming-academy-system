"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { btnPrimary, inputCls } from "@/components/swimmer/ui";
import { useSwimmerProfile } from "@/components/swimmer/SwimmerProfileContext";
import { Logo, Waves } from "@/components/layout/Icons";
import { todayISO } from "@/lib/age";
const levels = ["Beginner", "Intermediate", "Advanced"];

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block text-sm font-semibold text-primary dark:text-slate-200">
      {label}
      <div className="mt-1 font-normal">{children}</div>
    </label>
  );
}

export default function SwimmerLoginPage() {
  const router = useRouter();
  const { registerSwimmer } = useSwimmerProfile();
  const [reg, setReg] = useState({ name: "", dateOfBirth: "", phone: "", email: "", password: "", level: "Beginner" });
  const [login, setLogin] = useState({ id: "", password: "" });
  const [error, setError] = useState("");
  const [mode, setMode] = useState<"login" | "register">("login");

  // TEMPORARY (demo only): no account is created and the password is not saved.
  // Replace with Supabase Auth sign-up before release.
  const register = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reg.name || !reg.phone || !reg.email || !reg.password) return setError("Fill in every field to create your account.");
    setError("");
    registerSwimmer({ name: reg.name, dateOfBirth: reg.dateOfBirth, email: reg.email, phone: reg.phone, level: reg.level });
    router.push("/swimmer/subscription");
  };

  // TEMPORARY (demo only): any non-empty email/phone and password can sign in.
  // Replace with Supabase Auth before release.
  const signIn = (e: React.FormEvent) => {
    e.preventDefault();
    if (!login.id || !login.password) return setError("Enter your email or phone and your password.");
    setError("");
    router.push("/swimmer/dashboard");
  };

  return (
    <main className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-gradient-to-b from-white to-surface p-4 pb-24 dark:from-[#070d19] dark:to-[#070d19]">
      <div className="mb-5 flex flex-col items-center text-center">
        <Logo className="h-10 w-16" />
        <h1 className="mt-1 text-2xl font-bold leading-tight text-primary dark:text-slate-100">Swimming<br />Academy</h1>
        <p className="text-sm font-semibold text-secondary dark:text-sky-400">Swimmer Portal</p>
      </div>

      <div className={`relative z-10 w-full rounded-3xl bg-white p-6 shadow-xl ring-1 ring-sky-100 dark:bg-[#0f172a] dark:shadow-none dark:ring-slate-800 ${mode === "login" ? "max-w-sm" : "max-w-lg"}`}>
        <div className="mb-5 text-center">
          <h2 className="text-xl font-bold text-primary dark:text-slate-100">{mode === "login" ? "Welcome Back" : "Create account"}</h2>
          <p className="text-sm text-gray-500 dark:text-slate-400">{mode === "login" ? "Sign in to your swimmer account" : "Register to choose your sessions"}</p>
        </div>

        {mode === "login" ? (
          <form onSubmit={signIn} className="space-y-4">
            <Field label="Email or phone">
              <input className={inputCls} placeholder="name@example.com" value={login.id} onChange={(e) => setLogin({ ...login, id: e.target.value })} />
            </Field>
            <Field label="Password">
              <input className={inputCls} type="password" placeholder="Your password" value={login.password} onChange={(e) => setLogin({ ...login, password: e.target.value })} />
            </Field>
            <button type="button" className="text-sm font-semibold text-secondary underline dark:text-sky-400">Forgot password?</button>
            {error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700 dark:bg-red-950/60 dark:text-red-300 dark:ring-1 dark:ring-red-900/60">{error}</p>}
            <button type="submit" className={`${btnPrimary} w-full py-3`}>Sign In</button>
          </form>
        ) : (
          <form onSubmit={register} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Full name">
                <input className={inputCls} placeholder="Your full name" value={reg.name} onChange={(e) => setReg({ ...reg, name: e.target.value })} />
              </Field>
              <Field label="Date of birth">
                <input className={inputCls} type="date" max={todayISO()} value={reg.dateOfBirth} onChange={(e) => setReg({ ...reg, dateOfBirth: e.target.value })} />
              </Field>
              <Field label="Phone (WhatsApp)">
                <input className={inputCls} placeholder="01X XXXX XXXX" value={reg.phone} onChange={(e) => setReg({ ...reg, phone: e.target.value })} />
              </Field>
              <Field label="Email">
                <input className={inputCls} type="email" placeholder="name@example.com" value={reg.email} onChange={(e) => setReg({ ...reg, email: e.target.value })} />
              </Field>
              <Field label="Password">
                <input className={inputCls} type="password" placeholder="Choose a password" value={reg.password} onChange={(e) => setReg({ ...reg, password: e.target.value })} />
              </Field>
              <Field label="Level">
                <select className={inputCls} value={reg.level} onChange={(e) => setReg({ ...reg, level: e.target.value })}>
                  {levels.map((l) => <option key={l}>{l}</option>)}
                </select>
              </Field>
            </div>
            {error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700 dark:bg-red-950/60 dark:text-red-300 dark:ring-1 dark:ring-red-900/60">{error}</p>}
            <button type="submit" className={`${btnPrimary} w-full py-3`}>Create account</button>
          </form>
        )}

        <button
          type="button"
          className="mt-4 w-full text-center text-sm font-semibold text-secondary hover:underline dark:text-sky-400"
          onClick={() => { setError(""); setMode(mode === "login" ? "register" : "login"); }}
        >
          {mode === "login" ? "New here? Create account" : "Already registered? Sign in"}
        </button>
      </div>

      <Waves className="absolute inset-x-0 bottom-0 h-44 opacity-90 dark:opacity-20" />
    </main>
  );
}
