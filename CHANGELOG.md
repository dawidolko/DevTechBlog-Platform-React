# Changelog

## 2.1.1 (2026-12-26)

New pictures for shared links.

- Shared links have a new picture: the page itself above a band with the logo, the name and the address.

## 2.1.0 (2026-12-25)

The look from before version 2.0.0 is back and lightly polished. Colours, typeface, order of sections and texts stay.

### Added

- A link to the next article under every article.
- A share picture for every article, drawn during the build from its title, topic and drawing.
- Date, topic and tags in the structured data of articles, read from the finished page.
- An own drawing for the system design article, which shared one with web performance.
- Tests of the posts and their search data, `npm run lint` and `npm run typecheck`.

### Changed

- One distance between all sections. The first article cards start about 750 px higher on a desktop.
- The bar stays at the top and marks the current section. The phone menu is a dialog that keeps the focus inside and closes with Escape.
- The whole article card is a link, its drawing lifts on hover, and a line in the colour of the topic closes the cover.
- Line icons replace the emoji of the topics, initials replace the emoji of the authors.
- Up to 1240 px the accessibility and support buttons stand at the end of the page instead of over the text. The phone menu opens the accessibility settings too.
- Pages are part of the main bundle, so the page no longer turns empty for a moment while it starts or changes.

### Fixed

- Lists inside articles ran together into one paragraph, and the points under the three frameworks of the communication article were missing.
- The mission text lost its beginning, because the translation library cut everything before a colon.
- Article dates could show the day before in time zones west of Greenwich.

### Removed

- Animations that faded the sections in while scrolling, together with `react-awesome-reveal`.

## 2.0.0 (2026-12-24)

A rebuild of the whole site with a new look. It was withdrawn the same day and stays in the history under the tags `v2.0.0` and `v2.0.1`.
