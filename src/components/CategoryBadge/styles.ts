import styled from "styled-components";

export const Badge = styled("span")<{ $color?: string }>`
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  width: fit-content;
  padding: 0.25rem 0.75rem 0.25rem 0.6rem;
  border-radius: 20px;
  background: #f0f1ff;
  color: #18216d;
  font-family: "DM Sans Bold", sans-serif;
  font-size: 0.8rem;
  line-height: 1.4;

  svg {
    flex: none;
    color: ${({ $color }) => $color || "#2e186a"};
  }
`;
