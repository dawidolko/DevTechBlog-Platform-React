import { withTranslation, TFunction } from "react-i18next";
import { SvgIcon } from "../../common/SvgIcon";
import Container from "../../common/Container";
import SupportLinks from "../Support/SupportLinks";
import {
  FooterSection,
  Columns,
  Title,
  Extra,
  LogoLink,
  Para,
  Large,
  Chat,
  Social,
  BottomRow,
} from "./styles";

const social = [
  { name: "GitHub", href: "https://github.com", src: "github.svg" },
  { name: "Twitter", href: "https://twitter.com", src: "twitter.svg" },
  { name: "LinkedIn", href: "https://linkedin.com", src: "linkedin.svg" },
  { name: "Medium", href: "https://medium.com", src: "medium.svg" },
];

const Footer = ({ t }: { t: TFunction }) => (
  <FooterSection>
    <Container>
      <Columns>
        <div>
          <Title>{t("Contact")}</Title>
          <Para>
            Have a topic idea or want to contribute? We'd love to hear from you.
          </Para>
          <Chat href="mailto:hello@devpulse.dev">Let's Chat</Chat>
        </div>
        <div>
          <Title>Based in</Title>
          <Para>San Francisco, CA</Para>
          <Para>United States</Para>
        </div>
        <div>
          <Title>Legal</Title>
          <Large to="/privacy/">Privacy Policy</Large>
          <Large to="/guidelines/">Editorial Guidelines</Large>
        </div>
        <div>
          <Title>Explore</Title>
          <Large to="/">Home</Large>
          <Large to="/#contact">Newsletter</Large>
          <Large to="/#contact">Write for Us</Large>
        </div>
      </Columns>
      <div className="footer-support">
        <SupportLinks />
      </div>
      <Extra>
        <LogoLink to="/" aria-label="DevPulse home page">
          <SvgIcon src="logo.svg" width="180px" height="50px" />
        </LogoLink>
        <BottomRow>
          <Para>
            &copy; {new Date().getFullYear()} DevPulse. All rights reserved.
          </Para>
          <Social>
            {social.map(({ name, href, src }) => (
              <a
                key={name}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${name} (opens in a new tab)`}
              >
                <SvgIcon src={src} width="24px" height="24px" />
              </a>
            ))}
          </Social>
        </BottomRow>
      </Extra>
    </Container>
  </FooterSection>
);

export default withTranslation()(Footer);
