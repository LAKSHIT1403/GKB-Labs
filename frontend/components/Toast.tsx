"use client";

import { useApp } from "@/lib/app-context";

export default function ToastStack() {
  const { toasts } = useApp();

  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2 items-end" role="status" aria-live="polite">
      {toasts.map((t) => (
        <div
          key={t.id}
          className="bg-on-primary text-canvas-night text-body-md px-4 py-2.5 rounded-sm shadow-none animate-fade-up"
        >
          {t.message}
        </div>
      ))}
    </div>
  );
}
