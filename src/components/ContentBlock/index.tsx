import { withTranslation } from "react-i18next";

import { ContentBlockProps } from "./types";
import { ButtonLink } from "../../common/Button";
import { SvgIcon } from "../../common/SvgIcon";
import {
  ContentSection,
  Content,
  Picture,
  ServiceWrapper,
  MinTitle,
  MinPara,
  ButtonWrapper,
} from "./styles";

const ContentBlock = ({
  icon,
  title,
  content,
  section,
  button,
  t,
  id,
  direction,
  isPageHeading = false,
}: ContentBlockProps) => (
  <ContentSection id={id} $direction={direction} $first={isPageHeading}>
    <Picture>
      <SvgIcon src={icon} width="100%" height="100%" />
    </Picture>
    <div>
      {isPageHeading ? <h1>{t(title)}</h1> : <h2>{t(title)}</h2>}
      <Content>{t(content)}</Content>
      {button && (
        <ButtonWrapper>
          {button.map((item) => (
            <ButtonLink key={item.title} to={item.to} light={item.light}>
              {t(item.title)}
            </ButtonLink>
          ))}
        </ButtonWrapper>
      )}
      {section && (
        <ServiceWrapper>
          {section.map((item) => (
            <div key={item.title}>
              <SvgIcon src={item.icon} width="48px" height="48px" />
              <MinTitle>{t(item.title)}</MinTitle>
              <MinPara>{t(item.content)}</MinPara>
            </div>
          ))}
        </ServiceWrapper>
      )}
    </div>
  </ContentSection>
);

export default withTranslation()(ContentBlock);
