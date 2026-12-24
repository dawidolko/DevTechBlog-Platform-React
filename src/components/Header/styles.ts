import styled from "styled-components";
import { Link } from "react-router-dom";

export const HeaderSection = styled("header")`
  position: sticky;
  top: 0;
  z-index: 100;
  background: #fff;
  border-bottom: 1px solid #e0e0ee;
`;

export const Bar = styled("div")`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1.5rem;
  max-width: 1200px;
  height: var(--header-height);
  margin: 0 auto;
  padding: 0 60px;

  .menu-button {
    display: none;
  }

  @media only screen and (max-width: 1024px) {
    padding: 0 30px;
  }

  @media only screen and (max-width: 890px) {
    padding: 0 18px;

    .menu-button {
      display: grid;
    }
  }
`;

export const LogoContainer = styled(Link)`
  display: flex;
  flex: none;
`;

export const NavLink = styled(Link)`
  position: relative;
  padding: 0.75rem 0.25rem;
  color: #18216d;
  font-size: 1.1rem;
  line-height: 1.3;

  &::after {
    content: "";
    position: absolute;
    right: 0.25rem;
    bottom: 0.4rem;
    left: 0.25rem;
    height: 3px;
    border-radius: 2px;
    background: rgb(255, 130, 92);
    transform: scaleX(0);
    transform-origin: left;
    transition: transform 0.2s ease-out;
  }

  &:hover::after,
  &[aria-current]::after {
    transform: none;
  }

  &[aria-current] {
    font-family: "DM Sans Bold", sans-serif;
  }
`;

export const DesktopNav = styled("nav")`
  display: flex;
  align-items: center;
  gap: 1.75rem;

  .nav-support-item {
    margin: 0;
  }

  @media only screen and (max-width: 890px) {
    display: none;
  }
`;

export const IconButton = styled("button")`
  display: grid;
  flex: none;
  place-items: center;
  width: 48px;
  height: 48px;
  margin-right: -11px;
  padding: 0;
  border: 0;
  border-radius: 4px;
  background: transparent;
  color: #18216d;
  cursor: pointer;

  &:hover {
    background: #f0f1ff;
  }

  svg {
    fill: none;
    stroke: currentColor;
    stroke-width: 2;
    stroke-linecap: round;
  }
`;

export const MenuDialog = styled("dialog")`
  position: fixed;
  inset: 0 0 0 auto;
  width: min(340px, 100vw);
  max-width: none;
  height: 100%;
  max-height: none;
  margin: 0;
  padding: 0;
  overflow-y: auto;
  overscroll-behavior: contain;
  border: 0;
  background: #fff;
  color: #18216d;

  &::backdrop {
    background: rgba(24, 33, 109, 0.45);
  }

  > div {
    min-height: 100%;
    padding: 0 18px 24px;
  }
`;

export const MenuHead = styled("div")`
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: var(--header-height);
`;

export const MenuTitle = styled("h2")`
  margin: 0;
  font-size: 1.4rem;
`;

export const MenuNav = styled("nav")`
  display: flex;
  flex-direction: column;

  ${NavLink} {
    padding: 0.9rem 0.75rem;
    border-bottom: 1px solid #e0e0ee;
    font-size: 1.15rem;
  }

  ${NavLink}::after {
    top: 0.9rem;
    right: auto;
    bottom: 0.9rem;
    left: 0;
    width: 3px;
    height: auto;
    transform: scaleY(0);
  }

  ${NavLink}:hover::after,
  ${NavLink}[aria-current]::after {
    transform: none;
  }

  > :last-child {
    margin-top: 1.25rem;
  }
`;

export const SettingsButton = styled("button")`
  width: 100%;
  min-height: 48px;
  margin: 0.75rem 0 1.25rem;
  border: 1px solid #cdd1e4;
  border-radius: 4px;
  background: #fff;
  color: #18216d;
  font-size: 1rem;
  cursor: pointer;

  &:hover {
    border-color: #18216d;
    background: #f0f1ff;
  }
`;
