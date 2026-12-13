import { redirect } from "next/navigation";

export default function SwimmersRedirect() {
  redirect("/swimmer/dashboard");
}