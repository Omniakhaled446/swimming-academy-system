"use client";

import { useEffect, useState } from "react";
import SwimmerLayout from "@/components/swimmer/SwimmerLayout";
import { useSwimmerProfile } from "@/components/swimmer/SwimmerProfileContext";
import { fmtShort, getGroups, groupLabel, validUntil } from "@/components/swimmer/swimmerData";
import { PageHeader, Panel, btnOutline, btnPrimary, inputCls } from "@/components/swimmer/ui";

export default function ProfilePage() {
  const { ready, profile, subscription, setProfile } = useSwimmerProfile();
  const [form, setForm] = useState(profile);
  const [saved, setSaved] = useState(false);

  // fill the form once the saved data has loaded
  useEffect(() => {
    if (ready) setForm(profile);
  }, [ready, profile]);

  const f = (k: "name" | "age" | "email" | "phone") => ({
    value: form[k],
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => {
      setSaved(false);
      setForm({ ...form, [k]: e.target.value });
    },
  });

  const groups = subscription ? getGroups(subscription) : [];
  const details = [
    ["Level", profile.level],
    ["Group", groups.length ? groups.map(groupLabel).join(" + ") : "Not chosen yet"],
    ["My captain", "Captain Nour"],
    [
      "Subscription",
      subscription
        ? `${subscription.packageSessions} sessions | until ${fmtShort(validUntil(subscription))}`
        : "No subscription yet",
    ],
  ];

  return (
    <SwimmerLayout>
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-full border-2 border-cyan-400 bg-sky-100 text-2xl font-bold text-[#0a3d62]">
            {profile.name[0]}
          </div>
          <PageHeader title="My Profile" description={`${profile.name} | Swimmer`} />
        </div>

        <div className="grid gap-5 lg:grid-cols-[3fr_2fr]">
          <Panel title="Personal information">
            <div className="grid gap-4 sm:grid-cols-2">
              {([["Full name", "name"], ["Age", "age"], ["Email", "email"], ["Phone (WhatsApp)", "phone"]] as const).map(([label, key]) => (
                <label key={key} className="text-sm font-semibold text-[#0a3d62]">
                  {label}
                  <input className={`${inputCls} mt-1 font-normal`} {...f(key)} />
                </label>
              ))}
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <button
                className={btnPrimary}
                onClick={() => {
                  setProfile(form); // TODO: PATCH to your API
                  setSaved(true);
                }}
              >
                Save changes
              </button>
              <button className={btnOutline}>Change password</button>
              {saved && <span role="status" className="text-sm text-emerald-700">Changes saved.</span>}
            </div>
          </Panel>

          <Panel title="Academy details">
            <dl className="divide-y divide-[#e3eef5] text-sm text-[#0a3d62]">
              {details.map(([k, v]) => (
                <div key={k} className="flex justify-between gap-3 py-2.5">
                  <dt className="text-gray-500">{k}</dt>
                  <dd className="text-end font-bold">{v}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-3 text-sm text-gray-500">These details are read-only. Changes are made by your captain or Admin.</p>
          </Panel>
        </div>
      </div>
    </SwimmerLayout>
  );
}