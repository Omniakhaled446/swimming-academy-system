import { redirect } from "next/navigation";

// Coaches sign in on the shared /login page with their account (email and
// password) like everyone else. This old page signed in by name alone and kept
// the coach in the browser, so it now just sends people to /login.
export default function CoachLoginPage() {
  redirect("/login");
}
