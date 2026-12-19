
"use client";

import { useState, type FormEvent, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";
import { Badge } from "@/components/ui/statusBadge";
import { useToast } from "@/components/shared/Toast";
import { updateAdminProfile } from "@/features/academy/actions";
import { useAcademy } from "@/features/academy/store";
import {
  changePassword,
  logout,
  updateSessionName,
  useAuth,
} from "@/features/auth/session";
import { formatDate, formatDateTime } from "@/lib/format";
import { useTranslation, type Language } from "@/lib/i18n";
import {
  hasErrors,
  validateName,
  validatePhone,
  type FieldError,
} from "@/lib/validation";

function Card({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: ReactNode;
}) {
  return (
    <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-6 dark:border-slate-800 dark:bg-[#0f172a] dark:shadow-none dark:ring-1 dark:ring-slate-800">
      <h2 className="text-lg font-bold text-primary dark:text-slate-100">{title}</h2>
      {description && <p className="mt-1 text-sm text-gray-500 dark:text-slate-400">{description}</p>}
      <div className="mt-5">{children}</div>
    </section>
  );
}

function PersonalInfo() {
  const { t } = useTranslation();
  const toast = useToast();
  const { adminProfile } = useAcademy();

  const [fullName, setFullName] = useState(adminProfile.fullName);
  const [phone, setPhone] = useState(adminProfile.phone ?? "");
  const [errors, setErrors] = useState<Record<string, FieldError>>({});
  const [saving, setSaving] = useState(false);

  const err = (key: string) =>
    errors[key] ? t(errors[key]!) : undefined;

  const submit = async (event: FormEvent) => {
    event.preventDefault();

    const next = {
      fullName: validateName(fullName),
      phone: validatePhone(phone),
    };

    setErrors(next);

    if (hasErrors(next)) return;

    setSaving(true);
    let result: Awaited<ReturnType<typeof updateSessionName>>;
    try {
      result = await updateSessionName(fullName.trim(), phone);
    } catch {
      result = { ok: false };
    } finally {
      setSaving(false);
    }

    if (!result.ok) {
      toast.error(t("profile.saveFailed"));
      return;
    }

    updateAdminProfile({ fullName, phone });
    toast.success(t("profile.saved"));
  };

  return (
    <form onSubmit={submit} noValidate className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          name="fullName"
          label={t("profile.fullName")}
          required
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          error={err("fullName")}
        />

        <Input
          name="phone"
          type="tel"
          label={t("common.phone")}
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          error={err("phone")}
        />

        <Input
          name="email"
          type="email"
          label={t("common.email")}
          value={adminProfile.email}
          disabled
          helperText={t("profile.emailLocked")}
          readOnly
        />
      </div>

      <div className="flex justify-end">
        <Button type="submit" loading={saving}>
          {t("common.saveChanges")}
        </Button>
      </div>
    </form>
  );
}

function PasswordForm({ userId }: { userId: string }) {
  const { t } = useTranslation();
  const toast = useToast();

  const [values, setValues] = useState({
    current: "",
    next: "",
    confirm: "",
  });

  const [errors, setErrors] = useState<Record<string, FieldError>>({});
  const [changing, setChanging] = useState(false);

  const err = (key: string) =>
    errors[key] ? t(errors[key]!) : undefined;

  const set = (key: keyof typeof values) => (value: string) =>
    setValues((current) => ({ ...current, [key]: value }));

  const submit = async (event: FormEvent) => {
    event.preventDefault();

    const strong =
      values.next.length >= 8 &&
      /[A-Za-z\u0600-\u06FF]/.test(values.next) &&
      /\d/.test(values.next);

    const next: Record<string, FieldError> = {
      current: values.current ? undefined : "v.required",
      next: !values.next
        ? "v.required"
        : !strong
          ? "v.passwordWeak"
          : values.next === values.current
            ? "v.passwordSame"
            : undefined,
      confirm:
        values.confirm === values.next
          ? undefined
          : "v.passwordMismatch",
    };

    setErrors(next);

    if (hasErrors(next)) return;

    setChanging(true);
    let result: Awaited<ReturnType<typeof changePassword>>;
    try {
      result = await changePassword(
        userId,
        values.current,
        values.next
      );
    } catch {
      result = { ok: false, reason: "failed" };
    } finally {
      setChanging(false);
    }

    if (!result.ok) {
      setErrors({
        current:
          result.reason === "wrongCurrent"
            ? "v.passwordWrong"
            : undefined,
      });
      if (result.reason !== "wrongCurrent") {
        toast.error(t("profile.passwordUpdateFailed"));
      }
      return;
    }

    setValues({
      current: "",
      next: "",
      confirm: "",
    });

    toast.success(t("profile.passwordChanged"));
  };

  return (
    <form onSubmit={submit} noValidate className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2 sm:max-w-sm">
          <Input
            name="current"
            type="password"
            autoComplete="current-password"
            label={t("profile.currentPassword")}
            value={values.current}
            onChange={(e) => set("current")(e.target.value)}
            error={err("current")}
          />
        </div>

        <Input
          name="next"
          type="password"
          autoComplete="new-password"
          label={t("profile.newPassword")}
          helperText={t("profile.passwordHelp")}
          value={values.next}
          onChange={(e) => set("next")(e.target.value)}
          error={err("next")}
        />

        <Input
          name="confirm"
          type="password"
          autoComplete="new-password"
          label={t("profile.confirmPassword")}
          value={values.confirm}
          onChange={(e) => set("confirm")(e.target.value)}
          error={err("confirm")}
        />
      </div>

      <div className="flex justify-end">
        <Button type="submit" loading={changing}>
          {t("profile.changePassword")}
        </Button>
      </div>
    </form>
  );
}

export default function ProfileOverview() {
  const { t, language, setLanguage } = useTranslation();
  const router = useRouter();
  const { adminProfile } = useAcademy();
  const auth = useAuth();

  const session =
    auth.status === "authenticated" ? auth.session : null;

  const handleLogout = async () => {
    await logout();
    router.replace("/login");
  };

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <div className="space-y-6 lg:col-span-1">
        <section className="rounded-2xl border border-gray-100 bg-white p-6 text-center shadow-sm dark:border-slate-800 dark:bg-[#0f172a] dark:shadow-none dark:ring-1 dark:ring-slate-800">
          <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-primary text-4xl font-bold text-white dark:bg-[#070d19] dark:text-slate-100 dark:ring-1 dark:ring-slate-700">
            {adminProfile.fullName.charAt(0).toUpperCase()}
          </div>
          <h2 className="mt-4 wrap-break-word text-xl font-bold text-primary dark:text-slate-100">{adminProfile.fullName}</h2>
          <p dir="ltr" className="mt-1 break-all text-sm text-gray-500 dark:text-slate-400">{adminProfile.email}</p>
          <div className="mt-3 flex justify-center gap-2">
            <Badge tone="info">{t("role.admin")}</Badge>

            <Badge tone={adminProfile.isActive ? "success" : "neutral"}>
              {t(
                adminProfile.isActive
                  ? "status.active"
                  : "status.inactive"
              )}
            </Badge>
          </div>

          <dl className="mt-6 space-y-3 border-t border-gray-100 pt-5 text-start text-sm dark:border-slate-800">
            <div className="flex justify-between gap-3">
              <dt className="text-gray-500 dark:text-slate-400">{t("profile.memberSince")}</dt>
              <dd className="font-semibold text-primary dark:text-slate-100">{formatDate(adminProfile.createdAt, language)}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-gray-500 dark:text-slate-400">{t("profile.lastLogin")}</dt>
              <dd className="font-semibold text-primary dark:text-slate-100">
                {session?.loggedInAt ? formatDateTime(session.loggedInAt, language) : "—"}
              </dd>
            </div>
          </dl>

          <Button
            variant="danger"
            className="mt-6 w-full"
            onClick={handleLogout}
          >
            {t("nav.logout")}
          </Button>
        </section>
      </div>

      <div className="space-y-6 lg:col-span-2">
        <Card
          title={t("profile.personal")}
          description={t("profile.personalDescription")}
        >
          <PersonalInfo key={adminProfile.updatedAt} />
        </Card>

        <Card
          title={t("profile.security")}
          description={t("profile.securityDescription")}
        >
          <PasswordForm userId={session?.id ?? adminProfile.id} />
        </Card>

        <Card title={t("profile.preferences")}>
          <div className="max-w-sm">
            <Select
              label={t("settings.languageLabel")}
              placeholder={null}
              value={language}
              onChange={(e) =>
                setLanguage(e.target.value as Language)
              }
              options={[
                { value: "ar", label: "العربية" },
                { value: "en", label: "English" },
              ]}
            />
          </div>
        </Card>
      </div>
    </div>
  );
}
