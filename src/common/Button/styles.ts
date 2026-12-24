import { Link } from "react-router-dom";
import styled, { css } from "styled-components";

const button = css<{ $light?: boolean }>`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 160px;
  min-height: 48px;
  padding: 0 1.5rem;
  border: 1px solid ${({ $light }) => ($light ? "#cdd1e4" : "#2e186a")};
  border-radius: 4px;
  background: ${({ $light }) => ($light ? "#fff" : "#2e186a")};
  color: ${({ $light }) => ($light ? "#2e186a" : "#fff")};
  font-family: "DM Sans Bold", sans-serif;
  font-size: 1rem;
  line-height: 1.2;
  cursor: pointer;
  transition: background-color 0.2s ease-out, border-color 0.2s ease-out,
    color 0.2s ease-out;

  &:hover,
  &:active {
    border-color: rgb(255, 130, 92);
    background: rgb(255, 130, 92);
    color: #18216d;
  }
`;

export const StyledButton = styled("button")<{ $light?: boolean }>`
  ${button}
`;

export const StyledButtonLink = styled(Link)<{ $light?: boolean }>`
  ${button}
`;
