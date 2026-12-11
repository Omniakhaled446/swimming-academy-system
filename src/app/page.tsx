export default function Home() {
  return (
    <main className="min-h-screen bg-background p-6">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-primary">
            Swimming Academy
          </h1>
          <p className="mt-2 text-secondary">
            نظام إدارة أكاديمية السباحة
          </p>
        </div>

        <div className="rounded-xl bg-surface px-4 py-2 text-accent font-semibold">
          Ocean Blue
        </div>
      </header>

      <section className="mt-10">
        <h2 className="text-xl font-bold text-primary">
          أهلاً بيك في لوحة التحكم
        </h2>

        <p className="mt-2 text-gray-500">
          Manage your swimming academy بسهولة.
        </p>
      </section>

      <section className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div className="rounded-2xl bg-white p-6 shadow-sm">
          <p className="text-secondary">إجمالي السباحين</p>
          <h3 className="mt-3 text-3xl font-bold text-primary">120</h3>
        </div>

        <div className="rounded-2xl bg-white p-6 shadow-sm">
          <p className="text-secondary">المدربين</p>
          <h3 className="mt-3 text-3xl font-bold text-primary">8</h3>
        </div>

        <div className="rounded-2xl bg-white p-6 shadow-sm">
          <p className="text-secondary">الاشتراكات النشطة</p>
          <h3 className="mt-3 text-3xl font-bold text-primary">95</h3>
        </div>
      </section>
    </main>
  );
}