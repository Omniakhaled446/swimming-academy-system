"use client";

import { FormEvent, useState } from "react";
import SwimmerLayout from "@/components/swimmer/SwimmerLayout";
import { useSwimmerProfile } from "@/components/swimmer/SwimmerProfileContext";
import { fmtShort, getGroups, groupLabel } from "@/components/swimmer/swimmerData";
import { validUntil } from "@/lib/academy/sessions";
import { PageHeader, Panel, btnOutline, btnPrimary, inputCls } from "@/components/swimmer/ui";
import { calculateAge, todayISO } from "@/lib/age";

const fields = [
  { key: "name", label: "Full name", type: "text" },
  { key: "dateOfBirth", label: "Date of birth", type: "date" },
  { key: "email", label: "Email", type: "email" },
  { key: "phone", label: "Phone (WhatsApp)", type: "tel" },
] as const;

const noPassword = { next: "", confirm: "" };

export default function ProfilePage() {
  const { ready, profile, subscription, setProfile, notes } = useSwimmerProfile();
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState(profile);
  const [password, setPassword] = useState(noPassword);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  if (!ready) return <SwimmerLayout><p className="text-gray-500 dark:text-slate-400">Loading...</p></SwimmerLayout>;

  const groups = subscription ? getGroups(subscription) : [];
  const academy = [
    ["Level", profile.level],
    ["Group", groups.length ? groups.map(groupLabel).join(" + ") : "Not chosen yet"],
    ["My captain", notes[0]?.captain ?? "Not assigned yet"],
    [
      "Subscription",
      subscription
        ? `${subscription.packageSessions} sessions | until ${fmtShort(validUntil(subscription))}`
        : "No subscription yet",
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
    if (!form.name || !form.email || !form.phone) return setError("Name, email and phone can't be empty.");
    const wantsPassword = password.next !== "" || password.confirm !== "";
    if (wantsPassword && password.next.length < 8) return setError("The new password needs at least 8 characters.");
    if (wantsPassword && password.next !== password.confirm) return setError("The two passwords don't match.");

    setProfile(form); // TODO: PATCH to your API
    // TODO: send the new password to your API. Never keep it in localStorage.
    setNotice(wantsPassword ? "Your details were saved. The password is not changed yet: it needs the server." : "Changes saved.");
    setEditing(false);
  };

  return (
    <SwimmerLayout>
      <div className="space-y-6">
        <PageHeader title="My Profile" description="Manage your personal information" />

        {notice && (
          <p role="status" className="rounded-xl bg-emerald-50 p-3 text-sm text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 dark:ring-1 dark:ring-emerald-900/60">
            {notice}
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
              <button className={`${btnPrimary} mt-4`} onClick={startEditing}>Edit Profile</button>
            )}
          </Panel>

          {editing ? (
            <Panel title="Edit profile">
              <form onSubmit={save} className="space-y-4" noValidate>
                <div className="grid gap-4 sm:grid-cols-2">
                  {fields.map(({ key, label, type }) => (
                    <label key={key} className="text-sm font-semibold text-primary dark:text-slate-200">
                      {label}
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
                    New password
                    <input
                      type="password"
                      autoComplete="new-password"
                      placeholder="Leave empty to keep it"
                      className={`${inputCls} mt-1 font-normal`}
                      value={password.next}
                      onChange={(e) => setPassword({ ...password, next: e.target.value })}
                    />
                  </label>
                  <label className="text-sm font-semibold text-primary dark:text-slate-200">
                    Confirm new password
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
                    {error}
                  </p>
                )}
                <div className="flex flex-wrap gap-3">
                  <button type="submit" className={btnPrimary}>Save changes</button>
                  <button type="button" className={btnOutline} onClick={() => setEditing(false)}>Cancel</button>
                </div>
              </form>
            </Panel>
          ) : (
            <Panel title="Account details">
              <dl className="space-y-3 rounded-xl bg-sky-50/70 p-4 text-sm text-primary dark:bg-[#070d19] dark:text-slate-100 dark:ring-1 dark:ring-slate-800">
                {[
                  ["Full name", profile.name],
                  ["Date of birth", profile.dateOfBirth ? `${profile.dateOfBirth} (${calculateAge(profile.dateOfBirth) ?? "-"} years)` : ""],
                  ["Email", profile.email],
                  ["Phone (WhatsApp)", profile.phone],
                  ["Password", "••••••••"],
                ].map(([k, v]) => (
                  <div key={k}>
                    <dt className="font-bold">{k}</dt>
                    <dd className="break-all text-gray-500 dark:text-slate-400">{v || "-"}</dd>
                  </div>
                ))}
              </dl>
            </Panel>
          )}
        </div>

        <Panel title="Academy details">
          <dl className="divide-y divide-sky-100 text-sm text-primary dark:divide-slate-800 dark:text-slate-100">
            {academy.map(([k, v]) => (
              <div key={k} className="flex justify-between gap-3 py-2.5">
                <dt className="text-gray-500 dark:text-slate-400">{k}</dt>
                <dd className="text-end font-bold">{v}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-3 text-xs text-gray-400 dark:text-slate-500">These details are read-only. Changes are made by your captain or Admin.</p>
        </Panel>
      </div>
    </SwimmerLayout>
  );
}
