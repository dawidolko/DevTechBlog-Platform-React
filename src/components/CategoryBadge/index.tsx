/*
  Topic marker of an article: a line icon drawn in the colour of the category next
  to its name. The name stays navy, because white text on the lighter category
  colours is too faint to read.
*/
import { Category } from "../../data/types";
import { categories } from "../../data/categories";
import { Badge } from "./styles";

const paths: Record<Category, JSX.Element> = {
  React: (
    <>
      <circle cx="12" cy="12" r="1.6" />
      <ellipse cx="12" cy="12" rx="10" ry="4" />
      <ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(60 12 12)" />
      <ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(120 12 12)" />
    </>
  ),
  TypeScript: (
    <>
      <path d="M8 4H7a2 2 0 0 0-2 2v4a2 2 0 0 1-2 2 2 2 0 0 1 2 2v4a2 2 0 0 0 2 2h1" />
      <path d="M16 4h1a2 2 0 0 1 2 2v4a2 2 0 0 0 2 2 2 2 0 0 0-2 2v4a2 2 0 0 1-2 2h-1" />
    </>
  ),
  "Node.js": (
    <>
      <path d="M12 2.5 20.5 7v10L12 21.5 3.5 17V7Z" />
      <path d="M9 15.5v-7l6 7v-7" />
    </>
  ),
  DevOps: (
    <>
      <path d="M12 2.5 20.5 7v10L12 21.5 3.5 17V7Z" />
      <path d="M3.5 7 12 11.5 20.5 7M12 11.5v10" />
    </>
  ),
  "System Design": (
    <>
      <rect x="9" y="3" width="6" height="5" rx="1" />
      <rect x="2.5" y="16" width="6" height="5" rx="1" />
      <rect x="15.5" y="16" width="6" height="5" rx="1" />
      <path d="M12 8v4M5.5 16v-4h13v4" />
    </>
  ),
  "AI & ML": (
    <>
      <rect x="6" y="6" width="12" height="12" rx="2" />
      <rect x="10" y="10" width="4" height="4" />
      <path d="M9 2.5V6M15 2.5V6M9 18v3.5M15 18v3.5M2.5 9H6M2.5 15H6M18 9h3.5M18 15h3.5" />
    </>
  ),
  "Web Performance": (
    <>
      <path d="M4.5 18.5a9.5 9.5 0 1 1 15 0" />
      <path d="m12 14 4-5" />
      <circle cx="12" cy="14" r="1.3" />
    </>
  ),
  Career: (
    <>
      <path d="m3 17 6-6 4 4 8-9" />
      <path d="M15 6h6v6" />
    </>
  ),
};

export const categoryColor = (category: Category) =>
  categories.find((item) => item.name === category)?.color;

export const CategoryIcon = ({ category }: { category: Category }) => (
  <svg
    viewBox="0 0 24 24"
    width="16"
    height="16"
    aria-hidden="true"
    focusable="false"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    {paths[category]}
  </svg>
);

const CategoryBadge = ({ category }: { category: Category }) => (
  <Badge $color={categoryColor(category)} data-category>
    <CategoryIcon category={category} />
    {category}
  </Badge>
);

export default CategoryBadge;
