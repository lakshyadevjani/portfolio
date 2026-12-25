# Lakshya Devjani — Portfolio

A minimalist editorial-style portfolio built with **React + Vite + React Router**, modeled after the clean light-mode *Future Imperfect* layout.

## Local Development

```bash
npm install
npm run dev
```

## Production Build

```bash
npm run build
npm run preview
```

## Easy Customization

All content is separated under `src/data/`:

- `src/data/site.js` — Name, email, GitHub/LinkedIn links, bio, navigation, and contact greetings.
- `src/data/about.js` — About intro, interests, and goals.
- `src/data/resume.js` — Education, bug bounty / security labs, filterable skills, and certifications.
- `src/data/projects.js` — Project order, categories, descriptions, tech tags, repo links, and preview image paths.

### Adding Your Profile Photo

1. Place your headshot at `public/images/me.jpg`.
2. In `src/data/site.js`, change `avatarImage: null` to `avatarImage: '/images/me.jpg'`.

### Replacing Project Preview Images

Each project currently displays a custom SVG banner under `public/images/projects/`. Replace any SVG with a PNG/JPG screenshot (e.g., `siem.png`) and update `image` in `src/data/projects.js`.

## Deployment

Includes SPA deep-link rewrite configs so direct visits to `/resume`, `/projects`, `/stats`, `/about`, and `/contact` never return 404:

- **Render Static Sites**: uses `render.yaml` (`/* -> /index.html`).
- **Netlify**: uses `public/_redirects` (`/* /index.html 200`).
