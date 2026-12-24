# Changelog

## 2.0.0 (2026-12-24)

A rebuild of the whole site. The addresses of the articles stay the same.

### Added

- The pulse line: every article is drawn from its own sections. A beat is a section, its height is the length, a dip is a code example. It leads through the home page, shows the progress of reading and works as contents.
- Search over titles, headings and full text, opened with `/` or Ctrl+K. It works in the browser on an index written during the build.
- Pages for eight topics, five reading paths, a list with filters and order kept in the address, and marks for articles that were read.
- Reading time, contents that follow the text, code with copy buttons, related articles, an RSS feed.
- Checked examples: 14 pieces of code in the articles are type-checked, run and compared with the printed output by the tests.
- Three articles: graceful shutdown in Node.js, the `satisfies` operator, code review comments.
- Dark theme that follows the system, a switch that remembers the choice.
- Unit tests, a check of the exported pages, a check in a browser with axe, and a workflow that runs the checks before it publishes.
- Search plan in `docs/seo.md`, a share picture for every page, `llms.txt`.

### Changed

- Create React App, Ant Design, styled-components, React Router and i18next gave way to Vite, React 19, TypeScript 5.9 and plain CSS. Pages are written as HTML during the build and need no script to be read.
- The nine older articles were rewritten and checked against sources. Statements that could not be confirmed were corrected or removed.
- Articles are signed by DevPulse. The four invented authors are gone.

### Removed

- The contact form, which sent nothing, the newsletter claim and the number of readers, which had no source.
- The stock drawings and the DM Sans font.
