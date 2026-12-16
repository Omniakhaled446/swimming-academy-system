import { Waves } from "@/components/layout/Icons";
import LoginForm from "@/features/auth/components/LoginForm";

export default function LoginPage() {
  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-gradient-to-b from-white to-surface px-4 py-10">
      <Waves className="absolute inset-x-0 bottom-0 h-28" />
      <div className="relative z-10 w-full max-w-md">
        <LoginForm />
      </div>
    </main>
  );
}