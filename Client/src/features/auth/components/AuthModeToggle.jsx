export default function AuthModeToggle({
  mode,
  onChange,
  className = "",
}) {
  const isLogin = mode === "login";

  return (
    <div
      role="tablist"
      aria-label="Authentication mode"
      className={`relative grid grid-cols-2 rounded-full border border-[var(--nex-border)] bg-[var(--nex-surface-elevated)] p-1 shadow-[inset_0_2px_5px_rgba(8,32,82,0.1)] dark:border-white/12 dark:bg-[#051024]/90 dark:shadow-[inset_0_2px_6px_rgba(0,0,0,0.5)] ${className}`}
    >
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute inset-y-1 left-1 w-[calc(50%-4px)] rounded-full bg-gradient-to-b from-[#0E2E6E] to-[#082052] shadow-[0_3px_10px_rgba(8,32,82,0.32),inset_0_1px_0_rgba(255,255,255,0.2)] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none dark:from-[#FDFBF7] dark:to-[#EDE3D3] dark:shadow-[0_3px_12px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.9)] ${
          isLogin ? "translate-x-0" : "translate-x-full"
        }`}
      />
      <button
        type="button"
        role="tab"
        aria-selected={isLogin}
        onClick={() => onChange("login")}
        className={`relative z-10 h-8 whitespace-nowrap rounded-full px-1.5 text-[9.5px] font-extrabold tracking-[0.05em] transition-colors duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--nex-focus-ring)] sm:h-9 sm:px-2 sm:text-[11px] sm:tracking-[0.12em] ${
          isLogin
            ? "text-[#F8F0E5] drop-shadow-[0_1px_1px_rgba(0,0,0,0.25)] dark:text-[#07152D] dark:drop-shadow-none"
            : "text-[var(--nex-text-muted)] hover:text-[var(--nex-text)]"
        }`}
      >
        LOGIN
      </button>
      <button
        type="button"
        role="tab"
        aria-selected={!isLogin}
        onClick={() => onChange("register")}
        className={`relative z-10 h-8 whitespace-nowrap rounded-full px-1.5 text-[9.5px] font-extrabold tracking-[0.05em] transition-colors duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--nex-focus-ring)] sm:h-9 sm:px-2 sm:text-[11px] sm:tracking-[0.12em] ${
          !isLogin
            ? "text-[#F8F0E5] drop-shadow-[0_1px_1px_rgba(0,0,0,0.25)] dark:text-[#07152D] dark:drop-shadow-none"
            : "text-[var(--nex-text-muted)] hover:text-[var(--nex-text)]"
        }`}
      >
        CREATE ACCOUNT
      </button>
    </div>
  );
}
