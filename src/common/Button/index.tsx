import { StyledButton, StyledButtonLink } from "./styles";
import { ButtonLinkProps, ButtonProps } from "../types";

export const Button = ({ children, onClick }: ButtonProps) => (
  <StyledButton onClick={onClick}>{children}</StyledButton>
);

export const ButtonLink = ({ to, light, children, onClick }: ButtonLinkProps) => (
  <StyledButtonLink to={to} $light={light} onClick={onClick}>
    {children}
  </StyledButtonLink>
);
