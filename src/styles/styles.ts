/*
  Global styles. --section-gap is the one distance between the sections of a page.

  The skip link is hidden above the page until the keyboard reaches it. #main-content
  is its target and not a tab stop, so it shows no outline.

  The accessibility and support buttons float in the free margin of wide windows. Up
  to 1240 px there is no such margin, so they stand side by side in the room kept
  free at the end of the footer and never lie over the text. The accessibility panel
  stays fixed to the window, because the phone menu opens it from any place.
  The files in public/a11y and public/support are copies shared between sites and
  are left alone.
*/
import { createGlobalStyle } from "styled-components";

export const Styles = createGlobalStyle`

    @font-face {
        font-family: "DM Sans Light";
        src: url("/fonts/dm-sans-300-latin.woff2") format("woff2");
        font-style: normal;
        font-display: swap;
        unicode-range: U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD;
    }

    @font-face {
        font-family: "DM Sans Light";
        src: url("/fonts/dm-sans-300-latin-ext.woff2") format("woff2");
        font-style: normal;
        font-display: swap;
        unicode-range: U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+0304, U+0308, U+0329, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C0, U+2113, U+2C60-2C7F, U+A720-A7FF;
    }

    @font-face {
        font-family: "DM Sans Bold";
        src: url("/fonts/dm-sans-700-latin.woff2") format("woff2");
        font-style: normal;
        font-display: swap;
        unicode-range: U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD;
    }

    @font-face {
        font-family: "DM Sans Bold";
        src: url("/fonts/dm-sans-700-latin-ext.woff2") format("woff2");
        font-style: normal;
        font-display: swap;
        unicode-range: U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+0304, U+0308, U+0329, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C0, U+2113, U+2C60-2C7F, U+A720-A7FF;
    }


    body,
    html,
    a {
        font-family: 'DM Sans Light', sans-serif;
    }


    :root {
        --header-height: 76px;
        --section-gap: 72px;
    }

    @media only screen and (max-width: 767px) {
        :root {
            --header-height: 68px;
            --section-gap: 52px;
        }
    }

    html:has(dialog[open]) {
        overflow: hidden;
    }

    main [id] {
        scroll-margin-top: calc(var(--header-height) + 24px);
    }

    body {
        position: relative;
        height: auto;
        min-height: 100%;
        margin:0;
        padding:0;
        border: 0;
        outline: 0;
        background: #fff;
    }

    a:hover {
        color: #18216d;
    }

    input,
    textarea {
        border-radius: 4px;
        border: 0;
        background: rgb(241, 242, 243);
        transition: all 0.3s ease-in-out;  
        outline: none;
        width: 100%;  
        padding: 1rem 1.25rem;

        :focus-within {
            background: none;
            box-shadow: #2e186a 0px 0px 0px 1px;
        }
    }

    h1,
    h2,
    h3,
    h4,
    h5,
    h6 {
        font-family: 'DM Sans Bold', serif;
        color: #18216d;
        font-size: 2.5rem;
        line-height: 1.18;
        margin: 0;
        text-wrap: balance;

        @media only screen and (max-width: 890px) {
          font-size: 2.1rem;
        }
      
        @media only screen and (max-width: 414px) {
          font-size: 1.8rem;
        }
    }

    p {
        color: #18216d;
        font-size: 1.25rem;
        line-height: 1.5;

        @media only screen and (max-width: 767px) {
          font-size: 1.125rem;
        }
    }

    h1 {
        font-weight: 600;
        font-size: 2.875rem;

        @media only screen and (max-width: 1024px) {
          font-size: 2.4rem;
        }

        @media only screen and (max-width: 414px) {
          font-size: clamp(1.7rem, 7.6vw, 2.1rem);
        }
    }

    a {
        text-decoration: none;
        outline: none;
        color: #2E186A;

        :hover {
            color: #2e186a;
        }
    }
    
    *:focus {
        outline: none;
    }


    .skip-link {
        position: absolute;
        top: -100px;
        left: 16px;
        z-index: 2000;
        padding: 12px 20px;
        border-radius: 0 0 8px 8px;
        background-color: #2e186a;
        color: #ffffff;
        font-weight: 600;
        text-decoration: none;
        border: 2px solid #ffffff;
        transition: top 0.2s ease-in-out;
    }

    .skip-link:focus,
    .skip-link:focus-visible {
        top: 0;
        outline: 3px solid #2e186a;
        outline-offset: 2px;
    }

    #main-content:focus {
        outline: none;
    }

    a:focus-visible,
    button:focus-visible,
    input:focus-visible,
    textarea:focus-visible {
        outline: 3px solid #2e186a;
        outline-offset: 3px;
        border-radius: 4px;
    }

    @media only screen and (max-width: 1240px) {
        body .a11yp.a11yp--left,
        body .supb.supb--left {
            position: absolute;
            bottom: 20px;
            left: 18px;
        }

        body .supb.supb--left {
            left: 78px;
        }

        body .supb--left .supb__panel {
            left: -60px;
        }

        body .a11yp--left .a11yp__panel {
            position: fixed;
            bottom: 16px;
            left: 16px;
            max-height: calc(100vh - 32px);
        }
    }

    @media (prefers-reduced-motion: reduce) {
        *,
        *::before,
        *::after {
            animation-duration: 0.01ms !important;
            animation-iteration-count: 1 !important;
            transition-duration: 0.01ms !important;
            scroll-behavior: auto !important;
        }
    }
`;
