"use client";

import { useState } from "react";
import { useApp } from "@/lib/app-context";
import { timeAgo } from "@/lib/time";
import { Connector } from "@/lib/types";
import Button from "./Button";

const STATUS: Record<Connector["status"], { label: string; dot: string }> = {
  connected: { label: "Connected", dot: "bg-positive" },
  syncing: { label: "Syncing", dot: "bg-on-primary thinking-dot" },
  error: { label: "Needs attention", dot: "bg-negative" },
  disconnected: { label: "Disconnected", dot: "bg-ink-mute" },
};

export default function ConnectorCard({ connector, onChange }: { connector: Connector; onChange: () => void }) {
  const { setConnected } = useApp();
  const [busy, setBusy] = useState(false);
  const live = connector.status === "connected" || connector.status === "syncing";

  async function change() {
    setBusy(true);
    await setConnected(connector, !live);
    setBusy(false);
    onChange();
  }

  return (
    <div className="card-night-soft p-5 flex flex-col gap-4">
      <div className="flex items-start justify-between gap-3">
        <h3 className="text-body-lg font-semibold">{connector.name}</h3>
        <div className="flex items-center gap-2 pt-1">
          <span className={`w-2 h-2 rounded-full ${STATUS[connector.status].dot}`} aria-hidden />
          <span className="text-caption text-on-primary-mute">{STATUS[connector.status].label}</span>
        </div>
      </div>
      <dl className="grid grid-cols-2 gap-3 text-caption">
        <div>
          <dt className="text-ink-mute">Last synced</dt>
          <dd className="text-on-primary-mute mt-0.5">{timeAgo(connector.lastSynced)}</dd>
        </div>
        <div>
          <dt className="text-ink-mute">Documents</dt>
          <dd className="text-on-primary-mute mt-0.5">{connector.itemCount}</dd>
        </div>
      </dl>
      {connector.status === "error" && connector.errorMessage && (
        <p className="text-caption text-negative bg-negative/10 border border-negative/30 rounded-xs px-3 py-2">
          {connector.errorMessage}
        </p>
      )}
      <div className="mt-auto">
        <Button size="sm" onClick={change} disabled={busy}>
          {busy ? "Working" : live ? "Disconnect" : connector.status === "error" ? "Reconnect" : "Connect"}
        </Button>
      </div>
    </div>
  );
}
