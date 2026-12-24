/*
  The bar stays at the top, so the marked link shows where the reader is. On
  phones the links move to a modal dialog: the browser keeps the focus inside it,
  closes it with Escape and gives the focus back to the menu button.

  The accessibility panel comes from public/a11y and has no API. The menu clicks
  its button, and only after its own click is over, because the panel closes on
  every click outside of it. On closing, the panel focuses that button, which stands
  at the end of the page on phones, so this one time the focus goes to the menu
  button instead and the reader keeps the place.
*/
import { useEffect, useRef } from "react";
import { withTranslation, TFunction } from "react-i18next";
import { useLocation } from "react-router-dom";
import NavSupport, { NavSupportMenu } from "../Support/NavSupport";
import { SvgIcon } from "../../common/SvgIcon";
import { ButtonLink } from "../../common/Button";
import { useActiveSection } from "../../common/utils/useActiveSection";
import {
  HeaderSection,
  Bar,
  LogoContainer,
  DesktopNav,
  NavLink,
  IconButton,
  MenuDialog,
  MenuHead,
  MenuTitle,
  MenuNav,
  SettingsButton,
} from "./styles";

const links = [
  { id: "articles", label: "Articles" },
  { id: "about", label: "About" },
  { id: "mission", label: "Mission" },
];

const Header = ({ t }: { t: TFunction }) => {
  const { pathname } = useLocation();
  const section = useActiveSection(pathname);
  const active = pathname.startsWith("/post/") ? "articles" : section;
  const menu = useRef<HTMLDialogElement>(null);
  const menuButton = useRef<HTMLButtonElement>(null);
  const closeMenu = () => menu.current?.close();

  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 891px)");
    desktop.addEventListener("change", closeMenu);
    return () => desktop.removeEventListener("change", closeMenu);
  }, []);

  const openAccessibility = () => {
    closeMenu();
    window.setTimeout(() => {
      const toggle = document.querySelector<HTMLButtonElement>(".a11yp__toggle");
      if (!toggle) return;
      toggle.focus = () => {
        toggle.focus = HTMLElement.prototype.focus;
        menuButton.current?.focus({ preventScroll: true });
      };
      toggle.click();
    });
  };

  const navLinks = links.map(({ id, label }) => (
    <NavLink
      key={id}
      to={`/#${id}`}
      onClick={closeMenu}
      aria-current={active === id ? "true" : undefined}
    >
      {t(label)}
    </NavLink>
  ));

  return (
    <HeaderSection>
      <Bar>
        <LogoContainer to="/" aria-label="DevPulse home page">
          <SvgIcon src="logo.svg" width="180px" height="50px" />
        </LogoContainer>
        <DesktopNav aria-label="Main">
          {navLinks}
          <span className="nav-support-item">
            <NavSupport />
          </span>
          <ButtonLink to="/#contact">{t("Contact")}</ButtonLink>
        </DesktopNav>
        <IconButton
          ref={menuButton}
          type="button"
          className="menu-button"
          aria-label="Open menu"
          aria-haspopup="dialog"
          onClick={() => menu.current?.showModal()}
        >
          <svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true" focusable="false">
            <path d="M3 6h18M3 12h18M3 18h18" />
          </svg>
        </IconButton>
      </Bar>
      <MenuDialog
        ref={menu}
        aria-label="Menu"
        onClick={(event) => {
          if (event.target === event.currentTarget) closeMenu();
        }}
      >
        <div>
          <MenuHead>
            <MenuTitle>Menu</MenuTitle>
            <IconButton type="button" aria-label="Close menu" onClick={closeMenu}>
              <svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true" focusable="false">
                <path d="M5 5l14 14M19 5L5 19" />
              </svg>
            </IconButton>
          </MenuHead>
          <MenuNav aria-label="Main">
            {navLinks}
            <ButtonLink to="/#contact" onClick={closeMenu}>
              {t("Contact")}
            </ButtonLink>
          </MenuNav>
          <SettingsButton type="button" onClick={openAccessibility}>
            Accessibility settings
          </SettingsButton>
          <NavSupportMenu />
        </div>
      </MenuDialog>
    </HeaderSection>
  );
};

export default withTranslation()(Header);
