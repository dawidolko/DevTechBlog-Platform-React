import { withTranslation } from "react-i18next";
import { ContactProps, ValidationTypeProps } from "./types";
import { useForm } from "../../common/utils/useForm";
import validate from "../../common/utils/validationRules";
import { Button } from "../../common/Button";
import Block from "../Block";
import Input from "../../common/Input";
import TextArea from "../../common/TextArea";
import { ContactContainer, FormGroup, Span, ButtonContainer } from "./styles";

const Contact = ({ title, content, id, t }: ContactProps) => {
  const { values, errors, handleChange, handleSubmit } = useForm(validate);

  const ValidationType = ({ type }: ValidationTypeProps) => {
    const ErrorMessage = errors[type as keyof typeof errors];
    return <Span role="alert">{ErrorMessage}</Span>;
  };

  return (
    <ContactContainer id={id}>
      <Block title={title} content={content} />
      <FormGroup autoComplete="off" noValidate onSubmit={handleSubmit}>
        <Input
          type="text"
          name="name"
          placeholder="Your Name"
          value={values.name || ""}
          onChange={handleChange}
        />
        <ValidationType type="name" />
        <Input
          type="text"
          name="email"
          placeholder="Your Email"
          value={values.email || ""}
          onChange={handleChange}
        />
        <ValidationType type="email" />
        <TextArea
          placeholder="Your Message"
          value={values.message || ""}
          name="message"
          onChange={handleChange}
        />
        <ValidationType type="message" />
        <ButtonContainer>
          <Button>{t("Submit")}</Button>
        </ButtonContainer>
      </FormGroup>
    </ContactContainer>
  );
};

export default withTranslation()(Contact);
