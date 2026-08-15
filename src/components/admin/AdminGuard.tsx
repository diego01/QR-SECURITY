"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import { Loader2 } from "lucide-react";

const LOGIN_PATH = "/admin";
const DASHBOARD_PATH = "/admin/dashboard";

/**
 * Client-side route guard for the whole /admin subtree. /admin itself is the
 * login screen; everything else requires a signed-in Firebase Auth user.
 * Firestore security rules are the real enforcement boundary — this only
 * keeps the UI from flashing protected content or a login form to the wrong
 * audience.
 */
export function AdminGuard({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const isLoginPath = pathname === LOGIN_PATH;

  useEffect(() => {
    if (loading) return;
    if (!user && !isLoginPath) {
      router.replace(LOGIN_PATH);
    } else if (user && isLoginPath) {
      router.replace(DASHBOARD_PATH);
    }
  }, [loading, user, isLoginPath, router]);

  if (loading || (!user && !isLoginPath) || (user && isLoginPath)) {
    return (
      <div className="flex flex-1 items-center justify-center py-24">
        <Loader2 className="h-6 w-6 animate-spin text-zinc-400" aria-hidden="true" />
      </div>
    );
  }

  return <>{children}</>;
}
