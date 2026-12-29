import { Link } from "react-router-dom";

export default function AuthShell({ children }) {
  return (
    <main className="flex min-h-dvh items-center justify-center bg-[var(--nex-bg)] px-4 py-6 font-sans text-[var(--nex-text)] sm:px-6 sm:py-8">
      <div className="w-full max-w-[440px]">
        <div className="mb-5 flex justify-center">
          <Link
            to="/"
            aria-label="NEXTRIDES home"
            className="text-2xl font-extrabold tracking-[-0.05em] text-[var(--nex-text)] transition-opacity hover:opacity-85"
          >
            NEXTRIDES<span className="text-[var(--nex-focus-ring)]">.</span>
          </Link>
        </div>

        <section className="rounded-2xl border border-[var(--nex-border)] bg-[var(--nex-surface)] p-5 shadow-[var(--nex-shadow)] sm:p-6">
          {children}
        </section>

        <p className="mt-4 text-center text-xs text-[var(--nex-text-muted)]">
          © {new Date().getFullYear()} NEXTRIDES. All rights reserved.
        </p>
      </div>
    </main>
  );
}
