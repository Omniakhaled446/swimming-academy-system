"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { PageHeader, Panel, btnOutline, btnPrimary, inputCls } from "@/components/swimmer/ui";
import {
  saveProfile,
  useCurrentCoach,
  StoredCoach,
} from "@/lib/coach/session";

const fields = [
  { key: "fullName", label: "Full name", type: "text", placeholder: "Ahmed Mohamed" },
  { key: "email", label: "Email", type: "email", placeholder: "coach@example.com" },
  { key: "phone", label: "Phone", type: "tel", placeholder: "01000000000" },
  { key: "birthday", label: "Birthday", type: "date", placeholder: "" },
] as const;

export default function CoachProfilePage() {
  const coach = useCurrentCoach();

  if (!coach) return null;

  return <ProfileForm key={coach.key} coach={coach} />;
}

function ProfileForm({ coach }: { coach: StoredCoach }) {
  const router = useRouter();
  const [form, setForm] = useState({
    fullName: coach.fullName,
    email: coach.email,
    phone: coach.phone,
    birthday: coach.birthday,
  });
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  // a new coach starts in the form
  const [editing, setEditing] = useState(!coach.completed);

  function update(field: keyof typeof form, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }));
    setSaved(false);
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const profile = {
      fullName: form.fullName.trim().replace(/\s+/g, " "),
      email: form.email.trim(),
      phone: form.phone.trim(),
      birthday: form.birthday,
    };

    if (!/^[A-Za-z]+( [A-Za-z]+)+$/.test(profile.fullName)) {
      setError("Please enter your full name in English.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(profile.email)) {
      setError("Please enter a valid email address.");
      return;
    }

    if (!/^\+?[0-9]{8,15}$/.test(profile.phone)) {
      setError("Please enter a valid phone number (digits only).");
      return;
    }

    if (!profile.birthday) {
      setError("Please enter your birthday.");
      return;
    }

    const firstTime = !coach.completed;

    setError("");
    saveProfile(coach.key, profile);

    if (firstTime) {
      router.push("/coach");
    } else {
      setSaved(true);
      setEditing(false);
    }
  }

  const details = [
    ["Full name", coach.fullName],
    ["Email", coach.email],
    ["Phone", coach.phone],
    ["Birthday", coach.birthday],
    ["Password", "••••••••"],
  ];

  return (
    <div className="space-y-6">
      <PageHeader title="My Profile" description="Manage your personal information" />

      {!coach.completed && (
        <div className="rounded-xl border border-sky-200 bg-sky-50 p-4 text-sm text-primary">
          Please complete your information in English.
        </div>
      )}

      {saved && (
        <p role="status" className="rounded-xl bg-emerald-50 p-3 text-sm text-emerald-800">
          Your information has been saved.
        </p>
      )}

      <div className="grid items-start gap-5 lg:grid-cols-[2fr_3fr]">
        <Panel className="text-center">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-secondary text-3xl font-bold text-white ring-8 ring-surface">
            {coach.fullName.charAt(0).toUpperCase()}
          </div>
          <p className="mt-4 text-lg font-bold text-primary">Coach {coach.fullName}</p>
          <p className="break-all text-sm text-gray-500">{coach.email}</p>
          {!editing && (
            <button
              type="button"
              className={`${btnPrimary} mt-4`}
              onClick={() => {
                setSaved(false);
                setEditing(true);
              }}
            >
              Edit Profile
            </button>
          )}
        </Panel>

        {editing ? (
          <Panel title="Edit profile">
            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                {fields.map((field) => (
                  <label key={field.key} className="text-sm font-semibold text-primary">
                    {field.label}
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
              </div>

              {error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}

              <div className="flex flex-wrap gap-3">
                <button type="submit" className={btnPrimary}>Save changes</button>
                {coach.completed && (
                  <button type="button" className={btnOutline} onClick={() => setEditing(false)}>
                    Cancel
                  </button>
                )}
              </div>
            </form>
          </Panel>
        ) : (
          <Panel title="Account details">
            <dl className="space-y-3 rounded-xl bg-sky-50/70 p-4 text-sm text-primary">
              {details.map(([k, v]) => (
                <div key={k}>
                  <dt className="font-bold">{k}</dt>
                  <dd className="break-all text-gray-500">{v || "-"}</dd>
                </div>
              ))}
            </dl>
          </Panel>
        )}
      </div>
    </div>
  );
}
