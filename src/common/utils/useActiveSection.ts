/*
  Names the section of the home page that the reader is looking at: the last one
  whose top has passed the upper third of the window. Other pages have no sections
  and get undefined.
*/
import { useEffect, useState } from "react";

const sections = ["intro", "articles", "about", "mission", "product", "contact"];

export const useActiveSection = (pathname: string) => {
  const [active, setActive] = useState<string>();

  useEffect(() => {
    const update = () => {
      const line = window.innerHeight / 3;
      const atEnd =
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
      const passed = sections.filter((id) => {
        const element = document.getElementById(id);
        return element && (atEnd || element.getBoundingClientRect().top <= line);
      });
      setActive(passed[passed.length - 1]);
    };

    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [pathname]);

  return active;
};
