import DashboardLayout from "@/components/layout/DashboardLayout";
import DataTable, { Column } from "@/components/shared/DataTable";
import PageHeader from "@/components/shared/pageHeader";
import Card from "@/components/ui/Cars";
import StatusBadge from "@/components/ui/statusBadge";


type Swimmer = {
  id: number;
  name: string;
  level: string;
  status: "active" | "expired" | "pending";
};

const adminMenu = [
  { label: "Dashboard", href: "/", icon: "🏠" },
  { label: "Swimmers", href: "/swimmers", icon: "🏊" },
  // Linked to the Coach Portal (src/app/coach). If the Admin later builds a
  // coaches management page at "/coaches", move this link back to it.
  { label: "Coaches", href: "/coach", icon: "👨‍🏫" },
  { label: "Subscriptions", href: "/subscriptions", icon: "📋" },
  { label: "Training Schedule", href: "/schedule", icon: "📅" },
  { label: "Complaints", href: "/complaints", icon: "💬" },
  { label: "Payments", href: "/payments", icon: "💳" },
  { label: "Settings", href: "/settings", icon: "⚙️" },
];

const swimmers: Swimmer[] = [
  {
    id: 1,
    name: "Ahmed Mohamed",
    level: "Beginner",
    status: "active",
  },
  {
    id: 2,
    name: "Sara Ali",
    level: "Intermediate",
    status: "expired",
  },
  {
    id: 3,
    name: "Omar Hassan",
    level: "Advanced",
    status: "pending",
  },
];

const columns: Column<Swimmer>[] = [
  { key: "id", header: "ID" },
  { key: "name", header: "Swimmer Name" },
  { key: "level", header: "Level" },
  {
    key: "status",
    header: "Subscription Status",
    render: (_value, row) => (
      <StatusBadge status={row.status} />
    ),
  },
];

export default function Home() {
  return (
    <DashboardLayout
      userName="Admin User"
      role="Administrator"
      menuItems={adminMenu}
    >
      <div className="space-y-8">
        <PageHeader
          title="Dashboard Overview"
          description="Welcome back! Here's what's happening in your academy."
        />

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
          <Card title="Total Swimmers">
            <p className="text-3xl font-bold text-primary">120</p>
            <p className="mt-2 text-sm text-green-600">
              Registered swimmers
            </p>
          </Card>

          <Card title="Total Coaches">
            <p className="text-3xl font-bold text-primary">8</p>
            <p className="mt-2 text-sm text-gray-500">
              Active coaches
            </p>
          </Card>

          <Card title="Active Subscriptions">
            <p className="text-3xl font-bold text-primary">95</p>
            <p className="mt-2 text-sm text-green-600">
              Currently active
            </p>
          </Card>

          <Card title="Expired Subscriptions">
            <p className="text-3xl font-bold text-primary">25</p>
            <p className="mt-2 text-sm text-red-500">
              Need attention
            </p>
          </Card>
        </div>

        <section>
          <PageHeader
            title="Recent Swimmers"
            description="Overview of recently registered swimmers."
          />

          <DataTable
            columns={columns}
            data={swimmers}
            emptyMessage="No swimmers found"
          />
        </section>
      </div>
    </DashboardLayout>
  );
}