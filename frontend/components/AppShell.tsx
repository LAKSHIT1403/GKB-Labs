"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { useApp, useWorkspace } from "@/lib/app-context";
import Button from "./Button";
import ToastStack from "./Toast";
import ThemeToggle from "./ThemeToggle";
import CommandPalette from "./CommandPalette";

function NavLink({ href, label, onClick }: { href: string; label: string; onClick?: () => void }) {
  const pathname = usePathname();
  const active = pathname === href || (href !== "/brain" && pathname.startsWith(`${href}/`));
  return (
    <Link
      href={href}
      onClick={onClick}
      aria-current={active ? "page" : undefined}
      className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xs text-body-md transition-colors ${
        active ? "bg-on-primary text-canvas-night" : "text-on-primary-mute hover:bg-canvas-night-soft hover:text-on-primary"
      }`}
    >
      {label}
    </Link>
  );
}

function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  const { signOut, setPaletteOpen } = useApp();
  const { user, savedTurns, mode } = useWorkspace();

  return (
    <div className="flex flex-col h-full w-full">
      <div className="px-4 py-6">
        <Link href="/brain" onClick={onNavigate} className="text-button-cap tracking-[1.5px]">
          GKB&nbsp;BRAIN
        </Link>
      </div>

      <div className="px-3 mb-4">
        <button
          type="button"
          onClick={() => setPaletteOpen(true)}
          className="w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xs border border-hairline-dark text-caption text-ink-mute hover:border-accent hover:text-accent transition-colors"
        >
          <span className="flex items-center gap-2">
            <span aria-hidden>⌕</span>
            Search…
          </span>
          <kbd className="text-caption border border-hairline-dark rounded-xs px-1.5">Ctrl K</kbd>
        </button>
      </div>

      <nav className="flex-1 px-3 flex flex-col gap-6 overflow-y-auto">
        <div className="flex flex-col gap-1">
          <span className="text-micro-cap text-ink-mute px-3 mb-1">Workspace</span>
          <NavLink href="/brain" label="Dashboard" onClick={onNavigate} />
          <NavLink href="/brain/ask" label="Ask GKB Brain" onClick={onNavigate} />
          <NavLink href="/brain/documents" label="Documents" onClick={onNavigate} />
          <NavLink href="/brain/saved" label={`Saved${savedTurns.length ? ` (${savedTurns.length})` : ""}`} onClick={onNavigate} />
          <NavLink href="/brain/history" label="Query history" onClick={onNavigate} />
        </div>

        {user.role === "admin" && (
          <div className="flex flex-col gap-1">
            <span className="text-micro-cap text-ink-mute px-3 mb-1">Admin</span>
            <NavLink href="/admin" label="Admin console" onClick={onNavigate} />
          </div>
        )}
      </nav>

      <div className="px-3 py-4 border-t border-hairline-dark flex flex-col gap-3">
        <p className="px-1 flex items-center gap-2 text-caption text-ink-mute" title={mode === "demo" ? "Add your Supabase key to keep changes after a restart" : "Data is stored in Supabase"}>
          <span className={`w-2 h-2 rounded-full ${mode === "demo" ? "bg-warm" : "bg-positive"}`} aria-hidden />
          {mode === "demo" ? "Demo storage (resets)" : "Supabase connected"}
        </p>
        <ThemeToggle />
        <div className="flex items-center gap-2.5 px-1">
          <span className="w-8 h-8 shrink-0 rounded-full border border-hairline-dark flex items-center justify-center text-[11px] font-semibold">
            {user.avatarInitials}
          </span>
          <div className="min-w-0">
            <p className="text-body-md text-on-primary truncate">{user.name}</p>
            <p className="text-caption text-ink-mute truncate">{user.email}</p>
          </div>
        </div>
        <Button
          variant="ghost-dark"
          size="sm"
          className="w-full"
          onClick={signOut}
        >
          Sign out
        </Button>
      </div>
    </div>
  );
}

export default function AppShell({ children }: { children: React.ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="flex-1 flex min-h-[100svh]">
      {/* Desktop sidebar */}
      <aside className="hidden md:flex md:w-64 shrink-0 sticky top-0 h-[100svh] border-r border-hairline-dark bg-canvas-night">
        <SidebarContent />
      </aside>

      {/* Mobile top bar */}
      <div className="md:hidden fixed top-0 inset-x-0 z-40 h-14 flex items-center justify-between px-4 border-b border-hairline-dark bg-canvas-night/95 backdrop-blur">
        <Link href="/brain" className="text-button-cap tracking-[1.5px]">
          GKB&nbsp;BRAIN
        </Link>
        <button
          type="button"
          aria-label="Open menu"
          onClick={() => setMobileOpen(true)}
          className="w-9 h-9 flex flex-col items-center justify-center gap-1.5 border border-hairline-dark rounded-xs"
        >
          <span className="w-4 h-px bg-on-primary" />
          <span className="w-4 h-px bg-on-primary" />
        </button>
      </div>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="md:hidden fixed inset-0 z-50 flex">
          <div className="absolute inset-0 bg-canvas-night/80" onClick={() => setMobileOpen(false)} aria-hidden />
          <div className="relative w-72 max-w-[80vw] bg-canvas-night border-r border-hairline-dark animate-fade-up">
            <button
              type="button"
              aria-label="Close menu"
              onClick={() => setMobileOpen(false)}
              className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center border border-hairline-dark rounded-full text-body-md"
            >
              ×
            </button>
            <SidebarContent onNavigate={() => setMobileOpen(false)} />
          </div>
        </div>
      )}

      <div className="flex-1 flex flex-col pt-14 md:pt-0 min-w-0">{children}</div>
      <ToastStack />
      <CommandPalette />
    </div>
  );
}
