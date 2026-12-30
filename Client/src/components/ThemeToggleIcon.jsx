import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { FiMoon, FiSun } from "react-icons/fi";

const ACTIVE_GLOW = "drop-shadow(0 0 6px rgba(169, 197, 238, 0.55))";

export default function ThemeToggleIcon({ dark, size = 17 }) {
  const wrapRef = useRef(null);
  const sunRef = useRef(null);
  const moonRef = useRef(null);
  const tlRef = useRef(null);
  const hasMountedRef = useRef(false);

  useLayoutEffect(() => {
    const sunEl = sunRef.current;
    const moonEl = moonRef.current;
    if (!sunEl || !moonEl) return;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const incoming = dark ? sunEl : moonEl;
    const outgoing = dark ? moonEl : sunEl;

    tlRef.current?.kill();

    if (!hasMountedRef.current || prefersReduced) {
      hasMountedRef.current = true;
      gsap.set(incoming, {
        opacity: 1,
        scale: 1,
        rotation: 0,
        filter: ACTIVE_GLOW,
      });
      gsap.set(outgoing, {
        opacity: 0,
        scale: 0.6,
        rotation: dark ? 180 : -180,
        filter: "none",
      });
      return;
    }

    const ctx = gsap.context(() => {
      const tl = gsap.timeline();
      tlRef.current = tl;

      tl.to(
        outgoing,
        {
          opacity: 0,
          scale: 0.6,
          rotation: dark ? 180 : -180,
          filter: "none",
          duration: 0.26,
          ease: "power2.inOut",
          force3D: true,
        },
        0
      ).fromTo(
        incoming,
        {
          opacity: 0,
          scale: 0.6,
          rotation: dark ? -180 : 180,
          filter: "none",
        },
        {
          opacity: 1,
          scale: 1,
          rotation: 0,
          filter: ACTIVE_GLOW,
          duration: 0.36,
          ease: "power2.out",
          force3D: true,
        },
        0.1
      );
    }, wrapRef);

    return () => {
      tlRef.current?.kill();
      ctx.revert();
    };
  }, [dark]);

  return (
    <span
      ref={wrapRef}
      aria-hidden="true"
      className="relative inline-flex h-[18px] w-[18px] shrink-0 items-center justify-center"
    >
      <span
        ref={sunRef}
        className="absolute inset-0 flex items-center justify-center will-change-transform"
      >
        <FiSun size={size} />
      </span>
      <span
        ref={moonRef}
        className="absolute inset-0 flex items-center justify-center will-change-transform"
      >
        <FiMoon size={size} />
      </span>
    </span>
  );
}
