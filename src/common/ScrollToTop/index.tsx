import { useEffect, useState } from "react";
import { SvgIcon } from "../SvgIcon";
import { scrollBehavior } from "../utils/scroll";
import { ScrollUpButton } from "./styles";

const ScrollToTop = () => {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const update = () => setShow(window.scrollY > 350);
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  return (
    <ScrollUpButton
      type="button"
      aria-label="Back to top"
      onClick={() => window.scrollTo({ top: 0, behavior: scrollBehavior() })}
      $show={show}
    >
      <SvgIcon src="scroll-top.svg" width="20px" height="20px" />
    </ScrollUpButton>
  );
};

export default ScrollToTop;
