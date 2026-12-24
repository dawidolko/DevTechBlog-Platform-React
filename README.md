<p align="center">
  <a href="https://devtechblog.dawidolko.pl/"><img src="docs/readme/banner.webp" alt="DevPulse: twelve articles for developers drawn as one pulse line" width="100%"></a>
</p>

# DevPulse

> A developer blog where every article has its own pulse

**DevPulse** is a blog with practical articles on React, TypeScript, Node.js, DevOps, system design, AI and work in a team. Each article is drawn as a pulse line made from its text: a beat is a section, a taller beat is a longer section, a dip is a code example. The same line leads through the home page, shows how far you have read and works as contents.

The site is a set of files. Every page is finished HTML, there is no server, no account and no tracker.

![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)
![License](https://img.shields.io/badge/License-MIT-green)

**[Live site](https://devtechblog.dawidolko.pl/)** · [Screenshots](#screenshots) · [Getting started](#getting-started) · [Changelog](CHANGELOG.md)

## Features

- **Pulse line**: choose an article on the line of the home page, follow the progress while reading, jump to a section by its beat.
- **Search**: titles, headings and full text, with other spellings (`k8s`, `ts`), opened with `/` or Ctrl+K. A hit leads to the section.
- **Topics and reading paths**: eight topics with terms worth knowing, five paths that put articles in an order. Marks for read articles stay in the browser.
- **Checked examples**: code marked "Checked" is type-checked, run and compared with the printed output by the tests of this repository.
- **Reading**: reading time, contents, code with a copy button, related articles, a link to report a mistake, an RSS feed.
- **Light and dark theme**, an accessibility panel, a site that can be installed and opened without a connection.

## Screenshots

| Home | Home, dark theme |
| --- | --- |
| ![The home page with the pulse line of all articles](docs/screenshots/home.webp) | ![The home page in the dark theme](docs/screenshots/home-dark.webp) |

| An article | The list |
| --- | --- |
| ![An article with contents, the reading line and a checked example](docs/screenshots/article.webp) | ![All articles with topic filters](docs/screenshots/articles.webp) |

| A topic | Reading paths |
| --- | --- |
| ![The Node.js topic with terms worth knowing](docs/screenshots/topic.webp) | ![Reading paths with stops](docs/screenshots/paths.webp) |

| Phone | Phone, reading | Phone, dark theme |
| --- | --- | --- |
| ![The home page on a phone](docs/screenshots/phone-home.webp) | ![An article on a phone](docs/screenshots/phone-article.webp) | ![The list on a phone in the dark theme](docs/screenshots/phone-dark.webp) |

<p align="center">
  <img src="docs/readme/demo.webp" alt="Articles are chosen on the pulse line, then one is read" width="80%">
</p>

## Getting started

Node.js 24 is used in the deployment; 22.18 is the oldest version that runs the tests.

```bash
git clone https://github.com/dawidolko/DevTechBlog-Platform-React.git
cd DevTechBlog-Platform-React
npm install
npm run dev
```

The site opens at [http://localhost:5173](http://localhost:5173).

| Command | What it does |
| --- | --- |
| `npm run dev` | Development server; pages are rendered on every request |
| `npm run build` | Writes the finished site to `build/` |
| `npm run preview` | Serves `build/` on port 4173 |
| `npm run typecheck`, `npm run lint`, `npm test` | Types, lint rules, unit tests and the examples of the articles |
| `npm run test:export` | Reads the built pages: titles, links, structured data, sitemap |
| `npm run verify` | All of the above in one go, as in the workflow |
| `npm run test:browser` | Clicks through the built site and runs axe; needs a local Chrome |
| `npm run images` | Draws the share pictures, icons and screenshots again |

`test:browser` and `images` take their tools from the environment, because the site itself does not need them: `PLAYWRIGHT` (path to `playwright-core/index.mjs`), `CHROME` (path to a browser), `AXE` (path to `axe.min.js`) and `PYTHON` (with Pillow).

## Adding an article

1. Add an entry to `src/data/posts.ts`.
2. Write `src/data/articles/<id>.md`. Each `##` heading becomes a beat of the line.
3. To have an example checked, write its fence as ` ```ts title="name.ts" run ` and follow it with ` ```text title="Output" `.
4. Run `npm run build`, `npm run images og` and `npm run verify`.

Reading time, contents, search, the feed and the sitemap follow from the text.

## Architecture

```mermaid
flowchart LR
  A[src/data: list and Markdown] --> B[src/server: content, code colours, page list]
  B --> C[scripts/prerender: HTML, sitemap, RSS, search index]
  D[src/pages and src/components] --> C
  C --> E[build/]
  D --> F[client script: search, theme, marks]
  F --> E
```

| Folder | What is in it |
| --- | --- |
| `src/data` | Articles, topics and reading paths, without any markup of the page |
| `src/lib` | Logic without a page: the pulse line, search, the list, the store |
| `src/server` | Code used only during the build: Markdown, page list, titles, structured data |
| `src/components`, `src/pages` | React components; the controls are in `src/components/ui` |
| `src/styles` | Plain CSS with variables for both themes |
| `scripts` | Prerender, checks, pictures, font subsets |
| `tests` | Unit tests and the runner of the article examples |

The text of an article is not repeated in the script: the browser takes it from the page. The search plan is in [docs/seo.md](docs/seo.md).

## Deployment

A push to `main` runs `npm run verify` and publishes `build/` on GitHub Pages; a pull request only runs the checks. The domain is set by `public/CNAME`.

## Licence

[MIT](LICENSE). Fonts and icons keep their own licences, listed in [CREDITS.md](CREDITS.md).

## Author

**Dawid Olko**, Fullstack / AI Developer

[Portfolio](https://olkodawid.dawidolko.pl) · [CV](https://cv.dawidolko.pl) · [LinkedIn](https://www.linkedin.com/in/dawidolko/) · [GitHub](https://github.com/dawidolko)

If the project helps you: [GitHub Sponsors](https://github.com/sponsors/dawidolko) or [Buy Coffee](https://buycoffee.to/dawidolko).
