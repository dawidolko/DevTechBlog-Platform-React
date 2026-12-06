import { useState } from "react";
import { Row, Col, Drawer } from "antd";
import { withTranslation, TFunction } from "react-i18next";
import { useHistory, useLocation } from "react-router-dom";
import Container from "../../common/Container";
import NavSupport, { NavSupportMenu } from "../Support/NavSupport";
import { SvgIcon } from "../../common/SvgIcon";
import { Button } from "../../common/Button";
import {
  HeaderSection,
  LogoContainer,
  Burger,
  NotHidden,
  Menu,
  CustomNavLinkSmall,
  Label,
  Outline,
  Span,
} from "./styles";

const Header = ({ t }: { t: TFunction }) => {
  const [visible, setVisibility] = useState(false);
  const history = useHistory();
  const location = useLocation();
  const isHome = location.pathname === "/";

  const toggleButton = () => {
    setVisibility(!visible);
  };

  const navigateTo = (id: string) => {
    setVisibility(false);
    if (isHome) {
      const element = document.getElementById(id);
      if (element) {
        element.scrollIntoView({ behavior: "smooth" });
      }
    } else {
      history.push("/");
      setTimeout(() => {
        const element = document.getElementById(id);
        if (element) {
          element.scrollIntoView({ behavior: "smooth" });
        }
      }, 300);
    }
  };

  const MenuItem = ({ desktop = false }: { desktop?: boolean }) => {
    return (
      <>
        <CustomNavLinkSmall onClick={() => navigateTo("articles")}>
          <Span>{t("Articles")}</Span>
        </CustomNavLinkSmall>
        <CustomNavLinkSmall onClick={() => navigateTo("about")}>
          <Span>{t("About")}</Span>
        </CustomNavLinkSmall>
        <CustomNavLinkSmall onClick={() => navigateTo("mission")}>
          <Span>{t("Mission")}</Span>
        </CustomNavLinkSmall>
        {desktop && (
          <span className="nav-support-item">
            <NavSupport />
          </span>
        )}
        <CustomNavLinkSmall
          style={{ width: "180px" }}
          onClick={() => navigateTo("contact")}
        >
          <Span>
            <Button>{t("Contact")}</Button>
          </Span>
        </CustomNavLinkSmall>
      </>
    );
  };

  return (
    <HeaderSection>
      <Container>
        <Row justify="space-between">
          <LogoContainer to="/" aria-label="homepage">
            <SvgIcon src="logo.svg" width="140px" height="50px" />
          </LogoContainer>
          <NotHidden>
            <MenuItem desktop />
          </NotHidden>
          <Burger onClick={toggleButton}>
            <Outline />
          </Burger>
        </Row>
        <Drawer closable={false} open={visible} onClose={toggleButton}>
          <Col style={{ marginBottom: "2.5rem" }}>
            <Label onClick={toggleButton}>
              <Col span={12}>
                <Menu>Menu</Menu>
              </Col>
              <Col span={12}>
                <Outline />
              </Col>
            </Label>
          </Col>
          <MenuItem />
          <NavSupportMenu />
        </Drawer>
      </Container>
    </HeaderSection>
  );
};

export default withTranslation()(Header);
