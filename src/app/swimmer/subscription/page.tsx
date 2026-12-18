"use client";

import { useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import SwimmerLayout from "@/components/swimmer/SwimmerLayout";
import { useSwimmerProfile } from "@/components/swimmer/SwimmerProfileContext";
import { GROUPS, PACKAGES, daysPerWeek, fmtDate, fmtShort, groupLabel, toISO } from "@/components/swimmer/swimmerData";
import { sessionDate, sessionsForSubscription, validUntil } from "@/lib/academy/sessions";
import { PageHeader, Panel, TableWrap, th, td, btnPrimary, btnOutline, inputCls } from "@/components/swimmer/ui";

// today's date is read in the browser, not while the page is prerendered
const noSubscribe = () => () => {};
const getToday = () => toISO(new Date());
const getServerToday = () => "";

export default function SubscriptionPage() {
  const router = useRouter();
  const { subscription, setSubscription } = useSwimmerProfile();
  const minDate = useSyncExternalStore(noSubscribe, getToday, getServerToday);

  // null = not changed by the user yet
  const [pickedPkg, setPickedPkg] = useState<number | null>(null);
  const [pickedGroupIds, setPickedGroupIds] = useState<number[] | null>(null);
  const [pickedDate, setPickedDate] = useState<string | null>(null);

  // when renewing, start from the current choices
  const pkg = pickedPkg ?? subscription?.packageSessions ?? 4;
  const groupIds = pickedGroupIds ?? subscription?.groupIds ?? [1];
  const date = pickedDate ?? minDate;

  const need = daysPerWeek(pkg);
  const complete = groupIds.length === need;

  const choosePackage = (p: number) => {
    setPickedPkg(p);
    setPickedGroupIds(groupIds.slice(0, daysPerWeek(p)));
  };

  // any groups, any days, even two in the same day at different places
  const pickGroup = (id: number) => {
    if (need === 1) return setPickedGroupIds([id]);
    if (groupIds.includes(id)) return setPickedGroupIds(groupIds.filter((x) => x !== id));
    const next = [...groupIds, id];
    setPickedGroupIds(next.length > need ? next.slice(next.length - need) : next);
  };

  const draft = { packageSessions: pkg, groupIds, firstSession: date };
  const sessions = complete && date ? sessionsForSubscription(draft) : [];
  const chosen = groupIds.map((id) => GROUPS.find((g) => g.id === id)!).filter(Boolean);

  const confirm = () => {
    if (!complete || !date) return;
    setSubscription(draft); // TODO: POST to your API
    router.push("/swimmer/dashboard");
  };

  return (
    <SwimmerLayout>
      <div className="space-y-6">
        <PageHeader title="Subscribe" description="Three quick choices, then confirm" />

        <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
          <div className="space-y-6">
            <div>
              <h2 className="mb-2 font-bold text-primary dark:text-slate-100">1. Choose your package</h2>
              <div className="grid gap-3 sm:grid-cols-2">
                {PACKAGES.map((p) => (
                  <button
                    key={p}
                    onClick={() => choosePackage(p)}
                    aria-pressed={pkg === p}
                    className={`rounded-2xl border p-4 text-start transition ${
                      pkg === p
                        ? "border-secondary bg-surface dark:border-sky-500 dark:bg-[#070d19] dark:ring-1 dark:ring-sky-500/40"
                        : "border-sky-100 bg-white dark:border-slate-800 dark:bg-[#0f172a] dark:hover:border-slate-700"
                    }`}
                  >
                    <p className="text-lg font-bold text-primary dark:text-slate-100">{p} sessions</p>
                    <p className="text-sm text-gray-500 dark:text-slate-400">
                      {daysPerWeek(p) === 2 ? "2 sessions a week" : "1 session a week"}{pkg === p && " | Selected"}
                    </p>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <h2 className="mb-1 font-bold text-primary dark:text-slate-100">2. Choose your group and time</h2>
              <p className="mb-2 text-sm text-gray-500 dark:text-slate-400">
                {need === 2 ? `Pick 2 groups (${groupIds.length} of 2 selected).` : "Pick 1 group."}
              </p>
              <TableWrap>
                <thead>
                  <tr>
                    <th className={th}>Location</th>
                    <th className={th}>Day and time</th>
                    <th className={th} />
                  </tr>
                </thead>
                <tbody>
                  {GROUPS.map((g) => {
                    const selected = groupIds.includes(g.id);
                    return (
                      <tr key={g.id}>
                        <td className={td}>{g.location}</td>
                        <td className={td}>{g.dayLabel} {g.start} - {g.end}</td>
                        <td className={td}>
                          <button onClick={() => pickGroup(g.id)} className={selected ? btnPrimary : btnOutline}>
                            {selected ? "Selected" : "Select"}
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </TableWrap>
            </div>
          </div>

          <Panel title="3. First session and summary" className="h-fit">
            <label className="text-sm font-semibold text-primary dark:text-slate-200">
              Start from
              <input
                type="date"
                min={minDate || undefined}
                className={`${inputCls} mt-1 font-normal`}
                value={date}
                onChange={(e) => setPickedDate(e.target.value)}
              />
            </label>
            <dl className="mt-4 divide-y divide-sky-100 text-sm text-primary dark:divide-slate-800 dark:text-slate-100">
              <div className="flex justify-between gap-3 py-2"><dt className="text-gray-500 dark:text-slate-400">Package</dt><dd className="font-bold">{pkg} sessions</dd></div>
              <div className="flex justify-between gap-3 py-2">
                <dt className="text-gray-500 dark:text-slate-400">{need === 2 ? "Groups" : "Group"}</dt>
                <dd className="text-end font-bold">
                  {chosen.length ? chosen.map((g) => <span key={g.id} className="block">{groupLabel(g)}</span>) : "-"}
                </dd>
              </div>
              <div className="flex justify-between gap-3 py-2"><dt className="text-gray-500 dark:text-slate-400">First session</dt><dd className="font-bold">{sessions.length ? fmtDate(sessionDate(sessions[0])) : "-"}</dd></div>
              <div className="flex justify-between gap-3 py-2"><dt className="text-gray-500 dark:text-slate-400">Last session</dt><dd className="font-bold">{sessions.length ? fmtDate(sessionDate(sessions[sessions.length - 1])) : "-"}</dd></div>
              <div className="flex justify-between gap-3 py-2"><dt className="text-gray-500 dark:text-slate-400">Valid until</dt><dd className="font-bold">{sessions.length ? fmtShort(validUntil(draft)) : "-"}</dd></div>
            </dl>
            <button className={`${btnPrimary} mt-4 w-full py-3`} disabled={!complete || !date} onClick={confirm}>
              Confirm subscription
            </button>
            {!complete && (
              <p className="mt-2 text-sm text-amber-700 dark:text-amber-400">
                Select {need === 2 ? "2 groups" : "1 group"} to continue.
              </p>
            )}
          </Panel>
        </div>

        <p className="rounded-xl border border-dashed border-sky-300 p-3 text-sm text-gray-600 dark:border-slate-700 dark:bg-[#070d19] dark:text-slate-400">
          4 sessions are one session a week. 8 sessions are two sessions a week. You can choose any groups, on any days.
        </p>
      </div>
    </SwimmerLayout>
  );
}
