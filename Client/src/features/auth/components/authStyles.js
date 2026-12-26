export const authLabelClass =
  "mb-1.5 block text-xs font-semibold text-[#F8F0E5]/90";

export const authIconClass =
  "pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-white/45";

export const authToggleButtonClass =
  "absolute right-3 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-white/50 transition-colors hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#80AFFF]";

export const authInputClass = (hasError) =>
  `h-11 w-full rounded-xl border bg-[#06132F] pl-10 pr-4 text-sm font-medium text-white outline-none transition-colors placeholder:text-white/40 focus:ring-2 disabled:cursor-not-allowed disabled:opacity-55 ${
    hasError
      ? "border-red-400/75 focus:border-red-300 focus:ring-red-400/20"
      : "border-white/15 focus:border-[#80AFFF] focus:ring-[#80AFFF]/20"
  }`;

export const authPrimaryButtonClass =
  "flex h-11 w-full items-center justify-center rounded-xl bg-[#F8F0E5] px-4 text-xs font-extrabold tracking-[0.1em] text-[#082052] transition-colors hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#80AFFF] disabled:cursor-not-allowed disabled:opacity-55";

export const authLinkClass =
  "font-semibold text-[#80AFFF] transition-colors hover:text-white";

export const authErrorClass = "mt-1.5 text-xs font-medium text-red-300";

export function resolveRedirectPath(requestedPath) {
  if (typeof requestedPath === "string") {
    return requestedPath;
  }

  if (requestedPath?.pathname) {
    return `${requestedPath.pathname}${requestedPath.search || ""}${requestedPath.hash || ""}`;
  }

  return "/";
}
