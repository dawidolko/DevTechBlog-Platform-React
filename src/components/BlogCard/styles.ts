import styled from "styled-components";

export const CardImage = styled("div")<{ $color?: string }>`
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  height: 184px;
  overflow: hidden;
  background: #18216d;
  border-bottom: 4px solid ${({ $color }) => $color || "#2e186a"};

  img {
    width: 200px;
    height: 160px;
    transition: transform 0.3s ease-out;
  }
`;

export const Card = styled("article")`
  position: relative;
  display: flex;
  flex-direction: column;
  height: 100%;
  overflow: hidden;
  background: #fff;
  border-radius: 12px;
  box-shadow: 0 2px 12px rgba(24, 33, 109, 0.1);
  transition: box-shadow 0.3s ease-out;

  &:hover {
    box-shadow: 0 10px 30px rgba(24, 33, 109, 0.18);
  }

  &:hover ${CardImage} img {
    transform: translateY(-6px) scale(1.06);
  }

  &:focus-within {
    outline: 3px solid #2e186a;
    outline-offset: 3px;
  }
`;

export const CardBody = styled("div")`
  padding: 1.25rem 1.5rem 1.25rem;
  display: flex;
  flex-direction: column;
  flex: 1;
`;

export const CardTitle = styled("h3")`
  font-size: 1.2rem;
  line-height: 1.4;
  color: #18216d;
  margin: 0.75rem 0 0.5rem;
  font-family: "DM Sans Bold", sans-serif;

  a {
    color: inherit;
    font-family: inherit;
  }

  a::after {
    content: "";
    position: absolute;
    inset: 0;
  }

  a:focus-visible {
    outline: none;
  }

  @media only screen and (max-width: 414px) {
    font-size: 1.15rem;
  }
`;

export const CardExcerpt = styled("p")`
  font-size: 0.95rem;
  line-height: 1.55;
  color: #4a4a6a;
  margin: 0 0 1rem 0;
  flex: 1;
`;

export const CardMeta = styled("div")`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-top: 1rem;
  border-top: 1px solid #e0e0ee;
`;

export const AuthorInfo = styled("div")`
  display: flex;
  align-items: center;
  gap: 0.6rem;
  line-height: 1.35;
`;

export const AuthorName = styled("span")`
  font-size: 0.85rem;
  color: #18216d;
  font-family: "DM Sans Bold", sans-serif;
`;

export const ReadTime = styled("span")`
  font-size: 0.8rem;
  color: #6b6b8d;
`;

export const DateText = styled("time")`
  font-size: 0.8rem;
  color: #6b6b8d;
  display: block;
`;

export const FeaturedBadge = styled("div")`
  position: absolute;
  top: 1rem;
  right: 1rem;
  background: rgb(255, 130, 92);
  color: #18216d;
  padding: 0.2rem 0.6rem;
  border-radius: 4px;
  font-family: "DM Sans Bold", sans-serif;
  font-size: 0.75rem;
`;
