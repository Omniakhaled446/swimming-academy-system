"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { PageHeader, Panel, btnOutline, btnPrimary, inputCls } from "@/components/swimmer/ui";
import { useAttendance } from "@/lib/coach/attendance";
import { toISO } from "@/components/swimmer/swimmerData";
import {
  saveCoachProfile,
  useCurrentCoach,
  type CurrentCoach,
} from "@/lib/coach/session";
import { useCoachT } from "@/lib/coach/i18n";

const fields = [
  { key: "fullName", label: "profile.fullName", type: "text", placeholder: "Ahmed Mohamed" },
  { key: "phone", label: "profile.phone", type: "tel", placeholder: "01000000000" },
  { key: "birthday", label: "profile.birthday", type: "date", placeholder: "" },
] as const;

export default function CoachProfilePage() {
  const coach = useCurrentCoach();

  if (!coach) return null;

  return <ProfileForm key={coach.key} coach={coach} />;
}

// Attendance this month: sessions attended, sessions missed, and the commitment rate.
function CommitmentCard({ coachKey }: { coachKey: string }) {
  const { t } = useCoachT();
  const answers = useAttendance(coachKey);
  const month = toISO(new Date()).slice(0, 7); // "2026-12"

  const thisMonth = Object.entries(answers).filter(([id]) => id.startsWith(month));
  const attended = thisMonth.filter(([, answer]) => answer === "yes").length;
  const missed = thisMonth.filter(([, answer]) => answer === "no").length;
  const total = attended + missed;
  const rate = total === 0 ? null : Math.round((attended / total) * 100);

  const tone =
    rate === null ? "bg-gray-300 dark:bg-slate-700" : rate >= 90 ? "bg-emerald-500" : rate >= 75 ? "bg-amber-400" : "bg-red-500";

  return (
    <Panel title={t("commit.title")}>
      <p className="text-4xl font-bold text-primary dark:text-slate-100">{rate === null ? "-" : `${rate}%`}</p>
      <div className="mt-3 h-2 overflow-hidden rounded-full bg-sky-100 dark:bg-slate-800">
        <div className={`h-full ${tone}`} style={{ width: `${rate ?? 0}%` }} />
      </div>
      <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
        <div className="rounded-xl bg-emerald-50 p-3 dark:bg-emerald-950/50 dark:ring-1 dark:ring-emerald-900/60">
          <dd className="text-2xl font-bold text-emerald-700 dark:text-emerald-300">{attended}</dd>
          <dt className="text-gray-500 dark:text-slate-400">{t("commit.attended")}</dt>
        </div>
        <div className="rounded-xl bg-red-50 p-3 dark:bg-red-950/50 dark:ring-1 dark:ring-red-900/60">
          <dd className="text-2xl font-bold text-red-700 dark:text-red-300">{missed}</dd>
          <dt className="text-gray-500 dark:text-slate-400">{t("commit.missed")}</dt>
        </div>
      </dl>
      <p className="mt-3 text-xs text-gray-400 dark:text-slate-500">
        {t("commit.note")}
      </p>
    </Panel>
  );
}

