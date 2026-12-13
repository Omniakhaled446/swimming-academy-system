"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Input from "@/components/ui/Input";
import Button from "@/components/ui/Button";
import { loginCoach } from "@/lib/coach/session";

export default function CoachLoginPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  function handleLogin(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const cleanName = name.trim().replace(/\s+/g, " ");

    if (!/^[A-Za-z]+( [A-Za-z]+)+$/.test(cleanName)) {
      setError("Please enter your first and last name in English.");
      return;
    }

    if (!password) {
      setError("Please enter your password.");
      return;
    }

    // Any password is accepted for now (no database yet).
    loginCoach(cleanName);

    setName("");
    setPassword("");
    setError("");
    router.push("/coach");
  }

  return (
    <main
      dir="ltr"
      className="flex min-h-screen items-center justify-center bg-background p-5"
    >
      <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-sm">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-surface text-3xl">
            🏊
          </div>

          <h1 className="text-2xl font-bold text-primary">Coach Login</h1>

          <p className="mt-2 text-sm text-gray-400">
            Sign in to manage your training sessions
          </p>
        </div>

        <form onSubmit={handleLogin} className="space-y-5" noValidate>
          <Input
            label="Coach Name"
            name="coachName"
            placeholder="Ahmed Mohamed"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />

          <Input
            label="Password"
            name="password"
            type="password"
            placeholder="Password from administration"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          {error && <p className="text-sm text-danger">{error}</p>}

          <Button type="submit" className="w-full">
            Login
          </Button>
        </form>
      </div>
    </main>
  );
}
