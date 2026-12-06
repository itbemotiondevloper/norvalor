import type React from "react";

export function scrollToSection(id: string) {
  if (typeof window === "undefined") return;
  const el = document.getElementById(id);
  if (!el) return;

  const startY = window.scrollY;
  const offset = id === "contact" ? 20 : 88;
  const getTargetY = () => Math.max(0, el.getBoundingClientRect().top + window.scrollY - offset);

  const duration = 700;
  const startTime = performance.now();

  const easeInOutCubic = (t: number) =>
    t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

  const step = (now: number) => {
    const elapsed = now - startTime;
    const progress = Math.min(1, elapsed / duration);
    const targetY = getTargetY();
    const nextY = startY + (targetY - startY) * easeInOutCubic(progress);

    window.scrollTo({ top: nextY, behavior: "instant" as ScrollBehavior });

    if (progress < 1) {
      requestAnimationFrame(step);
    } else {
      window.scrollTo({ top: getTargetY(), behavior: "instant" as ScrollBehavior });
      window.history.replaceState(null, "", `#${id}`);
    }
  };

  requestAnimationFrame(step);
}

export function handleSectionLinkClick(
  e: React.MouseEvent<HTMLAnchorElement>,
  id: string
) {
  if (typeof window === "undefined") return;
  const el = document.getElementById(id);
  if (el) {
    e.preventDefault();
    scrollToSection(id);
  }
}
