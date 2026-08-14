import { redirect } from "next/navigation";
import { getSession, homeForRole } from "@/lib/auth";

/** Legacy path — send users to their role home. */
export default async function DashboardRedirect() {
  const session = await getSession();
  if (!session) redirect("/login");
  redirect(homeForRole(session.role));
}
