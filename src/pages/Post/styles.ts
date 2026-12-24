import styled from "styled-components";
import { Link } from "react-router-dom";

export const PostContainer = styled("div")`
  max-width: 720px;
  margin: 0 auto;
  padding: 1.5rem 0 var(--section-gap);
`;

export const BackLink = styled(Link)`
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  color: #18216d;
  font-size: 0.95rem;
  margin-bottom: 1.25rem;

  &:hover {
    text-decoration: underline rgb(255, 130, 92) 2px;
    text-underline-offset: 4px;
  }
`;

export const PostHeader = styled("header")`
  margin-bottom: 1.5rem;
`;

export const PostTitle = styled("h1")`
  font-size: 2.6rem;
  line-height: 1.2;
  color: #18216d;
  margin: 0.75rem 0 1.25rem;
  font-family: "DM Sans Bold", sans-serif;

  @media only screen and (max-width: 768px) {
    font-size: 2rem;
  }

  @media only screen and (max-width: 414px) {
    font-size: 1.75rem;
  }
`;

export const PostMeta = styled("div")`
  display: flex;
  align-items: center;
  gap: 0.75rem 1.5rem;
  flex-wrap: wrap;
`;

export const AuthorSection = styled("div")`
  display: flex;
  align-items: center;
  gap: 0.75rem;
`;

export const AuthorDetails = styled("div")`
  display: flex;
  flex-direction: column;
`;

export const AuthorName = styled("span")`
  font-size: 0.95rem;
  font-weight: 700;
  color: #18216d;
  font-family: "DM Sans Bold", sans-serif;
`;

export const AuthorRole = styled("span")`
  font-size: 0.8rem;
  color: #6b6b8d;
`;

export const MetaInfo = styled("div")`
  display: flex;
  align-items: center;
  gap: 1rem;
  font-size: 0.85rem;
  color: #6b6b8d;
`;

export const MetaDot = styled("span")`
  width: 4px;
  height: 4px;
  border-radius: 50%;
  background: #c0c0d0;
`;

export const HeroImage = styled("div")<{ $color?: string }>`
  display: flex;
  align-items: center;
  justify-content: center;
  height: 240px;
  margin-bottom: 2rem;
  overflow: hidden;
  background: #18216d;
  border-bottom: 4px solid ${({ $color }) => $color || "#2e186a"};
  border-radius: 12px;

  img {
    width: 250px;
    height: 200px;
  }

  @media only screen and (max-width: 575px) {
    height: 184px;
    margin-bottom: 1.5rem;

    img {
      width: 200px;
      height: 160px;
    }
  }
`;

export const PostContent = styled("div")`
  font-size: 1.15rem;
  line-height: 1.7;
  color: #2a2a4a;

  h2 {
    margin: 2rem 0 0.75rem;
    font-size: 1.5rem;
    line-height: 1.3;
  }

  p {
    margin-bottom: 1.25rem;
    line-height: 1.7;
    color: #2a2a4a;
    font-size: 1.15rem;
  }

  ul,
  ol {
    margin: 0 0 1.25rem;
    padding-left: 1.5rem;
    color: #2a2a4a;
  }

  li::marker {
    color: #18216d;
    font-family: "DM Sans Bold", sans-serif;
  }

  li {
    margin-bottom: 0.5rem;
    line-height: 1.7;
  }

  code {
    background: #f0f1ff;
    padding: 0.15rem 0.4rem;
    border-radius: 4px;
    font-size: 0.95rem;
    color: #2e186a;
  }

  pre {
    background: #1a1a2e;
    color: #e0e0ee;
    padding: 1.5rem;
    border-radius: 8px;
    overflow-x: auto;
    margin: 1.5rem 0;

    code {
      background: none;
      color: inherit;
      padding: 0;
    }
  }
`;

export const TagsContainer = styled("div")`
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin-top: 2rem;
  padding-top: 1.25rem;
  border-top: 1px solid #e0e0ee;
`;

export const Tag = styled("span")`
  padding: 0.35rem 0.85rem;
  background: #f0f1ff;
  border-radius: 20px;
  font-size: 0.8rem;
  color: #18216d;
  font-family: "DM Sans Light", sans-serif;
`;

export const NextArticle = styled(Link)`
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  gap: 0.15rem 1.5rem;
  align-items: center;
  margin-top: 2rem;
  padding: 1.1rem 1.5rem;
  border: 1px solid #cdd1e4;
  border-radius: 12px;
  color: #18216d;
  line-height: 1.4;
  transition: border-color 0.2s ease-out, background-color 0.2s ease-out;

  span {
    color: #6b6b8d;
    font-size: 0.9rem;
  }

  strong {
    font-family: "DM Sans Bold", sans-serif;
    font-size: 1.15rem;
  }

  svg {
    grid-row: 1 / 3;
    grid-column: 2;
    fill: none;
    stroke: currentColor;
    stroke-width: 2;
    stroke-linecap: round;
    stroke-linejoin: round;
    transition: transform 0.2s ease-out;
  }

  &:hover {
    border-color: #18216d;
    background: #f0f1ff;
  }

  &:hover svg {
    transform: translateX(4px);
  }
`;

export const RelatedSection = styled("section")`
  margin-top: 2.5rem;
`;

export const RelatedTitle = styled("h2")`
  font-size: 1.5rem;
  color: #18216d;
  margin-bottom: 1.25rem;
  font-family: "DM Sans Bold", sans-serif;
`;

export const RelatedGrid = styled("div")`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 300px), 1fr));
  gap: 1.5rem;
`;
