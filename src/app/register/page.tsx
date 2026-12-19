"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { Logo } from "@/components/layout/Icons";
import LanguageToggle from "@/components/layout/LanguageToggle";
import { registerSwimmer } from "@/features/auth/session";
import { useTranslation } from "@/lib/i18n";

const copy = {
  ar: {
    title: "طلب انضمام كسباح",
    subtitle: "سجّل بياناتك وسيتم تفعيل حسابك بعد موافقة الإدارة",
    validation: "يرجى إدخال الاسم والإيميل وكلمة مرور لا تقل عن 6 أحرف.",
    success:
      "تم إرسال طلبك بنجاح! حسابك الآن قيد المراجعة من قِبل الإدارة، وبمجرد الموافقة يمكنك تسجيل الدخول.",
    backToLogin: "العودة لتسجيل الدخول",
    fullName: "الاسم بالكامل",
    fullNamePlaceholder: "مثال: أحمد محمد",
    email: "البريد الإلكتروني",
    password: "كلمة المرور",
    passwordPlaceholder: "6 أحرف على الأقل",
    submitting: "جاري إرسال الطلب...",
    submit: "إرسال طلب الانضمام",
    haveAccount: "لديك حساب بالفعل؟",
    signIn: "تسجيل الدخول",
  },
  en: {
    title: "Swimmer Registration",
    subtitle: "Enter your details; your account will be activated after admin approval",
    validation: "Please enter your name, email, and a password of at least 6 characters.",
    success:
      "Your request has been submitted! Your account is pending admin review and you can sign in once approved.",
    backToLogin: "Back to Sign In",
    fullName: "Full Name",
    fullNamePlaceholder: "e.g., Ahmed Mohamed",
    email: "Email Address",
    password: "Password",
    passwordPlaceholder: "At least 6 characters",
    submitting: "Submitting request...",
    submit: "Submit Request",
    haveAccount: "Already have an account?",
    signIn: "Sign In",
  },
} as const;

export default function RegisterPage() {
  const { language } = useTranslation();
  const text = language === "en" ? copy.en : copy.ar;

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");

    if (!fullName.trim() || !email.trim() || password.length < 6) {
      setError(text.validation);
      return;
    }

    setIsLoading(true);
    try {
      const result = await registerSwimmer(fullName, email, password);
      if (!result.ok) {
        setError(result.message);
        return;
      }
      setSuccess(true);
    } finally {
      setIsLoading(false);
    }
  };

  const inputClass =
    "w-full rounded-2xl border border-sky-100 bg-sky-50/60 px-4 py-3 text-sm text-gray-700 outline-none transition placeholder:text-gray-400 focus:border-secondary focus:ring-2 focus:ring-secondary/10 dark:border-slate-700 dark:bg-[#070d19] dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-sky-500 dark:focus:ring-sky-500/20";

  return (
    <main className="flex min-h-screen items-center justify-center bg-sky-50/50 p-4 dark:bg-[#070d19]">
      <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-xl ring-1 ring-sky-100 shadow-primary/5 sm:p-8 dark:bg-[#0f172a] dark:shadow-none dark:ring-slate-800">
        <div className="mb-4 flex justify-end">
          <LanguageToggle />
        </div>

        <div className="mb-8 text-center">
          <Logo className="mx-auto mb-3 h-10 w-16" />
          <h1 className="text-2xl font-bold text-primary dark:text-slate-100">{text.title}</h1>
          <p className="mt-2 text-sm text-gray-500 dark:text-slate-400">{text.subtitle}</p>
        </div>

        {success ? (
          <div className="space-y-4 text-center">
            <div className="rounded-2xl border border-emerald-100 bg-emerald-50 p-4 text-sm text-emerald-700 dark:border-emerald-900/60 dark:bg-emerald-950/60 dark:text-emerald-300">
              {text.success}
            </div>
            <Link
              href="/login"
              className="inline-block w-full rounded-full bg-secondary px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-primary dark:bg-sky-600 dark:hover:bg-sky-500"
            >
              {text.backToLogin}
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate className="space-y-5">
            <div>
              <label htmlFor="fullName" className="mb-2 block text-sm font-semibold text-gray-700 dark:text-slate-200">
                {text.fullName}
              </label>
              <input
                id="fullName"
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder={text.fullNamePlaceholder}
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="email" className="mb-2 block text-sm font-semibold text-gray-700 dark:text-slate-200">
                {text.email}
              </label>
              <input
                id="email"
                type="email"
                dir="ltr"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                className={`${inputClass} text-start`}
              />
            </div>

            <div>
              <label htmlFor="password" className="mb-2 block text-sm font-semibold text-gray-700 dark:text-slate-200">
                {text.password}
              </label>
              <input
                id="password"
                type="password"
                dir="ltr"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={text.passwordPlaceholder}
                className={`${inputClass} text-start`}
              />
            </div>

            {error && (
              <div
                role="alert"
                className="rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-danger dark:border-red-900/60 dark:bg-red-950/60 dark:text-red-300"
              >
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="w-full rounded-full bg-secondary px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-primary disabled:cursor-not-allowed disabled:opacity-60 dark:bg-sky-600 dark:hover:bg-sky-500"
            >
              {isLoading ? text.submitting : text.submit}
            </button>

            <div className="text-center text-sm text-gray-500 dark:text-slate-400">
              {text.haveAccount}{" "}
              <Link href="/login" className="font-semibold text-secondary hover:text-primary dark:text-sky-400 dark:hover:text-sky-300">
                {text.signIn}
              </Link>
            </div>
          </form>
        )}
      </div>
    </main>
  );
}
