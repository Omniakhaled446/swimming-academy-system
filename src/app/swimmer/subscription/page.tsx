"use client";

import { useState, useSyncExternalStore } from "react";
import SwimmerLayout from "@/components/swimmer/SwimmerLayout";
import { useSwimmerProfile } from "@/components/swimmer/SwimmerProfileContext";
import { GROUPS, PACKAGES, daysPerWeek, toISO } from "@/components/swimmer/swimmerData";
import { useSwimmerText } from "@/components/swimmer/useSwimmerText";
import { sessionDate, sessionsForSubscription, validUntil } from "@/lib/academy/sessions";
import { PageHeader, Panel, TableWrap, th, td, btnPrimary, btnOutline, inputCls } from "@/components/swimmer/ui";
import { useAuth } from "@/features/auth/session";
import { getSupabase } from "@/lib/supabase/client";

// today's date is read in the browser, not while the page is prerendered
const noSubscribe = () => () => {};
const getToday = () => toISO(new Date());
const getServerToday = () => "";

export default function SubscriptionPage() {
  const { subscription, savePendingRequest } = useSwimmerProfile();
  const auth = useAuth();
  const minDate = useSyncExternalStore(noSubscribe, getToday, getServerToday);
  const x = useSwimmerText();
  const { t } = x;

  // null = not changed by the user yet
  const [pickedPkg, setPickedPkg] = useState<number | null>(null);
  const [pickedGroupIds, setPickedGroupIds] = useState<number[] | null>(null);
  const [pickedDate, setPickedDate] = useState<string | null>(null);
  const [requestSent, setRequestSent] = useState(false);
  const [requestError, setRequestError] = useState("");
  const [submitting, setSubmitting] = useState(false);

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
    if (groupIds.includes(id)) return setPickedGroupIds(groupIds.filter((gid) => gid !== id));
    const next = [...groupIds, id];
    setPickedGroupIds(next.length > need ? next.slice(next.length - need) : next);
  };

  const draft = { packageSessions: pkg, groupIds, firstSession: date };
  const sessions = complete && date ? sessionsForSubscription(draft) : [];
  const chosen = groupIds.map((id) => GROUPS.find((g) => g.id === id)!).filter(Boolean);

  const confirm = async () => {
    if (!complete || !date) return;
    if (
      auth.status !== "authenticated" ||
      auth.session.role !== "swimmer" ||
      !auth.session.linkedId
    ) {
      setRequestError(t("subs.requestError"));
      return;
    }

    setSubmitting(true);
    setRequestError("");
    try {
      const { error } = await getSupabase().rpc("request_subscription", {
        p_swimmer_id: auth.session.linkedId,
        p_total_sessions: pkg,
        p_price: null,
      });
      if (error) throw error;
      savePendingRequest({ groupIds, firstSession: date });
      setRequestSent(true);
    } catch (error) {
      console.error("Could not submit swimmer subscription request", error);
      setRequestError(error instanceof Error ? error.message : t("subs.requestError"));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SwimmerLayout>
      <div className="min-w-0 space-y-6">
        <PageHeader title={t("sp.sub.title")} description={t("sp.sub.desc")} />

        {requestSent && (
          <p role="status" className="rounded-xl bg-emerald-50 p-3 text-sm text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
            {t("subs.requestSent")}
          </p>
        )}
        {requestError && (
          <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700 dark:bg-red-950/50 dark:text-red-300">
            {requestError}
          </p>
        )}

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
          <div className="min-w-0 space-y-6">
            <div>
              <h2 className="mb-2 font-bold text-primary dark:text-slate-100">{t("sp.sub.step1")}</h2>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {PACKAGES.map((p) => (
                  <button
                    key={p}
                    onClick={() => choosePackage(p)}
                    aria-pressed={pkg === p}
                    className={`min-w-0 rounded-2xl border p-4 text-start transition ${
                      pkg === p
                        ? "border-secondary bg-surface dark:border-sky-500 dark:bg-[#070d19] dark:ring-1 dark:ring-sky-500/40"
                        : "border-sky-100 bg-white dark:border-slate-800 dark:bg-[#0f172a] dark:hover:border-slate-700"
                    }`}
                  >
                    <p className="text-lg font-bold text-primary dark:text-slate-100">{t("sp.sessionsN", { n: p })}</p>
                    <p className="text-sm text-gray-500 dark:text-slate-400">
                      {daysPerWeek(p) === 2 ? t("sp.sub.perWeek2") : t("sp.sub.perWeek1")}{pkg === p && ` | ${t("sp.selected")}`}
                    </p>
                  </button>
                ))}
              </div>
            </div>

            <div className="min-w-0">
              <h2 className="mb-1 font-bold text-primary dark:text-slate-100">{t("sp.sub.step2")}</h2>
              <p className="mb-2 text-sm text-gray-500 dark:text-slate-400">
                {need === 2 ? t("sp.sub.pick2", { n: groupIds.length }) : t("sp.sub.pick1")}
              </p>

              {/* Mobile: cards */}
              <ul className="space-y-3 md:hidden">
                {GROUPS.map((g) => {
                  const selected = groupIds.includes(g.id);
                  return (
                    <li
                      key={g.id}
                      className={`rounded-2xl border p-4 ${
                        selected
                          ? "border-secondary bg-surface dark:border-sky-500 dark:bg-[#070d19]"
                          : "border-sky-100 bg-white dark:border-slate-800 dark:bg-[#0f172a]"
                      }`}
                    >
                      <p className="break-words font-semibold text-primary dark:text-slate-100">
                        {x.location(g.location)}
                      </p>
                      <p className="mt-1 text-sm text-gray-500 dark:text-slate-400">
                        {x.groupDay(g)} {x.time(g.start)} - {x.time(g.end)}
                      </p>
                      <button
                        type="button"
                        onClick={() => pickGroup(g.id)}
                        className={`${selected ? btnPrimary : btnOutline} mt-3 w-full`}
                      >
                        {selected ? t("sp.selected") : t("sp.select")}
                      </button>
                    </li>
                  );
                })}
              </ul>

              {/* md and up: table */}
              <div className="hidden md:block">
                <TableWrap>
                  <thead>
                    <tr>
                      <th className={th}>{t("sp.col.location")}</th>
                      <th className={th}>{t("sp.col.dayTime")}</th>
                      <th className={th} />
                    </tr>
                  </thead>
                  <tbody>
                    {GROUPS.map((g) => {
                      const selected = groupIds.includes(g.id);
                      return (
                        <tr key={g.id}>
                          <td className={td}>{x.location(g.location)}</td>
                          <td className={td}>{x.groupDay(g)} {x.time(g.start)} - {x.time(g.end)}</td>
                          <td className={td}>
                            <button onClick={() => pickGroup(g.id)} className={selected ? btnPrimary : btnOutline}>
                              {selected ? t("sp.selected") : t("sp.select")}
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </TableWrap>
              </div>
            </div>
          </div>

          <Panel title={t("sp.sub.step3")} className="h-fit min-w-0">
            <label className="text-sm font-semibold text-primary dark:text-slate-200">
              {t("sp.sub.startFrom")}
              <input
                type="date"
                min={minDate || undefined}
                className={`${inputCls} mt-1 font-normal`}
                value={date}
                onChange={(e) => setPickedDate(e.target.value)}
              />
            </label>
            <dl className="mt-4 divide-y divide-sky-100 text-sm text-primary dark:divide-slate-800 dark:text-slate-100">
              <div className="flex justify-between gap-3 py-2"><dt className="text-gray-500 dark:text-slate-400">{t("sp.package")}</dt><dd className="font-bold">{t("sp.sessionsN", { n: pkg })}</dd></div>
              <div className="flex justify-between gap-3 py-2">
                <dt className="text-gray-500 dark:text-slate-400">{need === 2 ? t("sp.groups") : t("sp.group")}</dt>
                <dd className="min-w-0 text-end font-bold">
                  {chosen.length ? chosen.map((g) => <span key={g.id} className="block break-words">{x.groupLabel(g)}</span>) : "-"}
                </dd>
              </div>
              <div className="flex justify-between gap-3 py-2"><dt className="text-gray-500 dark:text-slate-400">{t("sp.sub.firstSession")}</dt><dd className="font-bold">{sessions.length ? x.fmtDate(sessionDate(sessions[0])) : "-"}</dd></div>
              <div className="flex justify-between gap-3 py-2"><dt className="text-gray-500 dark:text-slate-400">{t("sp.lastSession")}</dt><dd className="font-bold">{sessions.length ? x.fmtDate(sessionDate(sessions[sessions.length - 1])) : "-"}</dd></div>
              <div className="flex justify-between gap-3 py-2"><dt className="text-gray-500 dark:text-slate-400">{t("sp.validUntil")}</dt><dd className="font-bold">{sessions.length ? x.fmtShort(validUntil(draft)) : "-"}</dd></div>
            </dl>
            <button className={`${btnPrimary} mt-4 w-full py-3`} disabled={!complete || !date || submitting || requestSent} onClick={() => void confirm()}>
              {submitting ? t("subs.requestSending") : requestSent ? t("subs.requestSentShort") : t("subs.sendRequest")}
            </button>
            {!complete && (
              <p className="mt-2 text-sm text-amber-700 dark:text-amber-400">
                {need === 2 ? t("sp.sub.selectN2") : t("sp.sub.selectN1")}
              </p>
            )}
          </Panel>
        </div>

        <p className="rounded-xl border border-dashed border-sky-300 p-3 text-sm text-gray-600 dark:border-slate-700 dark:bg-[#070d19] dark:text-slate-400">
          {t("sp.sub.footer")}
        </p>
      </div>
    </SwimmerLayout>
  );
}
