"use client";

import { useState } from "react";
import { PageHeader, Panel, btnPrimary, inputCls } from "@/components/swimmer/ui";

// Design only for now: nothing is saved or sent until the database is connected.
export default function ComplaintForm() {
  const [subject, setSubject] = useState("");
  const [details, setDetails] = useState("");
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    if (!subject.trim() || !details.trim()) {
      setError("Please write a subject and your complaint.");
      return;
    }

    // TODO: POST to your API
    setError("");
    setNotice("Complaints can't be sent yet. Sending will work once the database is connected.");
  }

  const edit = (set: (value: string) => void) => (value: string) => {
    set(value);
    setNotice("");
    setError("");
  };

  return (
    <div className="mx-auto w-full max-w-2xl space-y-5">
      <PageHeader title="Complaints" description="Write your complaint to the academy administration" />

      <Panel>
        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <label className="block text-sm font-semibold text-primary">
            Subject
            <input
              className={`${inputCls} mt-1 font-normal`}
              placeholder="Write a short subject..."
              value={subject}
              onChange={(e) => edit(setSubject)(e.target.value)}
            />
          </label>

          <label className="block text-sm font-semibold text-primary">
            Your complaint
            <textarea
              rows={7}
              className={`${inputCls} mt-1 resize-y font-normal`}
              placeholder="Write your complaint here..."
              value={details}
              onChange={(e) => edit(setDetails)(e.target.value)}
            />
          </label>

          {error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
          {notice && <p role="status" className="rounded-lg bg-sky-50 p-3 text-sm text-primary">{notice}</p>}

          <button type="submit" className={`${btnPrimary} w-full py-3 sm:w-auto`}>
            Send complaint
          </button>
        </form>
      </Panel>
    </div>
  );
}
