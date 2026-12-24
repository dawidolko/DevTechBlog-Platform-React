# AGENTS.md

Guide for agents working on DevPulse. Add a section per area as conventions
emerge; do not pad sections with content that is not established yet.

## What this project is

A developer blog built with Vite, React 19, TypeScript and plain CSS. During the
build every page is written as static HTML, so it can be read without a script,
and GitHub Pages serves it. Articles, topics and reading paths live in `src/data/`.

Read [README.md](README.md) first: it documents the architecture and the
commands used day to day. The search plan is in [docs/seo.md](docs/seo.md).

## Language

**UI copy and code comments are English.** Labels, buttons, validation messages,
page titles, empty states and error text are all English. User-supplied data is
rendered exactly as entered and never normalised.

## Comments

Comments explain **why**, not what. The code already says what it does.

- Use multi-line block comments for anything that needs explaining; avoid
  trailing one-line comments tacked onto the end of a statement.
- A comment that restates the code is deleted rather than reworded.
- Document the constraint, the trade-off or the failure mode that made the code
  look the way it does: that is the part a reader cannot recover from the code.

## Accessibility

Non-negotiable, and cheap if you keep to the existing components:

- Never remove the global `:focus-visible` outline.
- Decorative icons are `aria-hidden="true"`; a meaningful icon gets a
  visually-hidden text equivalent.
- One `<h1>` per page and no skipped heading levels.
- Every page has `<header>`, `<nav>`, `<main id="main-content">` and `<footer>`,
  with a skip link as the first focusable element.
- Every form control has an associated label; errors use `role="alert"`.
- Honour `prefers-reduced-motion`.

## Static export

The site is exported as static files and served from GitHub Pages. Anything
that needs a server at request time will not work. In particular, any value
passed in at build time is compiled into the public bundle: a build-time
"secret" is readable by anyone who opens the page.

## Content

Content is data, not markup. A new article is an entry in `src/data/posts.ts` and
a file `src/data/articles/<id>.md`; it never means editing a component. The
address of a published article never changes.

- Statements need a source; what cannot be confirmed is left out.
- An example marked as checked is run by `tests/examples.test.ts`.
- Nothing is invented: no authors, reader counts or quotes.

## Before finishing

- [ ] `npm run verify` succeeds, and `npm run test:browser` after a visible change.
- [ ] New content went into `src/data/`, not into a component.
- [ ] No secrets committed.
- [ ] Copy is English.
