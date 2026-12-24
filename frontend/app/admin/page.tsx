"use client";

import AuthGuard from "@/components/AuthGuard";
import AppShell from "@/components/AppShell";
import ConnectorCard from "@/components/ConnectorCard";
import Button from "@/components/Button";
import ActivityLogTable from "@/components/ActivityLogTable";
import LoadingState from "@/components/LoadingState";
import Notice from "@/components/Notice";
import { useCallback, useEffect, useState } from "react";
import { api, messageOf } from "@/lib/api";
import { useApp, useWorkspace } from "@/lib/app-context";
import { downloadFeedbackCsv } from "@/lib/csv";
import { timeAgo } from "@/lib/time";
import { AdminData } from "@/lib/types";

function AdminLoader() {
  const [data, setData] = useState<AdminData | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(
    () =>
      api<AdminData>("/api/admin")
        .then((d) => {
          setData(d);
          setError(null);
        })
        .catch((e) => setError(messageOf(e))),
    []
  );
  useEffect(() => {
    void load();
  }, [load]);

  if (data) return <AdminConsole data={data} reload={load} />;
  return (
    <main className="flex-1 grid place-items-center px-5">
      {error ? <Notice title="Can't load the admin console" body={error} onRetry={load} /> : <LoadingState label="Loading admin console" />}
    </main>
  );
}

