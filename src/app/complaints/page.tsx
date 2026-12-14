import Link from "next/link";

// Temporary page: complaints will work once the database is connected.
export default function ComplaintsPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-background p-5">
      <div className="w-full max-w-md rounded-2xl bg-white p-8 text-center shadow-sm">
        <h1 className="text-2xl font-bold text-primary">Complaints</h1>
        <p className="mt-3 text-sm text-gray-500">
          This section is not available yet.
        </p>
        <Link
          href="/"
          className="mt-6 inline-block rounded-xl bg-primary px-5 py-2 text-sm font-semibold text-white"
        >
          Back to Dashboard
        </Link>
      </div>
    </main>
  );
}
