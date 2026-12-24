/*
  The skip link is the first stop of the keyboard on every route. It moves the focus
  by hand, because the bare anchor does not scroll reliably under the fixed bar.
*/
import { Switch, Route } from "react-router-dom";
import Footer from "../components/Footer";
import Header from "../components/Header";
import { scrollToSection } from "../common/utils/scroll";
import routes from "./config";
import { usePageChange } from "./usePageChange";
import { Styles } from "../styles/styles";

const Router = () => {
  usePageChange();

  return (
    <>
      <Styles />
      <a
        className="skip-link"
        href="#main-content"
        onClick={(event) => {
          event.preventDefault();
          scrollToSection("main-content");
        }}
      >
        Skip to main content
      </a>
      <Header />
      <main id="main-content" tabIndex={-1}>
        <Switch>
          {routes.map(({ path, component }) => (
            <Route key={path || "not-found"} path={path} exact component={component} />
          ))}
        </Switch>
      </main>
      <Footer />
    </>
  );
};

export default Router;