function AdminConsole({ data, reload }: { data: AdminData; reload: () => Promise<void> }) {
  const { setViewAs, showToast } = useApp();
  const { user: me, viewAs, connectors, totalDocs } = useWorkspace();
  const { users, feedback, gaps, logs } = data;
  const preview = users.find((u) => u.email === viewAs.email);

  async function setViewAsEmail(email: string) {
    await setViewAs(email);
    await reload();
  }
  const helpfulCount = feedback.filter((f) => f.helpful).length;
  const helpfulRate = feedback.length ? Math.round((helpfulCount / feedback.length) * 100) : null;

  return (
    <main className="flex-1">
      <div className="mx-auto w-full max-w-[1200px] px-5 md:px-8 py-10 md:py-14 flex flex-col gap-14">
        <div className="flex flex-col gap-2">
          <span className="text-micro-cap text-on-primary-mute">Admin console</span>
          <h1 className="text-display-lg" style={{ fontSize: 32 }}>
            Pilot overview
          </h1>
          <p className="text-body-md text-on-primary-mute max-w-[640px]">
            Manage sources, check what each person can see, and review feedback and activity. Connections are simulated in this demo.
          </p>
        </div>

        <section className="flex flex-col gap-5">
          <div className="flex items-baseline justify-between">
            <h2 className="text-micro-cap text-on-primary-mute">Connectors</h2>
            <span className="text-caption text-ink-mute">{connectors.length} of 3 core sources</span>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {connectors.map((c) => (
              <ConnectorCard connector={c} key={c.id} onChange={reload} />
            ))}
          </div>
        </section>

        <section className="flex flex-col gap-5">
          <div className="flex items-baseline justify-between flex-wrap gap-3">
            <div>
              <h2 className="text-micro-cap text-on-primary-mute">Permission inheritance</h2>
              <p className="text-caption text-ink-mute mt-1">
                Preview the app as someone else. You only see documents that both of you can open.
              </p>
            </div>
          </div>
          <div className="card-night-soft p-5 flex flex-col sm:flex-row sm:items-center gap-4">
            <label className="flex flex-col gap-1.5 flex-1">
              <span className="text-micro-cap text-on-primary-mute">Viewing as</span>
              <select
                value={viewAs.email}
                onChange={(e) => setViewAsEmail(e.target.value)}
                className="bg-canvas-night border border-hairline-dark rounded-xs px-3 py-2.5 text-body-md text-on-primary focus:outline-none focus:border-on-primary"
              >
                {users.map((u) => (
                  <option key={u.id} value={u.email}>
                    {u.name} ({u.role}){u.email === me.email ? " — you" : ""}
                  </option>
                ))}
              </select>
            </label>
            <div className="text-caption text-ink-mute sm:text-right">
              Sees{" "}
              <span className="text-on-primary font-semibold">
                {preview?.visibleDocs ?? 0}
              </span>{" "}
              of {totalDocs} documents
            </div>
            {viewAs.email !== me.email && (
              <Button variant="ghost-dark" size="sm" onClick={() => setViewAsEmail(me.email)}>
                Reset to me
              </Button>
            )}
          </div>
        </section>

        <section className="flex flex-col gap-5">
          <div className="flex items-baseline justify-between">
            <h2 className="text-micro-cap text-on-primary-mute">Pilot users</h2>
            <span className="text-caption text-ink-mute">{users.length} users</span>
          </div>
          <div className="card-night-soft overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[640px]">
              <thead>
                <tr className="text-micro-cap text-on-primary-mute border-b border-hairline-dark">
                  <th className="px-5 py-3 font-normal">Name</th>
                  <th className="px-5 py-3 font-normal">Department</th>
                  <th className="px-5 py-3 font-normal">Email</th>
                  <th className="px-5 py-3 font-normal">Role</th>
                  <th className="px-5 py-3 font-normal">Last active</th>
                  <th className="px-5 py-3 font-normal" />
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id} className="border-b border-hairline-dark last:border-0">
                    <td className="px-5 py-3 text-body-md flex items-center gap-2.5">
                      <span className="w-7 h-7 rounded-full border border-hairline-dark flex items-center justify-center text-[11px] font-semibold shrink-0">
                        {u.avatarInitials}
                      </span>
                      <span>
                        {u.name}
                        <span className="block text-caption text-ink-mute">{u.title}</span>
                      </span>
                    </td>
                    <td className="px-5 py-3 text-body-md text-on-primary-mute">{u.department}</td>
                    <td className="px-5 py-3 text-body-md text-on-primary-mute">{u.email}</td>
                    <td className="px-5 py-3">
                      <span className="text-micro-cap text-on-primary-mute border border-hairline-dark rounded-full px-2.5 py-1">
                        {u.role}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-caption text-ink-mute">{timeAgo(u.lastActive)}</td>
                    <td className="px-5 py-3 text-right">
                      {viewAs.email === u.email ? (
                        <span className="text-micro-cap text-on-primary">Viewing</span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setViewAsEmail(u.email)}
                          className="text-micro-cap text-on-primary-mute hover:text-on-primary underline underline-offset-4"
                        >
                          View as
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="flex flex-col gap-5">
          <div>
            <h2 className="text-micro-cap text-on-primary-mute">Knowledge gaps</h2>
            <p className="text-caption text-ink-mute mt-1">
              Questions with no confident answer. These show what to document next.
            </p>
          </div>

          {gaps.length === 0 ? (
            <div className="card-night-soft p-6">
              <p className="text-body-md text-ink-mute">No knowledge gaps yet.</p>
            </div>
          ) : (
            <div className="card-night-soft overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[480px]">
                <thead>
                  <tr className="text-micro-cap text-on-primary-mute border-b border-hairline-dark">
                    <th className="px-5 py-3 font-normal">Question</th>
                    <th className="px-5 py-3 font-normal">Asked as</th>
                    <th className="px-5 py-3 font-normal">When</th>
                  </tr>
                </thead>
                <tbody>
                  {gaps.map((t) => (
                    <tr key={t.id} className="border-b border-hairline-dark last:border-0">
                      <td className="px-5 py-3 text-body-md max-w-[420px] break-words">{t.query}</td>
                      <td className="px-5 py-3 text-body-md text-on-primary-mute">{t.askedAsEmail}</td>
                      <td className="px-5 py-3 text-caption text-ink-mute whitespace-nowrap">
                        {new Date(t.timestamp).toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className="flex flex-col gap-5">
          <div className="flex items-baseline justify-between flex-wrap gap-3">
            <div>
              <h2 className="text-micro-cap text-on-primary-mute">Answer feedback</h2>
              <p className="text-caption text-ink-mute mt-1">
                {feedback.length} logged{" "}
                {helpfulRate !== null && <>· {helpfulRate}% thumbs-up</>}
              </p>
            </div>
            <Button
              size="sm"
              variant="ghost-dark"
              onClick={() => {
                downloadFeedbackCsv(feedback);
                showToast(`Exported ${feedback.length} feedback ${feedback.length === 1 ? "entry" : "entries"}.`);
              }}
              disabled={feedback.length === 0}
            >
              Export CSV
            </Button>
          </div>

          {feedback.length === 0 ? (
            <div className="card-night-soft p-6">
              <p className="text-body-md text-ink-mute">
                No feedback yet — thumbs up/down on an answer in{" "}
                <a href="/brain/ask" className="link-on-dark">
                  Ask GKB Brain
                </a>{" "}
                to see it logged here.
              </p>
            </div>
          ) : (
            <div className="card-night-soft overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[640px]">
                <thead>
                  <tr className="text-micro-cap text-on-primary-mute border-b border-hairline-dark">
                    <th className="px-5 py-3 font-normal">Question</th>
                    <th className="px-5 py-3 font-normal">Result</th>
                    <th className="px-5 py-3 font-normal">Comment</th>
                    <th className="px-5 py-3 font-normal">When</th>
                  </tr>
                </thead>
                <tbody>
                  {feedback.map((f) => (
                    <tr key={f.id} className="border-b border-hairline-dark last:border-0 align-top">
                      <td className="px-5 py-3 text-body-md max-w-[280px] break-words">{f.question}</td>
                      <td className="px-5 py-3">
                        <span
                          className={`text-micro-cap rounded-full px-2.5 py-1 border ${
                            f.helpful ? "border-positive text-positive" : "border-negative text-negative"
                          }`}
                        >
                          {f.helpful ? "Helpful" : "Not helpful"}
                        </span>
                      </td>
                      <td className="px-5 py-3 text-body-md text-on-primary-mute max-w-[240px] break-words">
                        {f.comment ?? "—"}
                      </td>
                      <td className="px-5 py-3 text-caption text-ink-mute whitespace-nowrap">
                        {new Date(f.timestamp).toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className="flex flex-col gap-5">
          <div>
            <h2 className="text-micro-cap text-on-primary-mute">Activity log</h2>
            <p className="text-caption text-ink-mute mt-1">Who did what, and when. Shows the latest {logs.length} entries.</p>
          </div>
          <ActivityLogTable logs={logs} />
        </section>
      </div>
    </main>
  );
}

export default function AdminPage() {
  return (
    <AuthGuard requireAdmin>
      <AppShell>
        <AdminLoader />
      </AppShell>
    </AuthGuard>
  );
}
