/*
  Keeps the posts and the search data of the pages in step: every post has its
  route, every title and description has a length that search results show in full,
  and no part of a post is lost on the way to the page.
*/
import routesMeta from "../routes-meta.json";
import { parseContent } from "../common/utils/parseContent";
import { blogPosts, getNextPost } from "./posts";

test("every post has a route and every article route has a post", () => {
  const paths = routesMeta.map((route) => route.path).filter((path) => path.startsWith("/post/"));
  expect(paths.sort()).toEqual(blogPosts.map((post) => `/post/${post.id}/`).sort());
});

test.each(routesMeta.map((route) => [route.path, route]))("search data of %s", (path, route) => {
  expect(route.title.length).toBeLessThanOrEqual(60);
  expect(route.title.length).toBeGreaterThanOrEqual(path.startsWith("/post/") ? 50 : 40);
  expect(route.description.length).toBeGreaterThanOrEqual(110);
  expect(route.description.length).toBeLessThanOrEqual(160);
});

test("titles and descriptions are unique", () => {
  expect(new Set(routesMeta.map((route) => route.title)).size).toBe(routesMeta.length);
  expect(new Set(routesMeta.map((route) => route.description)).size).toBe(routesMeta.length);
});

test("content is split into headings, lists and paragraphs", () => {
  expect(parseContent("Intro:\n- a\n- b\n\n## Next\n1. one\n2. two\n\nEnd")).toEqual([
    { type: "p", text: "Intro:" },
    { type: "ul", items: ["a", "b"] },
    { type: "h2", text: "Next" },
    { type: "ol", items: ["one", "two"] },
    { type: "p", text: "End" },
  ]);
});

test.each(blogPosts.map((post) => [post.id, post]))("no line of %s is lost", (id, post) => {
  const count = parseContent(post.content).reduce(
    (sum, block) => sum + ("items" in block ? block.items.length : 1),
    0
  );
  expect(count).toBe(post.content.split("\n").filter(Boolean).length);
});

test("next article visits every post and returns to the first", () => {
  const visited = new Set();
  let post = blogPosts[0];
  while (!visited.has(post.id)) {
    visited.add(post.id);
    post = getNextPost(post.id);
  }
  expect(visited.size).toBe(blogPosts.length);
  expect(post.id).toBe(blogPosts[0].id);
});
