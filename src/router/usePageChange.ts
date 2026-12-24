/*
  Runs after every change of the address: it updates the title, the description and
  the canonical link, then moves the page. Addresses such as /#about lead to a
  section, others to the top. After "Back" and "Forward" the browser restores the
  position by itself.
*/
import { useEffect, useRef } from "react";
import { useHistory, useLocation } from "react-router-dom";
import { scrollToSection } from "../common/utils/scroll";
import routesMeta from "../routes-meta.json";

export const usePageChange = () => {
  const history = useHistory();
  const location = useLocation();
  const firstPage = useRef(true);

  useEffect(() => {
    const path = location.pathname.replace(/\/?$/, "/");
    const route = routesMeta.find((item) => item.path === path);
    document.title = route ? route.title : "Page Not Found | DevPulse Tech Blog";
    if (!route) return;
    document
      .querySelector('meta[name="description"]')
      ?.setAttribute("content", route.description);
    document
      .querySelector('link[rel="canonical"]')
      ?.setAttribute("href", `https://devtechblog.dawidolko.pl${path}`);
  }, [location.pathname]);

  useEffect(() => {
    const first = firstPage.current;
    firstPage.current = false;
    if (!first && history.action === "POP") return;
    if (location.hash) scrollToSection(location.hash.slice(1), first ? "auto" : undefined);
    else if (!first) {
      window.scrollTo(0, 0);
      document.getElementById("main-content")?.focus({ preventScroll: true });
    }
  }, [history, location]);
};
