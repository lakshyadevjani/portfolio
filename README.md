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
at `/workspace`, with existing `/about`, `/resume`, `/projects`,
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
- Résumé: includes Print / Save PDF on the regular resume page. No
  standalone PDF is included until an actual file is supplied.

Preferences are stored locally. No production dependencies were added.
Run `npm test` for the model tests and `npm run build` before deploying.

### Project-specific interactive demos

The home project detail dialog, Project Explorer and conventional Projects page all use the same explicit action map in `src/data/projectDemos.js`. There is no default SIEM redirect. Nine local browser labs plus the existing protected DPDP link and the portfolio workspace are available; the private VulnScan project remains overview-only. The standalone Security Centre and local portfolio-assistant apps are unchanged.

The demo implementations reuse the RSA Web Crypto implementation, threat rule matcher, CalmSense simulation calculations, fraud numerical model and fixtures, SIEM 19-event correlation fixture, and the spam lab's trained TF-IDF/classifier parameters. The shared JESSY healthcare demo offers sample vitals, measurement history, CSV export, wellness timing and simulated care request approval. Scripted healthcare questions and the supervisor workflow are clearly marked scripted/simulated (no actual AI, calls, or dispatch). The digital twin repository currently contains a wheat-field model; the portfolio uses its field-scoring and stress indicators, not a fabricated pipeline simulation.

No lab sends visitor-provided input to a server; state resets on reload. The spam classifier supports ASCII text only, and its browser vote parity is verified against 372 fictional messages from the Python lab. To regenerate the model export, run `scripts/export_spam_browser.py` with the original Spam-Detection-Review-Lab's pinned Python environment and local repository path. Source credit for the MIT-licensed upstream spam project is retained. The browser labs are educational, not production or diagnostic services.
