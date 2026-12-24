import { withTranslation, TFunction } from "react-i18next";
import { Container, Content } from "./styles";

interface Props {
  title: string;
  content: string;
  t: TFunction;
}

const Block = ({ title, content, t }: Props) => {
  return (
    <Container>
      <h2>{t(title)}</h2>
      <Content>{t(content)}</Content>
    </Container>
  );
};

export default withTranslation()(Block);
