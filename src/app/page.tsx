import DataTable, { type Column } from "@/components/shared/DataTable";
import PageHeader from "@/components/shared/pageHeader";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Cars";
import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";
import StatusBadge from "@/components/ui/statusBadge";
import Textarea from "@/components/ui/Textarea";


type Swimmer = {
  id: number;
  name: string;
  level: string;
  status: "active" | "expired" | "pending";
};

export default function Home() {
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
  return (
    <main className="min-h-screen bg-background p-8">
      <h1 className="mb-8 text-2xl font-bold text-primary">
        Shared Components Test
      </h1>

      <div className="flex flex-wrap gap-4">
        <Button>Primary Button</Button>

        <Button variant="secondary">
          Secondary Button
        </Button>

        <Button variant="outline">
          Outline Button
        </Button>

        <Button variant="danger">
          Delete
        </Button>

        <Button size="lg">
          Large Button
        </Button>

        <Button loading>
          Save
        </Button>
      </div>
      <div className="mt-8 max-w-md space-y-5">
  <Input
    label="اسم السباح"
    placeholder="أدخل اسم السباح"
  />

  <Input
    label="رقم الموبايل"
    type="tel"
    placeholder="01xxxxxxxxx"
    helperText="أدخل رقم موبايل صحيح"
  />

  <Input
    label="البريد الإلكتروني"
    type="email"
    placeholder="example@email.com"
    error="البريد الإلكتروني غير صحيح"
  />
</div>
<div className="mt-8 flex flex-wrap gap-3">
  <StatusBadge status="active" />
  <StatusBadge status="expired" />
  <StatusBadge status="pending" />
  <StatusBadge status="completed" />
  <StatusBadge status="cancelled" />
</div>
<div className="mt-6 max-w-md">
  <Select
    label="Swimming Level"
    name="level"
    options={[
      { label: "Beginner", value: "beginner" },
      { label: "Intermediate", value: "intermediate" },
      { label: "Advanced", value: "advanced" },
    ]}
    helperText="Choose the swimmer's level"
  />
</div>
<div className="mt-6 max-w-md">
  <Textarea
    label="Complaint Details"
    name="complaint"
    placeholder="Write your complaint here..."
    rows={4}
    helperText="Please describe your issue clearly."
  />
</div>
<div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
  <Card
    title="Total Swimmers"
    description="All registered swimmers"
  >
    <p className="text-3xl font-bold text-primary">120</p>
    <p className="mt-2 text-sm text-green-600">
      +12 this month
    </p>
  </Card>

  <Card
    title="Active Subscriptions"
    description="Currently active subscriptions"
  >
    <p className="text-3xl font-bold text-primary">95</p>
    <p className="mt-2 text-sm text-gray-500">
      Updated today
    </p>
  </Card>
</div>
<div className="mt-8">
  <PageHeader
    title="Swimmers Management"
    description="Manage all registered swimmers in your academy."
    action={
      <Button variant="primary">
        + Add Swimmer
      </Button>
    }
  />
</div>
<div className="mt-8">
  <DataTable
    columns={columns}
    data={swimmers}
    emptyMessage="No swimmers found"
  />
</div>
    </main>
  );
}