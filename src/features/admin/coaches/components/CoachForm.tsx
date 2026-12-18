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
  const { t } = useTranslation();
  const toast = useToast();
  const today = useToday();

  const [values, setValues] = useState({
    fullName: coach?.fullName ?? "",
    phone: coach?.phone ?? "",
    dateOfBirth: coach?.dateOfBirth ?? "",
  });
  const [errors, setErrors] = useState<Record<string, FieldError>>({});

  const set = (key: keyof typeof values) => (value: string) =>
    setValues((current) => ({ ...current, [key]: value }));
  const err = (key: string) => (errors[key] ? t(errors[key]!) : undefined);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const next = {
      fullName: validateName(values.fullName),
      phone: validatePhone(values.phone, true),
      dateOfBirth: validateBirthDate(values.dateOfBirth, today),
    };
    setErrors(next);
    if (hasErrors(next)) return;

    const result = coach ? updateCoach(coach.id, values) : addCoach(values);
    if (!result.ok) {
      toast.error(t(result.error));
      return;
    }
    toast.success(t(coach ? "coaches.updated" : "coaches.added"));
    onDone();
  };

  return (
    <form onSubmit={submit} noValidate className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          name="fullName"
          label={t("coaches.fullName")}
          required
          value={values.fullName}
          onChange={(e) => set("fullName")(e.target.value)}
          error={err("fullName")}
        />
        <Input
          name="phone"
          type="tel"
          label={t("common.phone")}
          required
          value={values.phone}
          onChange={(e) => set("phone")(e.target.value)}
          error={err("phone")}
        />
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

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <Button variant="outline" onClick={onDone}>
          {t("common.cancel")}
        </Button>
        <Button type="submit">{t(coach ? "common.saveChanges" : "coaches.add")}</Button>
      </div>
    </form>
  );
}
