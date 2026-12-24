/*
  Moves the page to a section and hands the keyboard over to it, so the next Tab
  continues there. The scroll is smooth only when neither the system nor the
  accessibility panel of the site asks for less motion.
*/
const wantsMotion = () =>
  !window.matchMedia("(prefers-reduced-motion: reduce)").matches &&
  !document.documentElement.classList.contains("a11yp-motion");

export const scrollBehavior = (): ScrollBehavior => (wantsMotion() ? "smooth" : "auto");

export const scrollToSection = (id: string, behavior = scrollBehavior()) => {
  const element = document.getElementById(id);
  if (!element) return;
  element.scrollIntoView({ behavior, block: "start" });
  if (!element.hasAttribute("tabindex")) element.setAttribute("tabindex", "-1");
  element.focus({ preventScroll: true });
};
