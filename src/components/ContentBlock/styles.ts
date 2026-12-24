import styled from "styled-components";

export const Picture = styled("div")`
  img {
    display: block;
    max-width: 460px;
    margin: 0 auto;
    aspect-ratio: 5 / 4;
  }

  @media only screen and (max-width: 767px) {
    img {
      max-width: 270px;
    }
  }
`;

export const ContentSection = styled("section")<{
  $direction: "left" | "right";
  $first: boolean;
}>`
  display: grid;
  grid-template-columns: ${({ $first }) =>
    $first ? "minmax(0, 1.45fr) minmax(0, 1fr)" : "repeat(2, minmax(0, 1fr))"};
  align-items: center;
  gap: 2rem 4rem;
  margin-top: ${({ $first }) => ($first ? "2rem" : "var(--section-gap)")};

  ${Picture} {
    order: ${({ $direction }) => ($direction === "right" ? 1 : 0)};
  }

  @media only screen and (max-width: 1024px) {
    column-gap: 2.5rem;
  }

  @media only screen and (max-width: 767px) {
    grid-template-columns: minmax(0, 1fr);
    gap: 1rem;

    ${Picture} {
      order: 0;
    }
  }
`;

export const Content = styled("p")`
  max-width: 540px;
  margin: 1rem 0 0;
`;

export const ServiceWrapper = styled("div")`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 1.5rem;
  margin-top: 1.5rem;

  @media only screen and (max-width: 414px) {
    gap: 1rem;
  }
`;

export const MinTitle = styled("h3")`
  margin: 0.5rem 0 0.25rem;
  font-size: 1.05rem;
  line-height: 1.35;
`;

export const MinPara = styled("p")`
  margin: 0;
  font-size: 0.95rem;
  line-height: 1.5;
`;

export const ButtonWrapper = styled("div")`
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem 1rem;
  margin-top: 1.75rem;

  @media only screen and (max-width: 414px) {
    a {
      flex: 1;
      min-width: 0;
      padding: 0 0.75rem;
    }
  }
`;
