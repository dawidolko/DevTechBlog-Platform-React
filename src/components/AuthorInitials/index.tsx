import styled from "styled-components";

const Circle = styled("span")<{ $size: number }>`
  display: grid;
  flex: none;
  place-items: center;
  width: ${({ $size }) => $size}px;
  height: ${({ $size }) => $size}px;
  border-radius: 50%;
  background: #f0f1ff;
  color: #18216d;
  font-family: "DM Sans Bold", sans-serif;
  font-size: ${({ $size }) => Math.round($size * 0.36)}px;
  line-height: 1;
`;

const AuthorInitials = ({ name, size = 36 }: { name: string; size?: number }) => (
  <Circle $size={size} aria-hidden="true">
    {name
      .split(" ")
      .map((part) => part[0])
      .join("")}
  </Circle>
);

export default AuthorInitials;
