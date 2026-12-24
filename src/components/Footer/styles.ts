/*
  Up to 1240 px the accessibility and support buttons stand at the end of the page
  instead of floating over it (see src/styles/styles.ts). The last padding of the
  footer is the room they stand in.
*/
import styled from "styled-components";
import { Link } from "react-router-dom";

export const FooterSection = styled("footer")`
  padding: 2.5rem 0 1.5rem;
  background: rgb(241, 242, 243);

  @media only screen and (max-width: 1240px) {
    padding-bottom: 88px;
  }
`;

export const Columns = styled("div")`
  display: grid;
  grid-template-columns: 1.6fr 1fr 1fr 1fr;
  gap: 2rem;

  @media only screen and (max-width: 890px) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 1.75rem 1.25rem;
  }
`;

export const Title = styled("h2")`
  margin-bottom: 0.6rem;
  font-size: 1.2rem;
`;

export const Para = styled("p")`
  max-width: 280px;
  margin: 0;
  font-size: 0.95rem;
  line-height: 1.6;
`;

export const Large = styled(Link)`
  display: block;
  max-width: max-content;
  padding: 0.3rem 0;
  color: #18216d;
  font-size: 1rem;
  line-height: 1.5;

  &:hover {
    text-decoration: underline rgb(255, 130, 92) 2px;
    text-underline-offset: 4px;
  }
`;

export const Chat = styled("a")`
  display: inline-block;
  margin-top: 0.6rem;
  color: #18216d;
  border-bottom: 1px solid #18216d;
  font-size: 1.15rem;
  transition: border-color 0.2s ease-out;

  &:hover {
    border-color: rgb(255, 130, 92);
  }
`;

export const Extra = styled("div")`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 1rem 2rem;
  margin-top: 2rem;
  padding-top: 1.5rem;
  border-top: 1px solid #cdd1d4;
`;

export const LogoLink = styled(Link)`
  display: flex;
`;

export const BottomRow = styled("div")`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.75rem 2rem;
`;

export const Social = styled("div")`
  display: flex;
  gap: 0.25rem;
  margin-left: -10px;

  a {
    display: grid;
    place-items: center;
    width: 44px;
    height: 44px;
    border-radius: 4px;
    transition: background-color 0.2s ease-out;
  }

  a:hover {
    background: #fff;
  }
`;
