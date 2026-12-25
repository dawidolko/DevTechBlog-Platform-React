/*
  The route table the prerender step works from. Titles and descriptions live in
  src/routes-meta.json, because the application needs them for client navigation too.
*/
import fs from "node:fs";

const meta = JSON.parse(fs.readFileSync(new URL("../src/routes-meta.json", import.meta.url), "utf8"));

const origin = "https://devtechblog.dawidolko.pl";
const author = { "@type": "Person", name: "Dawid Olko", url: "https://dawidolko.pl" };

export const site = {
  origin,
  name: "DevPulse",
  locale: "en_US",
  image: "/og-image.jpg",
  imageAlt: "The home page of DevPulse with the headline Where developers stay ahead and a drawing of a laptop",
  outDir: "build",
  rootId: "root",
};

function breadcrumbs(route, article) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: `${origin}/` },
      { "@type": "ListItem", position: 2, name: article ? article.headline : route.title.split(" | ")[0], item: origin + route.path },
    ],
  };
}

export function structuredData(route, article) {
  if (route.path === "/") {
    return [
      {
        "@context": "https://schema.org",
        "@type": "Blog",
        name: "DevPulse",
        url: `${origin}/`,
        description: route.description,
        author,
      },
    ];
  }
  if (article) {
    return [
      {
        "@context": "https://schema.org",
        "@type": "BlogPosting",
        headline: article.headline,
        description: route.description,
        datePublished: article.published,
        articleSection: article.section,
        keywords: article.tags,
        inLanguage: "en",
        url: origin + route.path,
        mainEntityOfPage: origin + route.path,
        image: origin + article.image,
        publisher: { "@type": "Organization", name: site.name, url: `${origin}/` },
      },
      breadcrumbs(route, article),
    ];
  }
  return [breadcrumbs(route, article)];
}

export const routes = meta;

export const notFound = {
  probe: "/this-page-does-not-exist/",
  title: "Page Not Found | DevPulse Tech Blog",
  description: "This address does not match any DevPulse article or page. Go back to the home page to see all the latest articles.",
};
