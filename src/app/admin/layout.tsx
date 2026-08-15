import { AuthProvider } from "@/lib/auth-context";
import { AdminGuard } from "@/components/admin/AdminGuard";

export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <AuthProvider>
      <AdminGuard>
        <div className="flex min-h-screen flex-1 flex-col bg-zinc-50">
          {children}
        </div>
      </AdminGuard>
    </AuthProvider>
  );
}
