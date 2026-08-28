"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useApp } from "@/lib/app-context";

export default function AuthGuard({
  requireAdmin = false,
  children,
}: {
  requireAdmin?: boolean;
  children: React.ReactNode;
}) {
  const { signedIn, hydrated, user } = useApp();
  const router = useRouter();

  useEffect(() => {
    if (!hydrated) return;
    if (!signedIn) {
      router.replace("/");
    } else if (requireAdmin && user?.role !== "admin") {
      router.replace("/brain");
    }
  }, [hydrated, signedIn, user, requireAdmin, router]);

  if (!hydrated || !signedIn || (requireAdmin && user?.role !== "admin")) return null;

  return <>{children}</>;
}
