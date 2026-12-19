"use client";

import { useState, type FormEvent, type ReactNode } from "react";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";
import ConfirmDialog from "@/components/shared/ConfirmDialog";
import { useToast } from "@/components/shared/Toast";
import {
  resetDemoData,
  updateNotificationSettings,
  updateSettings,
} from "@/features/academy/actions";
import { SUBSCRIPTION_DURATION_DAYS, SUBSCRIPTION_TOTAL_SESSIONS } from "@/features/academy/rules";
import { useAcademy } from "@/features/academy/store";
import { formatNumber } from "@/lib/format";
import { useTranslation, type Language } from "@/lib/i18n";
import { hasErrors, isEmail, validatePhone, validateRequired, type FieldError } from "@/lib/validation";
import { getSupabase } from "@/lib/supabase/client";

function Section({ title, description, children }: { title: string; description: string; children: ReactNode }) {
  return (
    <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#0f172a] dark:shadow-black/30 sm:p-6">
      <div className="mb-6">
        <h2 className="text-lg font-bold text-primary dark:text-slate-100">{title}</h2>
        <p className="mt-1 text-sm text-gray-500 dark:text-slate-400">{description}</p>
      </div>
      {children}
    </section>
  );
}

export default function SettingOverview() {
  const { t, language, setLanguage } = useTranslation();
  const toast = useToast();
  const { settings, notificationSettings } = useAcademy();

  const initial = () => ({
    academyName: settings.academyName,
    email: settings.email ?? "",
    phone: settings.phone ?? "",
    address: settings.address ?? "",
    hourlyRate: String(settings.defaultHourlyRate),
    ...notificationSettings,
    expiryReminderDays: String(notificationSettings.expiryReminderDays),
  });

  const [values, setValues] = useState(initial);
  const [errors, setErrors] = useState<Record<string, FieldError>>({});
  const [confirmReset, setConfirmReset] = useState(false);
  const [saving, setSaving] = useState(false);

  const set = <K extends keyof ReturnType<typeof initial>>(key: K, value: ReturnType<typeof initial>[K]) =>
    setValues((current) => ({ ...current, [key]: value }));
  const err = (key: string) => (errors[key] ? t(errors[key]!) : undefined);

  const rate = Number(values.hourlyRate);
  const example = Number.isFinite(rate) ? 10 * rate : 0;

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    const days = Number(values.expiryReminderDays);

    const next: Record<string, FieldError> = {
      academyName: validateRequired(values.academyName),
      email: values.email.trim() && !isEmail(values.email) ? "v.email" : undefined,
      phone: validatePhone(values.phone),
      hourlyRate:
        values.hourlyRate.trim() === "" || !Number.isFinite(rate) || rate < 0 || rate > 100_000
          ? "v.amount"
          : undefined,
      expiryReminderDays: Number.isInteger(days) && days >= 1 && days <= 30 ? undefined : "v.reminderDays",
    };
    setErrors(next);
    if (hasErrors(next)) return;

    setSaving(true);
    try {
      const supabase = getSupabase();
      const { data: row, error: readError } = await supabase
        .from("academy_settings")
        .select("id")
        .limit(1)
        .maybeSingle();
      if (readError) throw readError;

      const defaultSessionRate = Math.round(rate * 100) / 100;
      const saveResult = row
        ? await supabase
            .from("academy_settings")
            .update({ default_session_rate: defaultSessionRate })
            .eq("id", row.id)
            .select("id")
            .single()
        : await supabase
            .from("academy_settings")
            .insert({
              academy_name: values.academyName.trim(),
              default_session_rate: defaultSessionRate,
            })
            .select("id")
            .single();
      if (saveResult.error) throw saveResult.error;

      updateSettings({
        academyName: values.academyName,
        email: values.email,
        phone: values.phone,
        address: values.address,
        defaultHourlyRate: defaultSessionRate,
      });
      updateNotificationSettings({
        expiryReminders: values.expiryReminders,
        newComplaintsAlerts: values.newComplaintsAlerts,
        scheduleRequestsAlerts: values.scheduleRequestsAlerts,
        expiryReminderDays: days,
      });
      toast.success(t("settings.saved"));
    } catch (error) {
      console.error("Could not save academy settings", error);
      toast.error(t("settings.saveFailed"));
    } finally {
      setSaving(false);
    }
  };

  const handleReset = () => {
    setValues(initial());
    setErrors({});
  };

  return (
    <form className="space-y-6" onSubmit={submit} noValidate>
      <Section title={t("settings.language")} description={t("settings.languageDescription")}>
        <div className="max-w-md">
          <Select
            label={t("settings.languageLabel")}
            placeholder={null}
            value={language}
            onChange={(e) => setLanguage(e.target.value as Language)}
            options={[
              { value: "ar", label: "العربية" },
              { value: "en", label: "English" },
            ]}
            helperText={t("settings.languageHelp")}
          />
        </div>
      </Section>

      <Section title={t("settings.academy")} description={t("settings.academyDescription")}>
        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            name="academyName"
            label={t("settings.academyName")}
            required
            value={values.academyName}
            onChange={(e) => set("academyName", e.target.value)}
            error={err("academyName")}
          />
          <Input
            name="email"
            type="email"
            label={t("common.email")}
            value={values.email}
            onChange={(e) => set("email", e.target.value)}
            error={err("email")}
          />
          <Input
            name="phone"
            type="tel"
            label={t("common.phone")}
            value={values.phone}
            onChange={(e) => set("phone", e.target.value)}
            error={err("phone")}
          />
          <Input
            name="address"
            label={t("settings.address")}
            value={values.address}
            onChange={(e) => set("address", e.target.value)}
          />
        </div>
      </Section>

      <Section title={t("settings.payment")} description={t("settings.paymentDescription")}>
        <div className="max-w-md space-y-3">
          <Input
            name="hourlyRate"
            type="number"
            min="0"
            step="0.01"
            label={t("settings.hourlyRate", { currency: settings.currency })}
            value={values.hourlyRate}
            onChange={(e) => set("hourlyRate", e.target.value)}
            error={err("hourlyRate")}
            helperText={t("settings.hourlyRateHelp")}
          />
          <div className="rounded-xl bg-surface p-4 dark:bg-[#070d19] dark:ring-1 dark:ring-slate-800">
            <p className="text-sm font-semibold text-primary dark:text-slate-100">{t("settings.example")}</p>
            <p className="mt-1 text-sm text-gray-600 dark:text-slate-300">
              {t("settings.exampleText", { rate: Number.isFinite(rate) ? rate : 0, currency: settings.currency })}
            </p>
            <p className="mt-2 text-lg font-bold text-secondary dark:text-accent">
              {formatNumber(example, language)} {settings.currency}
            </p>
          </div>
        </div>
      </Section>

      <Section title={t("settings.rules")} description={t("settings.rulesDescription")}>
        <ul className="space-y-2 text-sm text-gray-700 dark:text-slate-300">
          <li>• {t("settings.ruleDuration", { weeks: SUBSCRIPTION_DURATION_DAYS / 7, days: SUBSCRIPTION_DURATION_DAYS })}</li>
          <li>• {t("settings.ruleSessions", { count: SUBSCRIPTION_TOTAL_SESSIONS })}</li>
          <li>• {t("settings.ruleMakeup")}</li>
        </ul>
      </Section>

      <Section title={t("settings.notifications")} description={t("settings.notificationsDescription")}>
        <div className="space-y-5">
          <Toggle
            title={t("settings.expiryReminders")}
            description={t("settings.expiryRemindersDescription")}
            checked={values.expiryReminders}
            onChange={(v) => set("expiryReminders", v)}
          />
          {values.expiryReminders && (
            <div className="max-w-xs">
              <Input
                name="expiryReminderDays"
                type="number"
                min="1"
                max="30"
                label={t("settings.reminderDays")}
                value={values.expiryReminderDays}
                onChange={(e) => set("expiryReminderDays", e.target.value)}
                error={err("expiryReminderDays")}
              />
            </div>
          )}
          <Toggle
            title={t("settings.newComplaints")}
            description={t("settings.newComplaintsDescription")}
            checked={values.newComplaintsAlerts}
            onChange={(v) => set("newComplaintsAlerts", v)}
          />
          <Toggle
            title={t("settings.scheduleRequests")}
            description={t("settings.scheduleRequestsDescription")}
            checked={values.scheduleRequestsAlerts}
            onChange={(v) => set("scheduleRequestsAlerts", v)}
          />
        </div>
      </Section>

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Button variant="outline" onClick={handleReset}>
          {t("settings.reset")}
        </Button>
        <Button type="submit" loading={saving}>
          {t("common.saveChanges")}
        </Button>
      </div>

      <Section title={t("settings.demo")} description={t("settings.demoDescription")}>
        <Button variant="danger" onClick={() => setConfirmReset(true)}>
          {t("settings.resetData")}
        </Button>
      </Section>

      <ConfirmDialog
        open={confirmReset}
        title={t("settings.resetData")}
        message={t("settings.resetDataMessage")}
        tone="danger"
        confirmLabel={t("settings.resetData")}
        onConfirm={() => {
          resetDemoData();
          setConfirmReset(false);
          setValues(initial());
          toast.success(t("settings.resetDone"));
        }}
        onCancel={() => setConfirmReset(false)}
      />
    </form>
  );
}

function Toggle({
  title,
  description,
  checked,
  onChange,
}: {
  title: string;
  description: string;
  checked: boolean;
  onChange: (value: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-4 border-b border-gray-100 pb-5 last:border-0 last:pb-0 dark:border-slate-800">
      <div>
        <h3 className="text-sm font-semibold text-gray-800 dark:text-slate-100">{title}</h3>
        <p className="mt-1 text-xs leading-5 text-gray-500 dark:text-slate-400">{description}</p>
      </div>

      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={title}
        onClick={() => onChange(!checked)}
        className={`relative h-6 w-11 shrink-0 rounded-full transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
          checked ? "bg-accent" : "bg-gray-300 dark:bg-slate-700"
        }`}
      >
        <span
          className={`absolute top-1 h-4 w-4 rounded-full bg-white shadow-sm transition-all ${
            checked ? "start-6" : "start-1"
          }`}
        />
      </button>
    </div>
  );
}
