"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { btnPrimary, inputCls } from "@/components/swimmer/ui";
import { Logo, Waves } from "@/components/layout/Icons";
import { loginCoach } from "@/lib/coach/session";
import { useCoachT } from "@/lib/coach/i18n";

export default function CoachLoginPage() {
  const router = useRouter();
  const { t } = useCoachT();
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  function handleLogin(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const cleanName = name.trim().replace(/\s+/g, " ");

    if (!/^[A-Za-z]+( [A-Za-z]+)+$/.test(cleanName)) {
      setError(t("login.errName"));
      return;
    }

    if (!password) {
      setError(t("login.errPassword"));
      return;
    }

    // TEMPORARY: any password is accepted and a new coach is created from the name
    // alone. Replace with real sign-in once the database and auth are connected.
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
        <p className="text-sm font-semibold text-secondary">{t("login.portal")}</p>
      </div>

      <div className="relative z-10 w-full max-w-sm rounded-3xl bg-white p-6 shadow-xl ring-1 ring-sky-100">
        <div className="mb-5 text-center">
          <h2 className="text-xl font-bold text-primary">{t("login.welcome")}</h2>
          <p className="text-sm text-gray-500">{t("login.hint")}</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-4" noValidate>
          <label className="block text-sm font-semibold text-primary">
            {t("login.name")}
            <input
              name="coachName"
              autoComplete="username"
              className={`${inputCls} mt-1 font-normal`}
              placeholder={t("login.namePh")}
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </label>

          <label className="block text-sm font-semibold text-primary">
            {t("login.password")}
            <input
              name="password"
              type="password"
              autoComplete="current-password"
              className={`${inputCls} mt-1 font-normal`}
              placeholder={t("login.passwordPh")}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </label>

          {error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}

          <button type="submit" className={`${btnPrimary} w-full py-3`}>{t("login.signIn")}</button>
        </form>
      </div>

      <Waves className="absolute inset-x-0 bottom-0 h-44" />
    </main>
  );
}
