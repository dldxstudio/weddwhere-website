// Runs before the page draws: turns on scroll effects unless the visitor prefers reduced motion.
if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches && "IntersectionObserver" in window) {
  document.documentElement.classList.add("motion");
}
