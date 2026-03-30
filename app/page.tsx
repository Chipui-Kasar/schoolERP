import { redirect } from "next/navigation";
import { getOptionalAuthenticatedProfile } from "@/lib/auth/session";

export default async function HomePage() {
  const session = await getOptionalAuthenticatedProfile();
  redirect(session ? "/dashboard" : "/login");
}
