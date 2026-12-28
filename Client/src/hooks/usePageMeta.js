import { useEffect } from "react";

const setMetaTag = (attr, key, value) => {
  if (!value) return;
  let el = document.querySelector(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute("content", value);
};

export default function usePageMeta({ title, description }) {
  useEffect(() => {
    const fullTitle = title ? `${title} | NEXTRIDES` : "NEXTRIDES — Chauffeur-Driven Travel";
    document.title = fullTitle;

    if (description) {
      setMetaTag("name", "description", description);
      setMetaTag("property", "og:title", fullTitle);
      setMetaTag("property", "og:description", description);
    }

    const siteUrl = import.meta.env.VITE_SITE_URL;
    if (siteUrl) {
      const cleanBase = String(siteUrl).replace(/\/+$/, "");
      let canonical = document.querySelector('link[rel="canonical"]');
      if (!canonical) {
        canonical = document.createElement("link");
        canonical.setAttribute("rel", "canonical");
        document.head.appendChild(canonical);
      }
      canonical.setAttribute("href", `${cleanBase}${window.location.pathname}`);
    }
  }, [title, description]);
}
