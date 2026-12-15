"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import LanguageToggle from "@/components/layout/LanguageToggle";
import { useTranslation } from "@/lib/i18n";
import { login, roleHome, setRoleCookie, useAuth } from "../session";

export default function LoginForm() {
  const router = useRouter();
  const { t } = useTranslation();
  const auth = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  // Already signed in: go straight to the role's home page.
  const sessionRole = auth.status === "authenticated" ? auth.session.role : null;
  useEffect(() => {
    if (sessionRole) {
      setRoleCookie(sessionRole);
      router.replace(roleHome[sessionRole]);
    }
  }, [sessionRole, router]);

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");

    if (!email.trim() || !password) {
      setError(t("login.required"));
      return;
    }

    setIsLoading(true);
    const result = login(email, password);

    if (!result.ok) {
      setError(t("login.invalid"));
      setIsLoading(false);
      return;
    }

    router.replace(roleHome[result.role]);
  };

  const inputClass =
    "w-full rounded-xl border border-gray-200 px-4 py-3 text-sm text-gray-700 outline-none transition placeholder:text-gray-400 focus:border-secondary focus:ring-2 focus:ring-secondary/10";

  return (
    <div className="w-full max-w-md rounded-3xl border border-gray-100 bg-white p-6 shadow-xl shadow-primary/5 sm:p-8">
      <div className="mb-4 flex justify-end">
        <LanguageToggle />
      </div>

      <div className="mb-8 text-center">
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-surface">
          <span aria-hidden="true" className="text-3xl">🏊</span>
        </div>

        <h1 className="text-2xl font-bold text-primary">{t("login.title")}</h1>
        <p className="mt-2 text-sm text-gray-500">{t("login.subtitle")}</p>
      </div>

      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        <div>
          <label htmlFor="email" className="mb-2 block text-sm font-semibold text-gray-700">
            {t("login.email")}
          </label>
          <input
            id="email"
            type="email"
            dir="ltr"
            autoComplete="username"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder={t("login.emailPlaceholder")}
            className={`${inputClass} text-start`}
          />
        </div>

        <div>
          <label htmlFor="password" className="mb-2 block text-sm font-semibold text-gray-700">
            {t("login.password")}
          </label>

          <div className="relative">
            <input
              id="password"
              type={showPassword ? "text" : "password"}
              dir="ltr"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={t("login.passwordPlaceholder")}
              className={`${inputClass} pe-20 text-start`}
            />

            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              className="absolute inset-y-0 end-4 text-xs font-semibold text-secondary hover:text-primary"
            >
              {showPassword ? t("login.hide") : t("login.show")}
            </button>
          </div>
        </div>

        {error && (
          <div
            role="alert"
            className="rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-danger"
          >
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={isLoading}
          className="w-full rounded-xl bg-primary px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-secondary disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isLoading ? t("login.signingIn") : t("login.submit")}
        </button>
      </form>

      <p className="mt-6 text-center text-xs leading-5 text-gray-400">
        {t("app.fullName")}
      </p>
    </div>
  );
}
