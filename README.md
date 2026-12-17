# Lovekush Kumar — Futuristic Agentic Portfolio

An interactive, futuristic cyber-HUD developer portfolio for **Lovekush Kumar** (TCS System Engineer & Local-First AI Systems Builder), featuring autonomous UI crawlers, a Gate-First Portfolio Agent, JD Fit Matcher, and Audit Ledger.

## Features

- **Autonomous Crawler Swarm & Neural Backdrop**: Real-time circuit-grid canvas crawlers (`CrawlerBackdrop`) + interactive SVG knowledge graph (`CrawlerMatrix`) with 4 autonomous crawler workers and live telemetry stream.
- **Gate-First Portfolio Agent**: Input safety validator (blocks SSRF / prompt injection), intent classifier, read-only resume connectors, live execution trace, and explicit **Approval Gates** for contact side-effects (`mailto:` / clipboard).
- **JD Fit Matcher & Audit Ledger**: Paste any job description to compute grounded skill/project overlap and review an immutable session ledger of every routed query and gate decision.
- **GitHub Pages Ready**: Configured with `base: './'` in `vite.config.ts` and an automated GitHub Actions deployment workflow (`.github/workflows/deploy.yml`).

## Local Development

```powershell
npm install
npm test
npm run dev
```

## Customize Profile Links

Update `PROFILE.links.linkedin` and `PROFILE.links.github` in [`src/data/resume.ts`](src/data/resume.ts) with your exact profile URLs before pushing.

## Publish to GitHub & GitHub Pages

1. Create a new empty repository on GitHub (for example, `lovekush-portfolio`).
2. Initialize Git and push from this folder:
   ```powershell
   git init -b main
   git add .
   git commit -m "Initial futuristic agentic portfolio"
   git remote add origin https://github.com/<YOUR_USERNAME>/<YOUR_REPO>.git
   git push -u origin main
   ```
3. On GitHub, open **Settings → Pages → Build and deployment → Source** and choose **GitHub Actions**.
4. Every push to `main` automatically runs `npm test`, `npm run build`, and deploys `./dist` to `https://<YOUR_USERNAME>.github.io/<YOUR_REPO>/`.
