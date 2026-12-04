"use client";

import { useEffect } from "react";

/**
 * Keeps the documentation menu above the footer. The menu stays where it is while the page scrolls. Once the footer
 * enters the window, the menu gets as much shorter as the footer is tall (CSS variable --footer-overlap, used in
 * docs.css) so the footer never covers it. In a window too short for the whole menu, the menu moves up with the footer
 * instead (--footer-shift) rather than hiding its last items.
 */
export function SidebarAboveFooter() {
  useEffect(() => {
    const footer = document.querySelector("footer");
    const sidebar = document.querySelector<HTMLElement>(".nextra-sidebar");
    if (!footer || !sidebar) return;
    const root = document.documentElement;
    const scroller = sidebar.firstElementChild as HTMLElement | null;
    const bottom = sidebar.lastElementChild as HTMLElement | null;

    const update = () => {
      const navbar = parseFloat(getComputedStyle(sidebar).top) || 0; // where the menu sticks: below the navbar
      const overlap = Math.max(0, window.innerHeight - footer.getBoundingClientRect().top);
      // the height the whole menu needs: its items with their padding, plus the row with the collapse button
      const items = scroller ? Array.from(scroller.children).reduce((sum, c) => sum + (c as HTMLElement).offsetHeight, 0) + 32 : 0;
      const needed = items + (bottom && bottom !== scroller ? bottom.offsetHeight : 0);
      const room = window.innerHeight - navbar - overlap;
      const shift = Math.max(0, Math.min(overlap, needed - room));
      root.style.setProperty("--footer-overlap", `${Math.round(overlap - shift)}px`);
      root.style.setProperty("--footer-shift", `${Math.round(shift)}px`);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      root.style.removeProperty("--footer-overlap");
      root.style.removeProperty("--footer-shift");
    };
  }, []);
  return null;
}
