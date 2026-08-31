# Pagefind Search Implementation

This document describes the Pagefind search feature used on the EcofriendlyCoffee archive site and explains how it is built so it can be reused on other Astro websites as a requirement and implementation reference.

## Purpose

The site includes a full-text article search that lets visitors find archived posts quickly without requiring a server-side search backend.

The implementation uses Pagefind, a static-site search engine designed for SSGs such as Astro. It indexes the generated HTML and provides a fast client-side search experience with minimal runtime overhead.

## Goals

- Provide article search across the static archive
- Keep search lightweight and static-site friendly
- Match the Pagefind recommended modal/search overlay interaction pattern
- Avoid layout shift and preserve the page structure
- Work across desktop and mobile layouts
- Support both light and dark themes
- Integrate cleanly into the existing Astro header navigation

## Requirements

### Functional requirements

- Search should work on all published pages in the generated site
- Search should find article content, titles, and section text
- Results should open as a focused modal overlay, not as an inline dropdown that pushes the layout
- Search should be keyboard accessible via Ctrl/Cmd + K
- Search should be theme-aware and readable in both light and dark mode
- Search should behave well on narrow viewport/mobile screens

### Non-functional requirements

- Search index should be generated during the production build
- Indexing should not require a backend service
- The feature should be static and deployable to a CDN or static host
- Search should remain performant even with a large archive
- Search UI should be easy to copy to similar Astro sites

## Architecture

The implementation is built with these parts:

1. Pagefind dependency
2. Astro build pipeline
3. Global head asset loading
4. Header-mounted trigger and modal
5. Theme-aware styling overrides
6. Postbuild indexing step

## Package setup

Pagefind is installed as a dev dependency in the project.

Example dependency pattern:

```json
{
	"devDependencies": {
		"pagefind": "^1.x"
	}
}
```

The build process then runs Pagefind over the generated static output.

## Build integration

The project expects a static build step followed by Pagefind indexing. The usual workflow is:

```bash
npm run build
npx pagefind --site dist
```

This is done in the project scripts. The generated search index is placed under the static output directory, usually `dist/pagefind`.

The important thing is that the search engine runs against the built HTML, not against the source Markdown files.

## Astro integration

The site loads Pagefind’s Component UI assets globally in the document head.

Relevant pattern:

```astro
<link rel="stylesheet" href="/pagefind/pagefind-component-ui.css" />
<script src="/pagefind/pagefind-component-ui.js" type="module"></script>
```

This makes the Pagefind web components available throughout the site.

## UI pattern

The preferred interaction pattern is the Pagefind Component UI modal, using:

```astro
<pagefind-modal-trigger>
<pagefind-modal></pagefind-modal>
```

This is better than the legacy default search UI because it matches the modal overlay behavior users expect from a site-wide search.

The modal opens above the page content, centered on the viewport, and does not participate in the document flow. This prevents layout shift and keeps the header/navigation stable.

## Header implementation

The header is the place where the search trigger is mounted. The structure is similar to:

```astro
<div class="search-widget" aria-label="Article search">
  <pagefind-modal-trigger
    class="search-trigger"
    placeholder="Search archive"
    hide-shortcut="false"
    shortcut="mod+k">
  </pagefind-modal-trigger>
  <pagefind-modal class="search-modal"></pagefind-modal>
</div>
```

This keeps the search control visible in the main site navigation while allowing the actual search interaction to happen in a modal overlay.

## Styling approach

The modal is styled with CSS custom properties to match the site theme.

Important Pagefind variables used in this project include:

- `--pf-background`
- `--pf-text`
- `--pf-border`
- `--pf-hover`
- `--pf-modal-backdrop`
- `--pf-modal-max-width`
- `--pf-modal-max-height`
- `--pf-modal-top`
- `--pf-input-height`
- `--pf-font`

Example:

```css
.search-modal {
	--pf-modal-max-width: 760px;
	--pf-modal-max-height: min(78vh, 560px);
	--pf-modal-top: 12vh;
	--pf-background: #ffffff;
	--pf-text: #111827;
	--pf-border: rgba(59, 130, 246, 0.7);
	--pf-modal-backdrop: rgba(15, 23, 42, 0.32);
}
```

This allows the modal to match the visual language of the site while preserving the Pagefind component’s internal behavior and accessibility structure.

## Light and dark mode handling

The design uses theme-specific overrides so the modal stays legible in both modes.

- Light mode: white or soft neutral panel, dark text, blue focus border
- Dark mode: darker panel, bright text, subtle border and hover states

This is done through CSS selectors tied to the site’s theme classes, such as `.light-mode` and `.dark-mode`.

## Mobile behavior

The mobile implementation adds responsive rules so the search remains usable on narrow screens:

- the search trigger can sit on a full-width row
- the modal remains centered and readable
- the navigation menu can maintain a solid background when expanded
- the search control does not crowd the header controls

This is controlled with media queries and mobile-specific styles, rather than changing the component logic itself.

## Accessibility

The Pagefind UI already provides keyboard support and interaction semantics, but the site integration adds the expected structure around it:

- search trigger within the navigation
- label/aria context on the widget
- keyboard shortcut support via `shortcut="mod+k"`
- modal behavior that is easier to focus and navigate than inline search results

## Operational notes

### Build flow

A typical requirement flow for another Astro site is:

1. install `pagefind`
2. add the Pagefind CSS/JS includes to the global site head
3. add Pagefind modal trigger + modal markup in the navigation/header
4. style the modal using CSS variables to match the site theme
5. run the production build
6. run Pagefind against the static output
7. verify the search trigger works on desktop and mobile

### Production checklist

- `pagefind` present in package dependencies
- build script completes without errors
- static output includes `/pagefind` generated assets
- search trigger visible in layout
- modal opens and closes correctly
- modal styles work in light/dark mode
- keyboard shortcut works
- mobile viewport remains usable

## Recommended reuse pattern for other Astro sites

For future Astro projects, the recommended baseline is:

```astro
<link rel="stylesheet" href="/pagefind/pagefind-component-ui.css" />
<script src="/pagefind/pagefind-component-ui.js" type="module"></script>
```

```astro
<div class="site-search">
  <pagefind-modal-trigger
    class="search-trigger"
    placeholder="Search archive"
    hide-shortcut="false"
    shortcut="mod+k">
  </pagefind-modal-trigger>
  <pagefind-modal class="search-modal"></pagefind-modal>
</div>
```

```css
.search-modal {
	--pf-background: #fff;
	--pf-text: #111827;
	--pf-border: rgba(59, 130, 246, 0.7);
	--pf-modal-backdrop: rgba(0, 0, 0, 0.35);
	--pf-modal-max-width: 760px;
	--pf-modal-top: 12vh;
}
```

Then run the normal site build and Pagefind indexing step.

## Summary

This site uses a static-site-friendly search architecture based on Pagefind’s Component UI. It is designed to feel like a modern modal search experience while staying lightweight, accessible, and easy to port to other Astro websites.

The core idea is simple: build the site, index the generated HTML, and surface the result via a lightweight site header trigger that opens a centered modal overlay.
