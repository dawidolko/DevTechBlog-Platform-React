/*
  The pages are small, so they are part of the main bundle. Loading them one by one
  left the page empty for a moment when the application replaced the prerendered
  HTML and on every move between articles.
*/
import Guidelines from "../pages/Guidelines";
import Home from "../pages/Home";
import NotFound from "../pages/NotFound";
import Post from "../pages/Post";
import Privacy from "../pages/Privacy";

const routes = [
  { path: "/", component: Home },
  { path: "/post/:id", component: Post },
  { path: "/privacy", component: Privacy },
  { path: "/guidelines", component: Guidelines },
  { path: undefined, component: NotFound },
];

export default routes;
