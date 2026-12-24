import styled from "styled-components";

export const ContactContainer = styled("section")`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 1.5rem 4rem;
  margin: var(--section-gap) 0;

  @media only screen and (max-width: 767px) {
    grid-template-columns: minmax(0, 1fr);
  }
`;

export const FormGroup = styled("form")`
  width: 100%;
`;

export const Span = styled("span")`
  display: block;
  min-height: 1.25rem;
  margin: 0.25rem 0 0.4rem;
  color: #18216d;
  font-family: "DM Sans Bold", sans-serif;
  font-size: 0.875rem;
  line-height: 1.25rem;
`;

export const ButtonContainer = styled("div")`
  text-align: end;
`;