function ProfileForm({ coach }: { coach: CurrentCoach }) {
  const router = useRouter();
  const { t } = useCoachT();
  const [form, setForm] = useState({
    fullName: coach.fullName,
    phone: coach.phone,
    birthday: coach.birthday,
  });
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  // a new coach starts in the form
  const [editing, setEditing] = useState(!coach.completed);

  function update(field: keyof typeof form, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }));
    setSaved(false);
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const profile = {
      fullName: form.fullName.trim().replace(/\s+/g, " "),
      phone: form.phone.trim(),
      birthday: form.birthday,
    };

    if (!/^[A-Za-z]+( [A-Za-z]+)+$/.test(profile.fullName)) {
      setError(t("profile.errName"));
      return;
    }

    if (!/^\+?[0-9]{8,15}$/.test(profile.phone)) {
      setError(t("profile.errPhone"));
      return;
    }

    if (!profile.birthday) {
      setError(t("profile.errBirthday"));
      return;
    }

    const firstTime = !coach.completed;

    setError("");
    setSaving(true);
    const result = await saveCoachProfile(profile);
    setSaving(false);

    if (!result.ok) {
      setError(t("profile.errSave"));
      return;
    }

    if (firstTime) {
      router.push("/coach");
    } else {
      setSaved(true);
      setEditing(false);
    }
  }

  const details = [
    [t("profile.fullName"), coach.fullName],
    [t("profile.email"), coach.email],
    [t("profile.phone"), coach.phone],
    [t("profile.birthday"), coach.birthday],
    [t("profile.password"), "••••••••"],
  ];

  return (
    <div className="space-y-6">
      <PageHeader title={t("profile.title")} description={t("profile.desc")} />

      {!coach.completed && (
        <div className="rounded-xl border border-sky-200 bg-sky-50 p-4 text-sm text-primary dark:border-sky-900/70 dark:bg-[#0f172a] dark:text-slate-100">
          {t("profile.completeInfo")}
        </div>
      )}

      {saved && (
        <p role="status" className="rounded-xl bg-emerald-50 p-3 text-sm text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 dark:ring-1 dark:ring-emerald-900/60">
          {t("profile.saved")}
        </p>
      )}

      <div className="grid items-start gap-5 lg:grid-cols-[2fr_3fr]">
        <div className="space-y-5">
        <Panel className="text-center">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-secondary text-3xl font-bold text-white ring-8 ring-surface dark:bg-[#070d19] dark:text-slate-100 dark:ring-slate-800">
            {coach.fullName.charAt(0).toUpperCase()}
          </div>
          <p className="mt-4 text-lg font-bold text-primary dark:text-slate-100">{t("profile.coachName", { name: coach.fullName })}</p>
          <p className="break-all text-sm text-gray-500 dark:text-slate-400">{coach.email}</p>
          {!editing && (
            <button
              type="button"
              className={`${btnPrimary} mt-4`}
              onClick={() => {
                setSaved(false);
                setEditing(true);
              }}
            >
              {t("profile.edit")}
            </button>
          )}
        </Panel>
        {coach.completed && <CommitmentCard coachKey={coach.key} />}
        </div>

        {editing ? (
          <Panel title={t("profile.editTitle")}>
            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                {fields.map((field) => (
                  <label key={field.key} className="text-sm font-semibold text-primary dark:text-slate-200">
                    {t(field.label)}
                    <input
                      name={field.key}
                      type={field.type}
                      placeholder={field.placeholder}
                      className={`${inputCls} mt-1 font-normal`}
                      value={form[field.key]}
                      onChange={(e) => update(field.key, e.target.value)}
                    />
                  </label>
                ))}
                <label className="text-sm font-semibold text-primary dark:text-slate-200 sm:col-span-2">
                  {t("profile.email")}
                  <input
                    name="email"
                    type="email"
                    readOnly
                    disabled
                    className={`${inputCls} mt-1 font-normal opacity-70`}
                    value={coach.email}
                  />
                  <span className="mt-1 block text-xs font-normal text-gray-400 dark:text-slate-500">
                    {t("profile.emailLocked")}
                  </span>
                </label>
              </div>

              {error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700 dark:bg-red-950/60 dark:text-red-300 dark:ring-1 dark:ring-red-900/60">{error}</p>}

              <div className="flex flex-wrap gap-3">
                <button type="submit" className={btnPrimary} disabled={saving}>
                  {saving ? t("profile.saving") : t("profile.save")}
                </button>
                {coach.completed && (
                  <button type="button" className={btnOutline} onClick={() => setEditing(false)}>
                    {t("profile.cancel")}
                  </button>
                )}
              </div>
            </form>
          </Panel>
        ) : (
          <Panel title={t("profile.details")}>
            <dl className="space-y-3 rounded-xl bg-sky-50/70 p-4 text-sm text-primary dark:bg-[#070d19] dark:text-slate-100 dark:ring-1 dark:ring-slate-800">
              {details.map(([k, v]) => (
                <div key={k}>
                  <dt className="font-bold">{k}</dt>
                  <dd className="break-all text-gray-500 dark:text-slate-400">{v || "-"}</dd>
                </div>
              ))}
            </dl>
          </Panel>
        )}
      </div>
    </div>
  );
}
