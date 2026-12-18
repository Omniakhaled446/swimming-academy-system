import { redirect } from "next/navigation";

// Swimmers sign in and register on the shared /login and /register pages
// (Supabase accounts), like everyone else. This old page kept the swimmer in
// the browser only, and the proxy never let a signed-out visitor reach it, so
// it now just sends people to /login.
export default function SwimmerLoginPage() {
  redirect("/login");
}
