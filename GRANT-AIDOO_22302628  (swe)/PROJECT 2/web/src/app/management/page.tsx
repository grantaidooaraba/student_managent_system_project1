import { redirect } from "next/navigation";

/** Legacy path → /admin */
export default function ManagementRedirect() {
  redirect("/admin");
}
