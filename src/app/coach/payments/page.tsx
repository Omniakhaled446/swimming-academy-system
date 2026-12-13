
export default function CoachPaymentsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-primary">My Payments</h1>
        <p className="mt-2 text-sm text-gray-500">
          View your payment information and financial records.
        </p>
      </div>

      <div className="rounded-2xl border border-gray-100 bg-white p-8 text-center shadow-sm">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 text-3xl">
          💳
        </div>

        <h2 className="mt-5 text-lg font-bold text-gray-800">
          Payment Information
        </h2>

        <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-gray-500">
          Your payment records and salary details will appear here once they
          are provided by the Admin.
        </p>

        <span className="mt-5 inline-block rounded-full bg-orange-50 px-4 py-2 text-xs font-semibold text-orange-700">
          Awaiting Admin Data
        </span>
      </div>
    </div>
  );
}
