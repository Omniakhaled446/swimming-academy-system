"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { btnPrimary, inputCls } from "@/components/swimmer/ui";
import { useSwimmerProfile } from "@/components/swimmer/SwimmerProfileContext";
const levels = ["Beginner", "Intermediate", "Advanced"];

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block text-sm font-semibold text-[#0a3d62]">
      {label}
      <div className="mt-1 font-normal">{children}</div>
    </label>
  );
}

export default function SwimmerLoginPage() {
  const router = useRouter();
  const { registerSwimmer } = useSwimmerProfile();
  const [reg, setReg] = useState({ name: "", age: "", phone: "", email: "", password: "", level: "Beginner" });
  const [login, setLogin] = useState({ id: "", password: "" });
  const [error, setError] = useState("");

  const register = (e: React.FormEvent) => {
  e.preventDefault();
  if (!reg.name || !reg.phone || !reg.email || !reg.password) return setError("Fill in every field to create your account.");
  setError("");
  registerSwimmer({ name: reg.name, age: reg.age, email: reg.email, phone: reg.phone, level: reg.level });
  // TODO: POST to your API
  router.push("/swimmer/subscription");
};

  const signIn = (e: React.FormEvent) => {
    e.preventDefault();
    if (!login.id || !login.password) return setError("Enter your email or phone and your password.");
    setError("");
    // TODO: real authentication
    router.push("/swimmer/dashboard");
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f1f8fb] p-4">
      <div className="grid w-full max-w-6xl overflow-hidden rounded-3xl bg-white shadow-lg ring-1 ring-[#d8e8f2] lg:grid-cols-[300px_1fr_1fr]">
        <aside className="bg-[#0a3d62] p-8 text-white">
          <h1 className="text-xl font-bold">Swimming Academy</h1>
          <p className="mt-1 text-sm text-sky-200">Swimmer workspace</p>
          <p className="mt-8 text-lg leading-relaxed">
            Create an account, choose your package and pick the session times that suit you.
          </p>
        </aside>

        <form onSubmit={register} className="space-y-4 border-b border-[#d8e8f2] p-6 lg:border-b-0 lg:border-e">
          <div>
            <h2 className="text-2xl font-bold text-[#0a3d62]">Create account</h2>
            <p className="text-sm text-gray-500">First time here? Register to choose your sessions.</p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Full name">
              <input className={inputCls} placeholder="Your full name" value={reg.name} onChange={(e) => setReg({ ...reg, name: e.target.value })} />
            </Field>
            <Field label="Age">
              <input className={inputCls} type="number" min={3} placeholder="Age" value={reg.age} onChange={(e) => setReg({ ...reg, age: e.target.value })} />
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
          <button className={`${btnPrimary} w-full py-3`}>Create account</button>
        </form>

        <form onSubmit={signIn} className="space-y-4 p-6">
          <div>
            <h2 className="text-2xl font-bold text-[#0a3d62]">Log in</h2>
            <p className="text-sm text-gray-500">Already registered? Go straight to your dashboard.</p>
          </div>
          <Field label="Email or phone">
            <input className={inputCls} placeholder="name@example.com" value={login.id} onChange={(e) => setLogin({ ...login, id: e.target.value })} />
          </Field>
          <Field label="Password">
            <input className={inputCls} type="password" placeholder="Your password" value={login.password} onChange={(e) => setLogin({ ...login, password: e.target.value })} />
          </Field>
          <button type="button" className="text-sm font-semibold text-[#0b5fa5] underline">Forgot password?</button>
          {error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
          <button className={`${btnPrimary} w-full py-3`}>Log in</button>
        </form>
      </div>
    </main>
  );
}