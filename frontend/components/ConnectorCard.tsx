"use client";

import { useState } from "react";
import { Connector } from "@/lib/types";
import { useApp } from "@/lib/app-context";
import Button from "./Button";

const STATUS_LABEL: Record<Connector["status"], string> = {
  connected: "Connected",
  syncing: "Syncing",
  error: "Error",
  disconnected: "Disconnected",
};

const STATUS_DOT: Record<Connector["status"], string> = {
  connected: "bg-positive",
  syncing: "bg-on-primary thinking-dot",
  error: "bg-negative",
  disconnected: "bg-ink-mute",
};

function timeAgo(iso: string | null): string {
  if (!iso) return "Never";
  const diffMs = Date.now() - new Date(iso).getTime();
  const mins = Math.round(diffMs / 60000);
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.round(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.round(hrs / 24)}d ago`;
}

export default function ConnectorCard({ connector }: { connector: Connector }) {
  const { setConnectorStatus, showToast } = useApp();
  const [busy, setBusy] = useState(false);

  function reconnect() {
    setBusy(true);
    setConnectorStatus(connector.id, "syncing");
    setTimeout(() => {
      setConnectorStatus(connector.id, "connected");
      setBusy(false);
      showToast(`${connector.name} reconnected and syncing.`);
    }, 1400);
  }

  function disconnect() {
    setConnectorStatus(connector.id, "disconnected");
    showToast(`${connector.name} disconnected.`);
  }

  return (
    <div className="card-night-soft p-5 flex flex-col gap-4">
      <div className="flex items-start justify-between">
        <div>
          <span className="text-micro-cap text-on-primary-mute">Connector</span>
          <h3 className="text-body-lg font-semibold mt-1">{connector.name}</h3>
        </div>
        <div className="flex items-center gap-2">
          <span className={`w-2 h-2 rounded-full ${STATUS_DOT[connector.status]}`} />
          <span className="text-caption text-on-primary-mute">{STATUS_LABEL[connector.status]}</span>
        </div>
      </div>

      <dl className="grid grid-cols-2 gap-3 text-caption">
        <div>
          <dt className="text-ink-mute">Last synced</dt>
          <dd className="text-on-primary-mute mt-0.5">{timeAgo(connector.lastSynced)}</dd>
        </div>
        <div>
          <dt className="text-ink-mute">Items indexed</dt>
          <dd className="text-on-primary-mute mt-0.5">{connector.itemCount.toLocaleString()}</dd>
        </div>
      </dl>

      {connector.status === "error" && connector.errorMessage && (
        <p className="text-caption text-negative bg-negative/10 border border-negative/30 rounded-xs px-3 py-2">
          {connector.errorMessage}
        </p>
      )}

      <div className="flex gap-2">
        {connector.status === "disconnected" ? (
          <Button size="sm" variant="ghost-dark" onClick={reconnect} disabled={busy}>
            Connect
          </Button>
        ) : connector.status === "error" ? (
          <Button size="sm" variant="ghost-dark" onClick={reconnect} disabled={busy}>
            Reconnect
          </Button>
        ) : (
          <Button size="sm" variant="ghost-dark" onClick={disconnect} disabled={busy}>
            Disconnect
          </Button>
        )}
      </div>
    </div>
  );
}
