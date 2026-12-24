import styled, { css, keyframes } from "styled-components";

const settle = keyframes`
  from { transform: translateY(12px); }
  to { transform: none; }
`;

export const BlogSectionWrapper = styled("section")`
  margin-top: var(--section-gap);
`;

export const SectionHeader = styled("div")`
  text-align: center;
  margin-bottom: 1.5rem;
`;

export const SectionTitle = styled("h2")`
  margin-bottom: 0.25rem;
`;

export const SectionSubtitle = styled("p")`
  font-size: 1.1rem;
  color: #6b6b8d;
  max-width: 600px;
  margin: 0 auto;
`;

export const PostsGrid = styled("div")<{ $moves: boolean }>`
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 1.75rem;
  ${({ $moves }) =>
    $moves &&
    css`
      animation: ${settle} 0.25s ease-out;
    `}

  @media only screen and (max-width: 1024px) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  @media only screen and (max-width: 640px) {
    grid-template-columns: minmax(0, 1fr);
    gap: 1.25rem;
  }
`;

export const CategoriesRow = styled("div")`
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 0.6rem;
  margin-bottom: 2rem;

  @media only screen and (max-width: 640px) {
    justify-content: flex-start;
    gap: 0.5rem;
    margin-bottom: 1.5rem;
  }
`;

export const CategoryChip = styled("button")<{ $color?: string }>`
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  min-height: 44px;
  padding: 0 1.1rem;
  border-radius: 25px;
  border: 1px solid #cdd1e4;
  background: #fff;
  color: #18216d;
  font-family: "DM Sans Light", sans-serif;
  font-size: 0.95rem;
  cursor: pointer;
  transition: background-color 0.2s ease-out, border-color 0.2s ease-out;

  svg {
    flex: none;
    color: ${({ $color }) => $color};
  }

  &:hover {
    border-color: #18216d;
    background: #f0f1ff;
  }

  &[aria-pressed="true"] {
    border-color: #18216d;
    background: #18216d;
    color: #fff;
  }

  &[aria-pressed="true"] svg {
    color: #fff;
  }

  @media only screen and (max-width: 640px) {
    padding: 0 0.9rem;
    font-size: 0.9rem;
  }
`;
