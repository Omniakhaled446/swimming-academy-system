"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Input from "@/components/ui/Input";
import Button from "@/components/ui/Button";
import {
  saveProfile,
  useCurrentCoach,
  StoredCoach,
} from "@/lib/coach/session";

export default function CoachProfilePage() {
  const coach = useCurrentCoach();

  if (!coach) return null;

  return <ProfileForm key={coach.key} coach={coach} />;
}

function ProfileForm({ coach }: { coach: StoredCoach }) {
  const router = useRouter();
  const [form, setForm] = useState({
    fullName: coach.fullName,
    email: coach.email,
    phone: coach.phone,
    birthday: coach.birthday,
  });
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);

  function update(field: keyof typeof form, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }));
    setSaved(false);
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const profile = {
      fullName: form.fullName.trim().replace(/\s+/g, " "),
      email: form.email.trim(),
      phone: form.phone.trim(),
      birthday: form.birthday,
    };

    if (!/^[A-Za-z]+( [A-Za-z]+)+$/.test(profile.fullName)) {
      setError("Please enter your full name in English.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(profile.email)) {
      setError("Please enter a valid email address.");
      return;
    }

    if (!/^\+?[0-9]{8,15}$/.test(profile.phone)) {
      setError("Please enter a valid phone number (digits only).");
      return;
    }

    if (!profile.birthday) {
      setError("Please enter your birthday.");
      return;
    }

    const firstTime = !coach.completed;

    setError("");
    saveProfile(coach.key, profile);

    if (firstTime) {
      router.push("/coach");
    } else {
      setSaved(true);
    }
  }

  return (
    <div dir="ltr" className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-primary">My Profile</h1>
        <p className="mt-2 text-sm text-gray-500">Coach account information.</p>
      </div>

      {!coach.completed && (
        <div className="rounded-xl border border-blue-100 bg-blue-50 p-4 text-sm text-blue-800">
          Please complete your information in English.
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        noValidate
        className="space-y-5 rounded-2xl bg-white p-6 shadow-sm"
      >
        <div className="grid gap-5 sm:grid-cols-2">
          <Input
            label="Full Name"
            name="fullName"
            value={form.fullName}
            onChange={(e) => update("fullName", e.target.value)}
          />
          <Input
            label="Email"
            name="email"
            type="email"
            placeholder="coach@example.com"
            value={form.email}
            onChange={(e) => update("email", e.target.value)}
          />
          <Input
            label="Phone"
            name="phone"
            type="tel"
            placeholder="01000000000"
            value={form.phone}
            onChange={(e) => update("phone", e.target.value)}
          />
          <Input
            label="Birthday"
            name="birthday"
            type="date"
            value={form.birthday}
            onChange={(e) => update("birthday", e.target.value)}
          />
        </div>

        {error && <p className="text-sm text-danger">{error}</p>}
        {saved && (
          <p className="rounded-xl bg-green-50 p-4 text-sm text-green-700">
            Your information has been saved.
          </p>
        )}

        <Button type="submit">Save</Button>
      </form>
    </div>
  );
}
