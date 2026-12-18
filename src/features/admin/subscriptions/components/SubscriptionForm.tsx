"use client";

import { useState, type FormEvent } from "react";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";
import { useToast } from "@/components/shared/Toast";
import { createSubscription } from "@/features/academy/actions";
import {
  SUBSCRIPTION_DURATION_DAYS,
  SUBSCRIPTION_TOTAL_SESSIONS,
  computeEndDate,
} from "@/features/academy/rules";
import { useAcademy } from "@/features/academy/store";
import { isValidISODate } from "@/lib/dates";
import { formatDate } from "@/lib/format";
import { useTranslation } from "@/lib/i18n";
import { hasErrors, type FieldError } from "@/lib/validation";

interface Props {
  /** Pre-selected (and locked) swimmer when renewing. */
  swimmerId?: string;
  defaultStart: string;
  onDone: () => void;
}

export default function SubscriptionForm({ swimmerId, defaultStart, onDone }: Props) {
  const { t, language } = useTranslation();
  const toast = useToast();
  const { swimmers, settings } = useAcademy();

  const [values, setValues] = useState({
    swimmerId: swimmerId ?? "",
    startDate: defaultStart,
    price: "",
  });
  const [errors, setErrors] = useState<Record<string, FieldError>>({});

  const set = (key: keyof typeof values) => (value: string) =>
    setValues((current) => ({ ...current, [key]: value }));
  const err = (key: string) => (errors[key] ? t(errors[key]!) : undefined);

  const endDate = isValidISODate(values.startDate) ? computeEndDate(values.startDate) : null;

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const price = values.price.trim() === "" ? undefined : Number(values.price);
    const next: Record<string, FieldError> = {
      swimmerId: values.swimmerId ? undefined : "v.required",
      startDate: !values.startDate
        ? "v.required"
        : isValidISODate(values.startDate)
          ? undefined
          : "v.date",
      price:
        price !== undefined && (!Number.isFinite(price) || price < 0 || price > 1_000_000)
          ? "v.amount"
          : undefined,
    };
    setErrors(next);
    if (hasErrors(next)) return;

    const result = createSubscription({
      swimmerId: values.swimmerId,
      startDate: values.startDate,
      price,
    });
    if (!result.ok) {
      toast.error(t(result.error));
      return;
    }
    toast.success(t("subs.created"));
    onDone();
  };

  const swimmerOptions = swimmers
    .filter((s) => s.isActive || s.id === swimmerId)
    .map((s) => ({ value: s.id, label: s.fullName }));

  return (
    <form onSubmit={submit} noValidate className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <Select
          name="swimmerId"
          label={t("subs.swimmer")}
          required
          disabled={Boolean(swimmerId)}
          options={swimmerOptions}
          value={values.swimmerId}
          onChange={(e) => set("swimmerId")(e.target.value)}
          error={err("swimmerId")}
        />
        <Input
          name="startDate"
          type="date"
          label={t("subs.startDate")}
          required
          value={values.startDate}
          onChange={(e) => set("startDate")(e.target.value)}
          error={err("startDate")}
        />
        <Input
          name="price"
          type="number"
          min="0"
          step="0.01"
          label={`${t("subs.price")} (${settings.currency})`}
          value={values.price}
          onChange={(e) => set("price")(e.target.value)}
          error={err("price")}
        />
      </div>

      <div className="rounded-xl bg-surface p-4 text-sm text-primary dark:bg-[#070d19] dark:text-slate-100 dark:ring-1 dark:ring-slate-800">
        <p className="font-semibold">
          {t("subs.rule", {
            weeks: SUBSCRIPTION_DURATION_DAYS / 7,
            sessions: SUBSCRIPTION_TOTAL_SESSIONS,
          })}
        </p>
        <p className="mt-1 text-gray-600 dark:text-slate-400">
          {t("subs.endsOn")}: {endDate ? formatDate(endDate, language) : "—"}
        </p>
      </div>

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <Button variant="outline" onClick={onDone}>
          {t("common.cancel")}
        </Button>
        <Button type="submit">{t("subs.create")}</Button>
      </div>
    </form>
  );
}
