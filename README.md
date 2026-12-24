<p align="center">
  <a href="https://devtechblog.dawidolko.pl/"><img src="docs/readme/banner.webp" alt="DevPulse — Developer Tech Blog: web platform. Modern Developer Tech Blog with React & TypeScript - Practical articles on React, TypeScript, Node.js, DevOps, AI and system design" width="100%"></a>
</p>

# DevPulse — Developer Tech Blog

> **Modern Developer Tech Blog with React & TypeScript** - Practical articles on React, TypeScript, Node.js, DevOps, AI and system design

**DevPulse** is a modern developer tech blog built as a single-page React application with TypeScript, Ant Design and Styled Components. It presents practical engineering articles across categories such as React, TypeScript, Node.js, DevOps, System Design, AI & ML, Web Performance and Career.

The repository demonstrates a clean separation between the data layer and the presentation layer: all blog posts, authors and categories live as typed TypeScript modules under `src/data/`, while components stay purely presentational. Every page is also written as plain HTML during the build, so an article can be read and indexed without JavaScript, and the site is deployed to GitHub Pages automatically.

![React](https://img.shields.io/badge/React-18.2-61DAFB?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-4.9-3178C6?logo=typescript&logoColor=white)
![Ant Design](https://img.shields.io/badge/Ant%20Design-4.24-0170FE?logo=antdesign&logoColor=white)
![Styled Components](https://img.shields.io/badge/styled--components-5.3-DB7093?logo=styledcomponents&logoColor=white)
![License](https://img.shields.io/badge/License-MIT-green)

**[Live site](https://devtechblog.dawidolko.pl/)** · [Screenshots](#screenshots) · [Getting started](#getting-started)

## Features

- **Blog Post Cards**: Post previews grouped by category, with excerpt, tags, author, date and read time
- **Post Detail Pages**: Dedicated route (`/post/:id`) rendering the full article content, with a link to the next article and related ones
- **Category System**: Eight typed categories (React, TypeScript, Node.js, DevOps, System Design, AI & ML, Web Performance, Career), each with its own colour and icon
- **Separated Data Layer**: Posts, authors, categories and their TypeScript interfaces live in `src/data/`, independent of the UI
- **Prerendered Pages**: React Router v5 with real addresses; the build stores each route as HTML with its own title, description, canonical link, structured data and share picture
- **Clear Navigation**: A bar that stays at the top and marks the current section, and a phone menu that keeps the keyboard focus inside
- **Contact Form**: Client-side validation through a custom `useForm` hook and validation rules
- **Policy Pages**: Privacy Policy and Editorial Guidelines as standalone routes
- **i18n Ready**: i18next with browser language detection and English translation files
- **Responsive Layout**: Mobile-friendly design with a menu dialog in the header
- **PWA Manifest**: Web app manifest with 192/512 icons, standalone display and theme colour
- **CI/CD**: GitHub Actions workflow that builds and deploys to GitHub Pages on every push to `main`

## Screenshots

| Home Page | Blog Section |
|---|---|
| ![DevPulse home page with hero section and navigation](docs/screenshots/home.webp) | ![DevPulse blog section showing post cards grouped by category](docs/screenshots/blog.webp) |

## Demo

<p align="center">
  <img src="docs/readme/demo.webp" alt="DevPulse: a short scroll through the live site" width="80%">
</p>

## Technology Stack

### Frontend

- **React 18.2**: Component-based UI library
- **TypeScript 4.9**: Static typing across components and the data layer
- **Styled Components 5.3**: CSS-in-JS styling and global styles
- **Ant Design 4.24**: Base styles and notifications
- **React Router v5.3**: Client-side routing via `BrowserRouter`, with a static HTML file for every route
- **i18next / react-i18next**: Internationalisation with browser language detection

### Build & Tooling

- **React Scripts 5.0 (Create React App)**: Dev server, build pipeline and Jest test runner
- **ESLint**: `react-app` configuration
- **Playwright Core**: Opens the finished build in Chrome to store the pages as HTML and draw the share pictures

### Infrastructure

- **GitHub Actions**: Automated build and deploy workflow (`.github/workflows/deploy.yml`)
- **GitHub Pages**: Static hosting, custom domain configured through `CNAME`

## Getting Started

### Prerequisites

- **Node.js** 22 (the version the deployment uses)
- **npm** >= 6.x (or **yarn** >= 1.22)
- **Git** for version control
- A modern web browser (Chrome, Firefox, Safari, Edge)

### 1. Clone the Repository

```bash
git clone https://github.com/dawidolko/DevTechBlog-Platform-React.git
cd DevTechBlog-Platform-React
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Run

```bash
npm start
```

The app opens at [http://localhost:3000](http://localhost:3000).

To create an optimized production build:

```bash
npm run build
```

The build output is written to the `build/` folder. The last step needs Chrome; set `CHROME_PATH` to use another Chromium.

### Available Scripts

| Command | Description |
|---------|-------------|
| `npm start` | Start development server on port 3000 |
| `npm run build` | Create optimized production build |
| `npm test` | Run tests with Jest |
| `npm run lint` | Check the code with ESLint |
| `npm run typecheck` | Check the types |

### Deployment (GitHub Pages)

This project includes a GitHub Actions workflow that automatically deploys to GitHub Pages on every push to `main`.

**To enable:**

1. Go to your repository **Settings** > **Pages**
2. Under **Source**, select **GitHub Actions**
3. Push to `main` — the workflow will build and deploy automatically

The workflow file is at `.github/workflows/deploy.yml`.

## Accessibility

An accessibility panel changes text size, contrast, font and motion, and remembers the choice on the device. Its button floats in the corner of wide windows; on phones it stands at the end of the page and the menu opens it as well. It sits on top of the markup and does not replace accessible markup.

## Project Structure

```
DevTechBlog-Platform-React/
├── 📁 docs/
│   └── 🖼️ screenshots/       # README preview images
├── 📁 public/                # Static assets, index.html, manifest, CNAME, fonts, SVG icons
├── 📁 scripts/               # Prerendering of the pages, search data, share pictures
├── 📁 src/
│   ├── 🧱 common/            # Reusable UI primitives (Button, Input, TextArea, Container,
│   │                         #   SvgIcon, ScrollToTop) + form hooks and validation rules
│   ├── ⚛️ components/        # Feature components (Header, Footer, BlogCard, BlogSection, CategoryBadge,
│   │                         #   Block, ContentBlock, MiddleBlock, ContactForm)
│   ├── 📝 content/           # JSON content for page sections (Intro, About, Mission, …)
│   ├── 📊 data/              # Data layer — posts.ts, authors.ts, categories.ts, types.ts
│   ├── 🌍 locales/           # i18n translation files (en)
│   ├── 📄 pages/             # Page components (Home, Post, Privacy, Guidelines)
│   ├── 🛣️ router/            # Route configuration, page titles and scrolling
│   ├── 🎨 styles/            # Global styles
│   └── 💻 index.tsx          # Application entry point
├── 📦 package.json           # Project metadata and dependencies
├── ⚙️ tsconfig.json          # TypeScript configuration
└── 📖 README.md              # Project documentation
```

## Data Layer

All blog data is stored in `src/data/` and separated from the presentation layer:

- **`posts.ts`**: Blog post entries with title, excerpt, content, metadata
- **`authors.ts`**: Author profiles
- **`categories.ts`**: Category definitions with their colours
- **`types.ts`**: TypeScript interfaces for all data models

To add a new blog post, edit `src/data/posts.ts` and add an entry to the `blogPosts` array. Its title and description for search engines go to `src/routes-meta.json`; the tests check that both exist and have the right length.

## Support

If DevPulse was useful to you, you can support further work through [GitHub Sponsors](https://github.com/sponsors/dawidolko) or [Buy Coffee](https://buycoffee.to/dawidolko).

## License

[MIT](LICENSE) © [Dawid Olko](https://dawidolko.pl). Fonts and other third-party material keep their own licences, listed in [CREDITS.md](CREDITS.md).

## Author

**Dawid Olko**, Fullstack / AI Developer

[Website](https://dawidolko.pl) · [Portfolio](https://olkodawid.dawidolko.pl) · [CV](https://cv.dawidolko.pl) · [LinkedIn](https://www.linkedin.com/in/dawidolko/) · [GitHub](https://github.com/dawidolko)
