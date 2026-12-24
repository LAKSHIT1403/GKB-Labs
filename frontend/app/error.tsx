"use client";

import { useEffect } from "react";
import Notice from "@/components/Notice";

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => console.error(error), [error]);
  return (
    <main className="flex-1 grid place-items-center px-5">
      <Notice title="Something went wrong" body="This page hit an unexpected problem. Trying again usually fixes it." onRetry={reset} />
    </main>
  );
}
