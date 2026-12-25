# Lakshya Devjani — Portfolio

An original Graphite & Cobalt cybersecurity portfolio built with **React + Vite + React Router**, with a working portfolio terminal and an optional interactive desktop.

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

## LakshyaOS 3.0

The homepage is a personal portfolio with a working terminal, selected projects,
project details, notebook insights and contact links. The full desktop is accessible
at `/workspace` and the original editorial portfolio remains available at `/recruiter`,
with existing `/about`, `/resume`, `/projects`,
`/stats`, and `/contact` routes unchanged. All content continues to come from
the original `src/data/` files. The Render static deployment stays unchanged.

- Application launcher: **Ctrl/Cmd + K**; desktop apps support dragging, resizing,
  minimising and maximising; mobile uses full-screen apps.
- Both terminal interfaces: type `help` for the allowlisted portfolio commands.
  `workspace` opens the desktop; `open siem` launches its Security Centre. No system shell,
  arbitrary command execution, or network scanning.
- Security Centre: synthetic records and documentation-only IP addresses.
- JESSY: local, deterministic portfolio FAQ and navigation; no LLM or private
  personal-assistant integration. No secrets or backend are required.
- System Monitor: public GitHub API with honest loading/error states.
- Security Lab: optional, self-contained educational questions.
- Recruiter mode: includes Print / Save PDF on the original resume page. No
  standalone PDF is included until an actual file is supplied.

Preferences are stored locally. No production dependencies were added.
Run `npm test` for the model tests and `npm run build` before deploying.
