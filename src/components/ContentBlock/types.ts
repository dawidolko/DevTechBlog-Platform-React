/*
  isPageHeading renders the block title as the page <h1>. Exactly one block per
  page sets it, the other titles are <h2>.
*/
import { TFunction } from "react-i18next";

export interface ContentBlockProps {
  icon: string;
  title: string;
  isPageHeading?: boolean;
  content: string;
  section?: {
    title: string;
    content: string;
    icon: string;
  }[];
  button?: {
    title: string;
    to: string;
    light?: boolean;
  }[];
  t: TFunction;
  id: string;
  direction: "left" | "right";
}
