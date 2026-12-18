"use client";

import { useState, type FormEvent } from "react";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import { useToast } from "@/components/shared/Toast";
import { addCoach, updateCoach } from "@/features/academy/actions";
import { useToday } from "@/features/academy/store";
import { useTranslation } from "@/lib/i18n";
import {
  hasErrors,
  validateBirthDate,
  validateName,
  validatePhone,
  type FieldError,
} from "@/lib/validation";
import type { Coach } from "@/types";

interface Props {
  coach?: Coach;
  onDone: () => void;
}

export default function CoachForm({ coach, onDone }: Props) {
  const { t, language } = useTranslation();
  const toast = useToast();
  const today = useToday();
  const isEdit = Boolean(coach);

  const [values, setValues] = useState({
    fullName: coach?.fullName ?? "",
    phone: coach?.phone ?? "",
    dateOfBirth: coach?.dateOfBirth ?? "",
    email: "",
    password: "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  const set = (key: keyof typeof values) => (value: string) =>
    setValues((current) => ({ ...current, [key]: value }));

  const submit = async (event: FormEvent) => {
    event.preventDefault();

    const nextFieldErrors: Record<string, FieldError> = {
      fullName: validateName(values.fullName),
      phone: validatePhone(values.phone, true),
      dateOfBirth: validateBirthDate(values.dateOfBirth, today),
    };

    const nextErrors: Record<string, string> = {};
    for (const [k, v] of Object.entries(nextFieldErrors)) {
      if (v) nextErrors[k] = t(v);
    }

    if (!isEdit) {
      const email = values.email.trim();
      if (!email || !email.includes("@")) {
        nextErrors.email =
          language === "en" ? "Valid email is required" : "أدخل بريد إلكتروني صحيح";
      }
      if (values.password.length < 6) {
        nextErrors.password =
          language === "en"
            ? "Password must be at least 6 characters"
            : "كلمة المرور 6 أحرف على الأقل";
      }
    }

    setErrors(nextErrors);
    if (hasErrors(nextFieldErrors) || Object.keys(nextErrors).length > 0) return;

    if (isEdit && coach) {
      const result = updateCoach(coach.id, {
        fullName: values.fullName,
        phone: values.phone,
        dateOfBirth: values.dateOfBirth,
      });
      if (!result.ok) {
        toast.error(t(result.error));
        return;
      }
      toast.success(t("coaches.updated"));
      onDone();
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/admin/create-coach", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: values.fullName.trim(),
          phone: values.phone.trim(),
          dateOfBirth: values.dateOfBirth,
          email: values.email.trim(),
          password: values.password,
        }),
      });

      const payload = await res.json().catch(() => ({}));
      if (!res.ok) {
        toast.error(
          payload?.error ||
            (language === "en"
              ? "Failed to create coach"
              : "تعذر إنشاء حساب الكوتش")
        );
        return;
      }

      addCoach({
        fullName: values.fullName.trim(),
        phone: values.phone.trim(),
        dateOfBirth: values.dateOfBirth,
      });

      toast.success(t("coaches.added"));
      onDone();
    } catch {
      toast.error(language === "en" ? "Network error" : "حدث خطأ في الاتصال");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="min-w-0">
          <Input
            name="fullName"
            label={t("coaches.fullName")}
            required
            value={values.fullName}
            onChange={(e) => set("fullName")(e.target.value)}
            error={errors.fullName}
          />
        </div>

        <div className="min-w-0">
          <Input
            name="phone"
            type="tel"
            label={t("common.phone")}
            required
            value={values.phone}
            onChange={(e) => set("phone")(e.target.value)}
            error={errors.phone}
          />
        </div>

        <div className="min-w-0">
          <Input
            name="dateOfBirth"
            type="date"
            label={t("swimmers.dateOfBirth")}
            max={today}
            value={values.dateOfBirth}
            onChange={(e) => set("dateOfBirth")(e.target.value)}
            error={errors.dateOfBirth}
          />
        </div>

        {!isEdit && (
          <>
            <div className="min-w-0">
              <Input
                name="email"
                type="email"
                label={language === "en" ? "Email" : "البريد الإلكتروني"}
                required
                value={values.email}
                onChange={(e) => set("email")(e.target.value)}
                error={errors.email}
              />
            </div>

            <div className="min-w-0 sm:col-span-2">
              <Input
                name="password"
                type="password"
                label={language === "en" ? "Initial Password" : "كلمة مرور مبدئية"}
                required
                value={values.password}
                onChange={(e) => set("password")(e.target.value)}
                error={errors.password}
              />
            </div>
          </>
        )}
      </div>

      <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
        <Button variant="outline" onClick={onDone} disabled={submitting}>
          {t("common.cancel")}
        </Button>
        <Button type="submit" disabled={submitting}>
          {submitting
            ? language === "en"
              ? "Saving..."
              : "جاري الحفظ..."
            : t(isEdit ? "common.saveChanges" : "coaches.add")}
        </Button>
      </div>
    </form>
  );
}
