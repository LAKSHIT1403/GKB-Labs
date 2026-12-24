"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useApp } from "@/lib/app-context";
import LoadingState from "./LoadingState";
import Notice from "./Notice";

/** Decides what to render. The API enforces access itself, so this is convenience, not security. */
export default function AuthGuard({ requireAdmin = false, children }: { requireAdmin?: boolean; children: React.ReactNode }) {
  const { boot, bootError, refresh } = useApp();
  const router = useRouter();
  const redirect = !boot ? null : !boot.user ? "/" : requireAdmin && boot.user.role !== "admin" ? "/brain" : null;

  useEffect(() => {
    if (redirect) router.replace(redirect);
  }, [redirect, router]);

  if (!boot && bootError) {
    return (
      <main className="flex-1 grid place-items-center px-5">
        <Notice title="Can't load your workspace" body={bootError} onRetry={refresh} />
      </main>
    );
  }
  if (!boot || redirect) {
    return (
      <main className="flex-1 grid place-items-center">
        <LoadingState label="Loading your workspace" />
      </main>
    );
  }
  return <>{children}</>;
}
