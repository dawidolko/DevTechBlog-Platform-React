import { withTranslation, TFunction } from "react-i18next";
import { ButtonLink } from "../../common/Button";
import { MiddleBlockSection, Content } from "./styles";

interface MiddleBlockProps {
  title: string;
  content: string;
  button: string;
  t: TFunction;
}

const MiddleBlock = ({ title, content, button, t }: MiddleBlockProps) => (
  <MiddleBlockSection>
    <h2>{t(title)}</h2>
    <Content>{t(content)}</Content>
    {button && <ButtonLink to="/#articles">{t(button)}</ButtonLink>}
  </MiddleBlockSection>
);

export default withTranslation()(MiddleBlock);
