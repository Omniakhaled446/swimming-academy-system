"use client";

import { FormEvent, useState } from "react";
import SwimmerLayout from "@/components/swimmer/SwimmerLayout";
import { useSwimmerProfile } from "@/components/swimmer/SwimmerProfileContext";
import { getGroups } from "@/components/swimmer/swimmerData";
import { useSwimmerText } from "@/components/swimmer/useSwimmerText";
import { validUntil } from "@/lib/academy/sessions";
import { PageHeader, Panel, btnOutline, btnPrimary, inputCls } from "@/components/swimmer/ui";
import { calculateAge, todayISO } from "@/lib/age";
import type { TranslationKey } from "@/lib/i18n";

const fields: { key: "name" | "dateOfBirth" | "email" | "phone"; label: TranslationKey; type: string }[] = [
  { key: "name", label: "sp.prof.fullName", type: "text" },
  { key: "dateOfBirth", label: "sp.prof.dob", type: "date" },
  { key: "email", label: "sp.prof.email", type: "email" },
  { key: "phone", label: "sp.prof.phone", type: "tel" },
];

const noPassword = { next: "", confirm: "" };

export default function ProfilePage() {
  const { ready, profile, subscription, setProfile, notes } = useSwimmerProfile();
  const x = useSwimmerText();
  const { t } = x;
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState(profile);
  const [password, setPassword] = useState(noPassword);
  // keys, not texts: the message is translated when it is shown, so it follows the language switch
  const [error, setError] = useState<TranslationKey | "">("");
  const [notice, setNotice] = useState<TranslationKey | "">("");

  if (!ready) return <SwimmerLayout><p className="text-gray-500 dark:text-slate-400">{t("common.loading")}</p></SwimmerLayout>;

  const groups = subscription ? getGroups(subscription) : [];
  const academy: [string, string][] = [
    [t("sp.level"), x.level(profile.level)],
    [t("sp.group"), groups.length ? groups.map((g) => x.groupLabel(g)).join(" + ") : t("sp.prof.notChosen")],
    [t("sp.prof.myCaptain"), notes[0]?.captain ?? t("sp.notAssigned")],
    [
      t("sp.prof.subscription"),
      subscription
        ? t("sp.prof.subLine", { n: subscription.packageSessions, date: x.fmtShort(validUntil(subscription)) })
        : t("sp.prof.noSub"),
    ],
  ];

  const startEditing = () => {
    setForm(profile); // open the form with the data she registered with
    setPassword(noPassword);
    setError("");
    setNotice("");
    setEditing(true);
  };

  const save = (e: FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.phone) return setError("sp.prof.errEmpty");
    const wantsPassword = password.next !== "" || password.confirm !== "";
    if (wantsPassword && password.next.length < 8) return setError("sp.prof.errPwShort");
    if (wantsPassword && password.next !== password.confirm) return setError("sp.prof.errPwMismatch");

    setError("");
    setProfile(form); // TODO: PATCH to your API
    // TODO: send the new password to your API. Never keep it in localStorage.
    setNotice(wantsPassword ? "sp.prof.savedPw" : "sp.prof.saved");
    setEditing(false);
  };

  const accountRows: [string, string][] = [
    [t("sp.prof.fullName"), profile.name],
    [
      t("sp.prof.dob"),
      profile.dateOfBirth ? `${profile.dateOfBirth} (${t("sp.prof.years", { n: calculateAge(profile.dateOfBirth) ?? "-" })})` : "",
    ],
    [t("sp.prof.email"), profile.email],
    [t("sp.prof.phone"), profile.phone],
    [t("sp.prof.password"), "••••••••"],
  ];

  return (
    <SwimmerLayout>
      <div className="space-y-6">
        <PageHeader title={t("sp.prof.title")} description={t("sp.prof.desc")} />

        {notice && (
          <p role="status" className="rounded-xl bg-emerald-50 p-3 text-sm text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 dark:ring-1 dark:ring-emerald-900/60">
            {t(notice)}
          </p>
        )}

        <div className="grid items-start gap-5 lg:grid-cols-[2fr_3fr]">
          <Panel className="text-center">
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-secondary text-3xl font-bold text-white ring-8 ring-surface dark:bg-[#070d19] dark:text-slate-100 dark:ring-slate-800">
              {profile.name.charAt(0).toUpperCase()}
            </div>
            <p className="mt-4 text-lg font-bold text-primary dark:text-slate-100">{profile.name}</p>
            <p className="break-all text-sm text-gray-500 dark:text-slate-400">{profile.email}</p>
            {!editing && (
              <button className={`${btnPrimary} mt-4`} onClick={startEditing}>{t("sp.prof.editBtn")}</button>
            )}
          </Panel>

          {editing ? (
            <Panel title={t("sp.prof.editTitle")}>
              <form onSubmit={save} className="space-y-4" noValidate>
                <div className="grid gap-4 sm:grid-cols-2">
                  {fields.map(({ key, label, type }) => (
                    <label key={key} className="text-sm font-semibold text-primary dark:text-slate-200">
                      {t(label)}
                      <input
                        type={type}
                        max={type === "date" ? todayISO() : undefined}
                        className={`${inputCls} mt-1 font-normal`}
                        value={form[key]}
                        onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                      />
                    </label>
                  ))}
                  <label className="text-sm font-semibold text-primary dark:text-slate-200">
                    {t("sp.prof.newPassword")}
                    <input
                      type="password"
                      autoComplete="new-password"
                      placeholder={t("sp.prof.keepEmpty")}
                      className={`${inputCls} mt-1 font-normal`}
                      value={password.next}
                      onChange={(e) => setPassword({ ...password, next: e.target.value })}
                    />
                  </label>
                  <label className="text-sm font-semibold text-primary dark:text-slate-200">
                    {t("sp.prof.confirmPassword")}
                    <input
                      type="password"
                      autoComplete="new-password"
                      className={`${inputCls} mt-1 font-normal`}
                      value={password.confirm}
                      onChange={(e) => setPassword({ ...password, confirm: e.target.value })}
                    />
                  </label>
                </div>
                {error && (
                  <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700 dark:bg-red-950/60 dark:text-red-300 dark:ring-1 dark:ring-red-900/60">
                    {t(error)}
                  </p>
                )}
                <div className="flex flex-wrap gap-3">
                  <button type="submit" className={btnPrimary}>{t("common.saveChanges")}</button>
                  <button type="button" className={btnOutline} onClick={() => setEditing(false)}>{t("common.cancel")}</button>
                </div>
              </form>
            </Panel>
          ) : (
            <Panel title={t("sp.prof.accountDetails")}>
              <dl className="space-y-3 rounded-xl bg-sky-50/70 p-4 text-sm text-primary dark:bg-[#070d19] dark:text-slate-100 dark:ring-1 dark:ring-slate-800">
                {accountRows.map(([k, v]) => (
                  <div key={k}>
                    <dt className="font-bold">{k}</dt>
                    <dd className="break-all text-gray-500 dark:text-slate-400">{v || "-"}</dd>
                  </div>
                ))}
              </dl>
            </Panel>
          )}
        </div>

        <Panel title={t("sp.prof.academyDetails")}>
          <dl className="divide-y divide-sky-100 text-sm text-primary dark:divide-slate-800 dark:text-slate-100">
            {academy.map(([k, v]) => (
              <div key={k} className="flex justify-between gap-3 py-2.5">
                <dt className="text-gray-500 dark:text-slate-400">{k}</dt>
                <dd className="text-end font-bold">{v}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-3 text-xs text-gray-400 dark:text-slate-500">{t("sp.prof.readOnly")}</p>
        </Panel>
      </div>
    </SwimmerLayout>
  );
}
