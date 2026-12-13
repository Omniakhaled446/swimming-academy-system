
import { mockCoach } from "@/lib/coach/mockData";

const profileFields = [
  { label: "Full Name", value: mockCoach.name },
  { label: "Email", value: mockCoach.email },
  { label: "Phone", value: "Not provided" },
  { label: "Birthday", value: "Not provided" },
];

export default function CoachProfilePage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-primary">My Profile</h1>
        <p className="mt-2 text-sm text-gray-500">
          Coach account information.
        </p>
      </div>

      <div className="rounded-2xl bg-white p-6 shadow-sm">
        <div className="flex flex-col items-center gap-4 border-b border-gray-100 pb-7 sm:flex-row">
          <div className="flex h-20 w-20 items-center justify-center rounded-full bg-cyan-50 text-3xl">
            🏊
          </div>

          <div>
            <h2 className="text-xl font-bold text-gray-800">
              {mockCoach.name}
            </h2>
            <p className="mt-1 text-sm text-gray-500">Swimming Coach</p>
            <span className="mt-2 inline-block rounded-full bg-cyan-50 px-3 py-1 text-xs font-semibold text-cyan-700">
              Coach Account
            </span>
          </div>
        </div>

        <div className="grid gap-6 pt-7 sm:grid-cols-2">
          {profileFields.map((field) => (
            <div key={field.label}>
              <p className="mb-2 text-sm font-semibold text-gray-500">
                {field.label}
              </p>
              <div className="rounded-xl border border-gray-100 bg-gray-50 p-4 text-sm font-medium text-gray-800">
                {field.value}
              </div>
            </div>
          ))}
        </div>

        <p className="mt-7 text-xs text-gray-400">
          Profile fields and edit permissions should follow the final Admin / database rules.
        </p>
      </div>
    </div>
  );
}
