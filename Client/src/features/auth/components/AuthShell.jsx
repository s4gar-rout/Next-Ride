import { Link } from "react-router-dom";

export default function AuthShell({ children }) {
  return (
    <main className="flex min-h-dvh items-center justify-center bg-[#06132F] px-4 py-10 font-sans text-white sm:px-6">
      <div className="w-full max-w-[440px]">
        <div className="mb-7 flex justify-center">
          <Link
            to="/"
            aria-label="NEXTRIDE home"
            className="text-2xl font-extrabold tracking-[-0.05em] text-[#F8F0E5] transition-opacity hover:opacity-85"
          >
            NEXTRIDE<span className="text-[#80AFFF]">.</span>
          </Link>
        </div>

        <section className="rounded-2xl border border-white/15 bg-[#082052] p-6 shadow-[0_24px_60px_rgba(0,0,0,0.3)] sm:p-8">
          {children}
        </section>

        <p className="mt-6 text-center text-xs text-white/50">
          © {new Date().getFullYear()} NEXTRIDE. All rights reserved.
        </p>
      </div>
    </main>
  );
}
