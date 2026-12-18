"use client";

import { useState, type FormEvent } from "react";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";
import Textarea from "@/components/ui/Textarea";
import { addSwimmer, updateSwimmer, type SwimmerInput } from "@/features/academy/actions";
import { LEVELS, levelKey } from "@/features/academy/constants";
import { useAcademy, useToday } from "@/features/academy/store";
import { useTranslation } from "@/lib/i18n";
import {
  hasErrors,
  validateBirthDate,
  validateName,
  validatePhone,
  type FieldError,
} from "@/lib/validation";
import { useToast } from "@/components/shared/Toast";
import type { Swimmer } from "@/types";

interface Props {
  swimmer?: Swimmer;
  onDone: () => void;
}

type Errors = Partial<Record<keyof SwimmerInput, FieldError>>;

export default function SwimmerForm({ swimmer, onDone }: Props) {
  const { t } = useTranslation();
  const toast = useToast();
  const today = useToday();
  const { coaches } = useAcademy();

  const [values, setValues] = useState({
    fullName: swimmer?.fullName ?? "",
    phone: swimmer?.phone ?? "",
    dateOfBirth: swimmer?.dateOfBirth ?? "",
    guardianName: swimmer?.guardianName ?? "",
    guardianPhone: swimmer?.guardianPhone ?? "",
    level: swimmer?.level ?? "",
    coachId: swimmer?.coachId ?? "",
    notes: swimmer?.notes ?? "",
  });
  const [errors, setErrors] = useState<Errors>({});

  const set = (key: keyof typeof values) => (value: string) =>
    setValues((current) => ({ ...current, [key]: value }));

  const err = (key: keyof Errors) => (errors[key] ? t(errors[key]) : undefined);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const next: Errors = {
      fullName: validateName(values.fullName),
      phone: validatePhone(values.phone),
      dateOfBirth: validateBirthDate(values.dateOfBirth, today),
      guardianPhone: validatePhone(values.guardianPhone),
    };
    setErrors(next);
    if (hasErrors(next)) return;

    const result = swimmer ? updateSwimmer(swimmer.id, values) : addSwimmer(values);
    if (!result.ok) {
      toast.error(t(result.error));
      return;
    }
    toast.success(t(swimmer ? "swimmers.updated" : "swimmers.added"));
    onDone();
  };

  // Offer active coaches, plus the current one so editing never drops it silently.
  const coachOptions = coaches
    .filter((coach) => coach.isActive || coach.id === swimmer?.coachId)
    .map((coach) => ({
      value: coach.id,
      label: coach.isActive ? coach.fullName : `${coach.fullName} (${t("status.inactive")})`,
    }));

  const levelOptions = LEVELS.map((level) => ({
    value: level,
    label: t(levelKey(level)!),
  }));

  return (
    <form onSubmit={submit} noValidate className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          name="fullName"
          label={t("swimmers.fullName")}
          required
          value={values.fullName}
          onChange={(e) => set("fullName")(e.target.value)}
          error={err("fullName")}
        />
        <Input
          name="phone"
          type="tel"
          label={t("common.phone")}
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
        <Select
          name="level"
          label={t("swimmers.level")}
          options={levelOptions}
          value={values.level}
          onChange={(e) => set("level")(e.target.value)}
        />
        <Select
          name="coachId"
          label={t("swimmers.coach")}
          options={coachOptions}
          value={values.coachId}
          onChange={(e) => set("coachId")(e.target.value)}
        />
        <div className="hidden sm:block" />
        <Input
          name="guardianName"
          label={t("swimmers.guardianName")}
          value={values.guardianName}
          onChange={(e) => set("guardianName")(e.target.value)}
        />
        <Input
          name="guardianPhone"
          type="tel"
          label={t("swimmers.guardianPhone")}
          value={values.guardianPhone}
          onChange={(e) => set("guardianPhone")(e.target.value)}
          error={err("guardianPhone")}
        />
      </div>

      <Textarea
        name="notes"
        label={t("common.notes")}
        helperText={t("swimmers.notesHelp")}
        value={values.notes}
        onChange={(e) => set("notes")(e.target.value)}
      />

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <Button variant="outline" onClick={onDone}>
          {t("common.cancel")}
        </Button>
        <Button type="submit">{t(swimmer ? "common.saveChanges" : "swimmers.add")}</Button>
      </div>
    </form>
  );
}
