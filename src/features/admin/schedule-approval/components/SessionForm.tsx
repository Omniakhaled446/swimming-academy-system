"use client";

import { useState, type FormEvent } from "react";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";
import Textarea from "@/components/ui/Textarea";
import { useToast } from "@/components/shared/Toast";
import { createSession } from "@/features/academy/actions";
import { useAcademy, useToday } from "@/features/academy/store";
import { isValidISODate, isValidTime, minutesOf } from "@/lib/dates";
import { useTranslation } from "@/lib/i18n";
import { hasErrors, validateRequired, type FieldError } from "@/lib/validation";

export default function SessionForm({ onDone }: { onDone: () => void }) {
  const { t } = useTranslation();
  const toast = useToast();
  const today = useToday();
  const { coaches } = useAcademy();

  const [values, setValues] = useState({
    title: "",
    coachId: "",
    date: today,
    start: "16:00",
    end: "17:00",
    capacity: "6",
    notes: "",
  });
  const [errors, setErrors] = useState<Record<string, FieldError>>({});

  const set = (key: keyof typeof values) => (value: string) =>
    setValues((current) => ({ ...current, [key]: value }));
  const err = (key: string) => (errors[key] ? t(errors[key]!) : undefined);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const capacity = Number(values.capacity);
    const timesOk = isValidTime(values.start) && isValidTime(values.end);

    const next: Record<string, FieldError> = {
      title: validateRequired(values.title),
      coachId: validateRequired(values.coachId),
      date: !values.date ? "v.required" : !isValidISODate(values.date) ? "v.date" : values.date < today ? "v.datePast" : undefined,
      start: isValidTime(values.start) ? undefined : "v.required",
      end: !isValidTime(values.end)
        ? "v.required"
        : timesOk && minutesOf(values.end) <= minutesOf(values.start)
          ? "v.endAfterStart"
          : undefined,
      capacity: Number.isInteger(capacity) && capacity >= 1 && capacity <= 30 ? undefined : "v.capacity",
    };
    setErrors(next);
    if (hasErrors(next)) return;

    const result = createSession({
      title: values.title,
      coachId: values.coachId,
      date: values.date,
      start: values.start,
      end: values.end,
      capacity,
      notes: values.notes,
    });
    if (!result.ok) {
      toast.error(t(result.error));
      return;
    }
    toast.success(t("schedule.sessionCreated"));
    onDone();
  };

  return (
    <form onSubmit={submit} noValidate className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          name="title"
          label={t("schedule.sessionTitle")}
          required
          value={values.title}
          onChange={(e) => set("title")(e.target.value)}
          error={err("title")}
        />
        <Select
          name="coachId"
          label={t("schedule.coach")}
          required
          options={coaches.filter((c) => c.isActive).map((c) => ({ value: c.id, label: c.fullName }))}
          value={values.coachId}
          onChange={(e) => set("coachId")(e.target.value)}
          error={err("coachId")}
        />
        <Input
          name="date"
          type="date"
          label={t("common.date")}
          required
          min={today}
          value={values.date}
          onChange={(e) => set("date")(e.target.value)}
          error={err("date")}
        />
        <Input
          name="capacity"
          type="number"
          min="1"
          max="30"
          label={t("schedule.capacity")}
          required
          value={values.capacity}
          onChange={(e) => set("capacity")(e.target.value)}
          error={err("capacity")}
        />
        <Input
          name="start"
          type="time"
          label={t("schedule.startTime")}
          required
          value={values.start}
          onChange={(e) => set("start")(e.target.value)}
          error={err("start")}
        />
        <Input
          name="end"
          type="time"
          label={t("schedule.endTime")}
          required
          value={values.end}
          onChange={(e) => set("end")(e.target.value)}
          error={err("end")}
        />
      </div>

      <Textarea
        name="notes"
        label={t("common.notes")}
        value={values.notes}
        onChange={(e) => set("notes")(e.target.value)}
      />

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <Button variant="outline" onClick={onDone}>
          {t("common.cancel")}
        </Button>
        <Button type="submit">{t("schedule.createSession")}</Button>
      </div>
    </form>
  );
}
