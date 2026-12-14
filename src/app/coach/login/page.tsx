"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { btnPrimary, inputCls } from "@/components/swimmer/ui";
import { Logo, Waves } from "@/components/layout/Icons";
import { loginCoach } from "@/lib/coach/session";

export default function CoachLoginPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  function handleLogin(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const cleanName = name.trim().replace(/\s+/g, " ");

    if (!/^[A-Za-z]+( [A-Za-z]+)+$/.test(cleanName)) {
      setError("Please enter your first and last name in English.");
      return;
    }

    if (!password) {
      setError("Please enter your password.");
      return;
    }

    // Any password is accepted for now (no database yet).
    loginCoach(cleanName);

    setName("");
    setPassword("");
    setError("");
    router.push("/coach");
  }

  return (
    <main className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-gradient-to-b from-white to-surface p-4 pb-24">
      <div className="mb-5 flex flex-col items-center text-center">
        <Logo className="h-10 w-16" />
        <h1 className="mt-1 text-2xl font-bold leading-tight text-primary">Swimming<br />Academy</h1>
        <p className="text-sm font-semibold text-secondary">Coach Portal</p>
      </div>

      <div className="relative z-10 w-full max-w-sm rounded-3xl bg-white p-6 shadow-xl ring-1 ring-sky-100">
        <div className="mb-5 text-center">
          <h2 className="text-xl font-bold text-primary">Welcome Back</h2>
          <p className="text-sm text-gray-500">Sign in to your coach account</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-4" noValidate>
          <label className="block text-sm font-semibold text-primary">
            Coach name
            <input
              name="coachName"
              autoComplete="username"
              className={`${inputCls} mt-1 font-normal`}
              placeholder="Ahmed Mohamed"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </label>

          <label className="block text-sm font-semibold text-primary">
            Password
            <input
              name="password"
              type="password"
              autoComplete="current-password"
              className={`${inputCls} mt-1 font-normal`}
              placeholder="Password from administration"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </label>

          {error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}

          <button type="submit" className={`${btnPrimary} w-full py-3`}>Sign In</button>
        </form>
      </div>

      <Waves className="absolute inset-x-0 bottom-0 h-44" />
    </main>
  );
}
