# Aqua Market

A front-end ornamental & pet fish marketplace — buy, sell, and trade. Built with plain HTML, CSS, and JavaScript (no build step, no framework, no backend).

## Opening the site

Unzip the folder and double-click `index.html` — it runs straight from your file system in any modern browser. An internet connection is needed to load the Montserrat font and the fish photos (see "Images" below); the logo and hero photo are bundled locally and always work offline.

## Pages

- **index.html** — Home: hero, featured listings, trust section, testimonials, CTA.
- **marketplace.html** — Full listings grid with search, species filter, sale/trade filter, and sort.
- **sell.html** — List a fish for sale or trade, with a live-updating preview card as you type.
- **how-it-works.html** — Detailed Buy / Sell / Trade walkthroughs (each with its own numbered steps) plus an FAQ accordion.

The site is fully responsive, with dedicated breakpoints for tablet (1024px), large phone (860px, where the nav collapses to the hamburger menu), phone (640px), and small phone (400px). Modals become bottom sheets and the reservations drawer goes full-width below 640px.

## How the demo functionality works

There's no server, so "buy," "sell," and "trade" are simulated entirely in the browser using `localStorage`:

- **Listing a fish** (`sell.html`) saves your new listing to `localStorage` and it immediately appears on the marketplace, on top of the 10 seed listings.
- **Reserving a fish / proposing a trade** opens a short form (name + contact, and an offer description for trades). Submitting adds it to "My Reservations" (the bookmark icon in the nav) — this is a request log only, no payment is processed or collected anywhere.
- Clear a browser's `localStorage` for this page (or open in a private window) to reset back to the original 10 seed listings and an empty reservation list.

## Structure

```
aqua-market/
├── index.html
├── marketplace.html
├── sell.html
├── how-it-works.html
├── css/
│   └── style.css        design system + all component/section styles
├── js/
│   ├── data.js           seed listings + localStorage helpers
│   └── main.js            nav, animations, modals, filters, forms
└── assets/images/
    ├── logo.png           your uploaded logo, background-trimmed
    ├── hero-banner.jpg     your uploaded hero photo, optimized
    └── favicon.png
```

## Images

- **Logo & hero photo** are your uploaded files, processed locally (logo had its white margin auto-cropped; hero was re-encoded as an optimized JPEG).
- **The 10 marketplace listing photos** (betta, goldfish, koi, arowana, discus, flowerhorn, angelfish, tetra, corydoras) are hot-linked from Pexels' free-to-use CDN, so they need an internet connection to load. If you'd rather have them bundled locally, download each and update the `image` field in `js/data.js` to point at your own `assets/images/...` file.

## Notes for further work

- Species filter options and the "Other" species field in the sell form are ready to extend — add options directly in `marketplace.html` and `sell.html`.
- Currency is Philippine Peso (₱); change the `peso()` helper in `js/main.js` to switch currencies.
- Colors, spacing, and type scale are all CSS custom properties at the top of `css/style.css` under `:root`.
