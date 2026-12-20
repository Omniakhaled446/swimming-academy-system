"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Logo } from "@/components/layout/Icons";
import LanguageToggle from "@/components/layout/LanguageToggle";
import { useTranslation } from "@/lib/i18n";
import { login, roleHome, useAuth } from "../session";

const authCopy = {
  ar: {
    pending: "حسابك قيد المراجعة، في انتظار موافقة الإدارة.",
    setup: "تعذّر تجهيز حساب السباح. تأكد من إعداد قاعدة البيانات وحاول مرة أخرى.",
    noAccount: "ليس لديك حساب؟",
    register: "سجّل كسباح جديد",
  },
  en: {
    pending: "Your account is under review and awaiting admin approval.",
    setup: "Your swimmer account could not be set up. Please try again later.",
    noAccount: "Don't have an account?",
    register: "Register as a swimmer",
  },
} as const;

export default function LoginForm() {
  const router = useRouter();
  const { t } = useTranslation();
  const lang =
    typeof document !== "undefined" && document.documentElement.lang.toLowerCase().startsWith("en")
      ? "en"
      : "ar";
  const text = lang === "en" ? authCopy.en : authCopy.ar;
  const auth = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const sessionRole = auth.status === "authenticated" ? auth.session.role : null;
  useEffect(() => {
    if (sessionRole) {
      router.replace(roleHome[sessionRole]);
      router.refresh();
    }
  }, [sessionRole, router]);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");

    if (!email.trim() || !password) {
      setError(t("login.required"));
      return;
    }

    setIsLoading(true);
    const result = await login(email, password);

    if (!result.ok) {
      setError(
        result.reason === "pending"
          ? text.pending
          : result.reason === "setup"
            ? text.setup
            : t("login.invalid")
      );
      setIsLoading(false);
      return;
    }

    router.replace(roleHome[result.role]);
    router.refresh();
  };

  const inputClass =
    "w-full rounded-2xl border border-sky-100 bg-sky-50/60 px-4 py-3 text-sm text-gray-700 outline-none transition placeholder:text-gray-400 focus:border-secondary focus:ring-2 focus:ring-secondary/10 dark:border-slate-700 dark:bg-[#070d19] dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-accent dark:focus:ring-accent/20";

  return (
    <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-xl ring-1 ring-sky-100 shadow-primary/5 dark:bg-[#0f172a] dark:shadow-black/40 dark:ring-slate-800 sm:p-8">
      <div className="mb-4 flex justify-end">
        <LanguageToggle />
      </div>

      <div className="mb-8 text-center">
        <Logo className="mx-auto mb-3 h-10 w-16" />

        <h1 className="text-2xl font-bold text-primary dark:text-slate-100">{t("login.title")}</h1>
        <p className="mt-2 text-sm text-gray-500 dark:text-slate-400">{t("login.subtitle")}</p>
      </div>

      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        <div>
          <label
            htmlFor="email"
            className="mb-2 block text-sm font-semibold text-gray-700 dark:text-slate-200"
          >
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
          <label
            htmlFor="password"
            className="mb-2 block text-sm font-semibold text-gray-700 dark:text-slate-200"
          >
            {t("login.password")}
          </label>

          <div className="relative" dir="ltr">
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
              className="absolute inset-y-0 end-4 flex items-center text-xs font-semibold text-secondary hover:text-primary dark:text-accent dark:hover:text-sky-300"
            >
              {showPassword ? t("login.hide") : t("login.show")}
            </button>
          </div>
        </div>

        {error && (
          <div
            role="alert"
            className="rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-danger dark:border-rose-500/30 dark:bg-rose-500/15 dark:text-rose-300"
          >
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={isLoading}
          className="w-full rounded-full bg-secondary px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-primary disabled:cursor-not-allowed disabled:opacity-60 dark:bg-accent dark:text-[#070d19] dark:hover:bg-sky-400"
        >
          {isLoading ? t("login.signingIn") : t("login.submit")}
        </button>
      </form>

      <div className="mt-5 text-center text-sm text-gray-500 dark:text-slate-400">
        {text.noAccount}{" "}
        <Link
          href="/register"
          className="font-semibold text-secondary hover:text-primary dark:text-accent dark:hover:text-sky-300"
        >
          {text.register}
        </Link>
      </div>

      <p className="mt-6 text-center text-xs leading-5 text-gray-400 dark:text-slate-500">
        {t("app.fullName")}
      </p>
    </div>
  );
}
