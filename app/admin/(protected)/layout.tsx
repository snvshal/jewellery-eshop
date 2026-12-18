import { Suspense } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getAdminSession, hasAdminRole } from "@/lib/auth";
import { AdminShell } from "@/components/admin/admin-shell";

async function ProtectedAdminGate({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getAdminSession();
  if (!hasAdminRole(session)) {
    redirect("/admin/login");
  }
  const cookieStore = await cookies();
  const initialColorMode =
    cookieStore.get("rl_admin_color_mode")?.value === "dark" ? "dark" : "light";

  return (
    <AdminShell session={session} initialColorMode={initialColorMode}>
      {children}
    </AdminShell>
  );
}

export default function ProtectedAdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense
      fallback={
        <div className="admin-theme min-h-screen flex items-center justify-center bg-background text-xs text-muted-foreground">
          Loading admin console...
        </div>
      }
    >
      <ProtectedAdminGate>{children}</ProtectedAdminGate>
    </Suspense>
  );
}
