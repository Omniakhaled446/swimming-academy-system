"use client";

import { useState, type FormEvent } from "react";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import { useToast } from "@/components/shared/Toast";
import {
  addCoach,
  updateCoach,
  type ActionResult,
} from "@/features/academy/actions";
import { useToday } from "@/features/academy/store";
import { useTranslation } from "@/lib/i18n";
import {
  hasErrors,
  isEmail,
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
  const { t } = useTranslation();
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
  const [errors, setErrors] = useState<Record<string, FieldError>>({});
  const [submitting, setSubmitting] = useState(false);

  const set = (key: keyof typeof values) => (value: string) =>
    setValues((current) => ({ ...current, [key]: value }));

  const err = (key: string) => (errors[key] ? t(errors[key]!) : undefined);

  const submit = async (event: FormEvent) => {
    event.preventDefault();

    const next: Record<string, FieldError> = {
      fullName: validateName(values.fullName),
      phone: validatePhone(values.phone, true),
      dateOfBirth: validateBirthDate(values.dateOfBirth, today),
      ...(isEdit
        ? {}
        : {
            email: !values.email.trim()
              ? "v.required"
              : isEmail(values.email)
                ? undefined
                : "v.email",
            password: !values.password
              ? "v.required"
              : values.password.length < 6
                ? "v.passwordMin6"
                : undefined,
          }),
    };
    setErrors(next);
    if (hasErrors(next)) return;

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
      const response = await fetch("/api/admin/create-coach", {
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
      const body = (await response.json()) as { error?: string };
      if (!response.ok) {
        toast.error(body.error ?? t("account.createFailed"));
        return;
      }

      const result: ActionResult = addCoach({
        fullName: values.fullName.trim(),
        phone: values.phone.trim(),
        dateOfBirth: values.dateOfBirth,
      });
      if (!result.ok) {
        toast.error(t(result.error));
        return;
      }

      toast.success(t("coaches.added"));
      onDone();
    } catch {
      toast.error(t("account.createFailed"));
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
            error={err("fullName")}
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
            error={err("phone")}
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
            error={err("dateOfBirth")}
          />
        </div>

        {!isEdit && (
          <>
            <div className="min-w-0">
              <Input
                name="email"
                type="email"
                autoComplete="email"
                label={t("common.email")}
                required
                value={values.email}
                onChange={(e) => set("email")(e.target.value)}
                error={err("email")}
              />
            </div>

            <div className="min-w-0 sm:col-span-2">
              <Input
                name="password"
                type="password"
                autoComplete="new-password"
                label={t("account.initialPassword")}
                helperText={t("account.passwordHelp")}
                minLength={6}
                required
                value={values.password}
                onChange={(e) => set("password")(e.target.value)}
                error={err("password")}
              />
            </div>
          </>
        )}
      </div>

      <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
        <Button variant="outline" onClick={onDone} disabled={submitting}>
          {t("common.cancel")}
        </Button>
        <Button type="submit" loading={submitting}>
          {t(isEdit ? "common.saveChanges" : "coaches.add")}
        </Button>
      </div>
    </form>
  );
}
