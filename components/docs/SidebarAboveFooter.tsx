"use client";

import { useEffect } from "react";

/**
 * Keeps the documentation menu above the footer. The menu stays where it is while the page scrolls; once the footer
 * enters the window, the menu is made as much shorter as the footer is tall (CSS variable --footer-overlap, used in
 * docs.css), so the footer never covers its last items or the collapse button.
 */
export function SidebarAboveFooter() {
  useEffect(() => {
    const footer = document.querySelector("footer");
    if (!footer) return;
    const root = document.documentElement;
    const update = () => {
      const overlap = Math.max(0, window.innerHeight - footer.getBoundingClientRect().top);
      root.style.setProperty("--footer-overlap", `${Math.round(overlap)}px`);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      root.style.removeProperty("--footer-overlap");
    };
  }, []);
  return null;
}
