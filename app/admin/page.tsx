import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getAdminSession, hasAdminRole } from "@/lib/auth";

async function AdminRedirectInner(): Promise<React.ReactNode> {
  const session = await getAdminSession();
  if (hasAdminRole(session)) {
    redirect("/admin/dashboard");
  }
  redirect("/admin/login");
  return null;
}

export default function AdminIndexPage() {
  return (
    <Suspense
      fallback={
        <div className="admin-theme min-h-screen flex items-center justify-center bg-background text-xs text-muted-foreground">
          Checking admin session...
        </div>
      }
    >
      <AdminRedirectInner />
    </Suspense>
  );
}
