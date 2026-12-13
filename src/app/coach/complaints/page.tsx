
"use client";

import { useState } from "react";

export default function CoachComplaintsPage() {
  const [subject, setSubject] = useState("");
  const [details, setDetails] = useState("");
  const [submitted, setSubmitted] = useState(false);

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!subject.trim() || !details.trim()) return;

    setSubmitted(true);
    setSubject("");
    setDetails("");
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-primary">
          Submit a Complaint
        </h1>
        <p className="mt-2 text-sm text-gray-500">
          Describe the issue clearly. The complaint will be sent to Admin.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-6 rounded-2xl bg-white p-6 shadow-sm"
      >
        <div>
          <label className="mb-2 block text-sm font-semibold text-gray-700">
            Complaint Subject
          </label>
          <input
            required
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="Write a short subject..."
            className="w-full rounded-xl border border-gray-200 p-4 text-sm outline-none focus:border-primary"
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-semibold text-gray-700">
            Complaint Details
          </label>
          <textarea
            required
            rows={7}
            value={details}
            onChange={(e) => setDetails(e.target.value)}
            placeholder="Write your complaint here..."
            className="w-full resize-y rounded-xl border border-gray-200 p-4 text-sm outline-none focus:border-primary"
          />
        </div>

        <button
          type="submit"
          className="rounded-xl bg-primary px-7 py-3 text-sm font-semibold text-white hover:opacity-90"
        >
          Submit Complaint
        </button>

        {submitted && (
          <p className="rounded-xl bg-green-50 p-4 text-sm text-green-700">
            Your complaint has been submitted successfully.
          </p>
        )}
      </form>

      <p className="text-xs text-gray-400">
        The submitted complaint should be associated with the authenticated coach account.
        Admin contact details are not shown until the team confirms the communication process.
      </p>
    </div>
  );
}
