import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex-1 grid place-items-center px-5">
      <div className="flex flex-col items-center gap-5 text-center max-w-[460px]">
        <span className="badge-accent text-micro-cap">404</span>
        <h1 className="text-display-lg" style={{ fontSize: 30 }}>This page doesn&apos;t exist</h1>
        <p className="text-body-md text-on-primary-mute">The link may be out of date. Your workspace is one click away.</p>
        <Link href="/brain" className="btn btn-ghost-accent">Go to dashboard</Link>
      </div>
    </main>
  );
}
