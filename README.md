<!-- ░░░░░░░░░░░░░░░░░░░░░░░░░░░  ShilaTeq  ░░░░░░░░░░░░░░░░░░░░░░░░░░░ -->

<div align="center">

<img src=".github/assets/banner.svg" alt="ShilaTeq — The operating system for stone yards" width="100%" />

<br/>

<h1>🪨 ShilaTeq — Marketing &amp; Documentation Website</h1>

<p><em>The operating system for stone yards.</em><br/>
Your whole yard on one phone — every block, every rupee, every worker, every customer.</p>

<!-- ── Status badges ─────────────────────────────────────────── -->
<a href="https://github.com/GalacticVraj/ShilaTeq/actions/workflows/ci.yml">
  <img alt="CI" src="https://img.shields.io/github/actions/workflow/status/GalacticVraj/ShilaTeq/ci.yml?branch=main&style=for-the-badge&label=CI&logo=githubactions&logoColor=white&color=2EAD33" />
</a>
<img alt="License" src="https://img.shields.io/badge/license-Proprietary-c9922e?style=for-the-badge" />
<img alt="Last commit" src="https://img.shields.io/github/last-commit/GalacticVraj/ShilaTeq?style=for-the-badge&color=8f6f30&logo=git&logoColor=white" />
<img alt="Made in India" src="https://img.shields.io/badge/Made%20in-%F0%9F%87%AE%F0%9F%87%B3%20India-FF9933?style=for-the-badge" />

<br/><br/>

<!-- ── Tech stack ────────────────────────────────────────────── -->
<img alt="Next.js" src="https://img.shields.io/badge/Next.js-16-000000?style=for-the-badge&logo=nextdotjs&logoColor=white" />
<img alt="React" src="https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black" />
<img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript&logoColor=white" />
<img alt="Tailwind CSS" src="https://img.shields.io/badge/Tailwind_CSS-4-38BDF8?style=for-the-badge&logo=tailwindcss&logoColor=white" />
<br/>
<img alt="MDX" src="https://img.shields.io/badge/MDX-docs-1B1F24?style=for-the-badge&logo=mdx&logoColor=white" />
<img alt="Zod" src="https://img.shields.io/badge/Zod-4-3E67B1?style=for-the-badge&logo=zod&logoColor=white" />
<img alt="Playwright" src="https://img.shields.io/badge/Playwright-E2E%20%2B%20a11y-2EAD33?style=for-the-badge&logo=playwright&logoColor=white" />
<img alt="Lighthouse" src="https://img.shields.io/badge/Lighthouse-CI-F44B21?style=for-the-badge&logo=lighthouse&logoColor=white" />
<img alt="Vercel" src="https://img.shields.io/badge/Vercel-deploy-000000?style=for-the-badge&logo=vercel&logoColor=white" />

<br/><br/>

<a href="#-quick-start"><strong>🚀 Quick start</strong></a> ·
<a href="#-project-structure"><strong>📁 Structure</strong></a> ·
<a href="#-site-map"><strong>🗺️ Site map</strong></a> ·
<a href="#-quality-gates"><strong>🧪 Quality</strong></a> ·
<a href="#-environment-variables"><strong>🔐 Config</strong></a>

</div>

---

## ✨ What is this?

This repository is the **public marketing website** for **ShilaTeq** — a mobile-first, multi-tenant ERP built for the way Indian stone yards actually work: on cheap Android phones, in Hindi and English, across patchy shop-floor connectivity, in rupees and GST.

> [!NOTE]
> **This is the website, not the product.** The ShilaTeq platform (the ERP itself) lives in a separate codebase. This repo is the marketing front door: the home page and three product pages (StoneX ERP, StoneVision, Showroom), plus the legal pages.

The site's job is to explain, in plain language, how one platform carries a stone block all the way from the quarry truck to a delivered, GST-compliant invoice — and to turn a visitor into a WhatsApp conversation or a demo.

<div align="center">

| 📇 Give every block an identity | 📶 Keep the shop floor working | 🇮🇳 Handle India-native commerce |
| :---: | :---: | :---: |
| QR-coded blocks &amp; slabs | Offline-first, bilingual EN / हिंदी | GST splits, HSN, ₹ in words |

</div>

---

## 🧱 Tech stack

| Layer | Choice | Why |
| --- | --- | --- |
| **Framework** | [Next.js 16](https://nextjs.org) (App Router, RSC) | Static-first marketing pages with server components; per-route metadata, sitemap, robots &amp; manifest |
| **UI** | [React 19](https://react.dev) + [Tailwind CSS v4](https://tailwindcss.com) | Design-token driven; light-theme locked, motion is progressive enhancement |
| **Language** | [TypeScript 5](https://www.typescriptlang.org) (strict) | `tsc --noEmit` is a CI gate |
| **Content** | [`next-mdx-remote`](https://github.com/hashicorp/next-mdx-remote) | The legal pages are Markdown (`src/content/legal.ts`) |
| **Testing** | [Playwright](https://playwright.dev) + [`@axe-core/playwright`](https://github.com/dequelabs/axe-core-npm) | Navigation, old addresses, a11y, broken-link &amp; responsive E2E |
| **Perf** | [Lighthouse CI](https://github.com/GoogleChrome/lighthouse-ci) | Performance / a11y / SEO / best-practice budgets |
| **DX** | ESLint 9 · Prettier + `prettier-plugin-tailwindcss` | Format &amp; lint enforced in CI |

**Typography** — three voices, loaded via `next/font`: **Fraunces** (editorial display), **Mukta** (the working voice — Latin **and** Devanagari as equal citizens), and **JetBrains Mono** (the "ledger" voice for numbers).

---

## 📁 Project structure

```text
src/app/(cross)/     the site: (home), stonex-erp, stonevision, showroom, legal/[slug]
src/components/cross shared pieces: header, contact, drawn films (FilmLoop, DrawnBand)
src/content/legal.ts Privacy, Terms, Refund
src/vendor/          StoneVision's engine, synced from the app (scripts/sync-stonevision.mjs)
public/film/         the films; the drawn loops are made in the stonex-demo-video project
next.config.ts       security headers and redirects for old addresses
tests/e2e/           Playwright specs
```

---

## 🚀 Quick start

> **Prerequisites:** Node.js **22+** and npm.

```bash
# 1 — install dependencies
npm install

# 2 — run the dev server (Turbopack)
npm run dev
```

Open **[http://localhost:3000](http://localhost:3000)** 🎉

The site needs no configuration.

### 📜 Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the local dev server |
| `npm run build` | Production build |
| `npm run start` | Serve the production build |
| `npm run typecheck` | `tsc --noEmit` — strict type check |
| `npm run lint` | ESLint (Next.js config) |
| `npm run format` | Prettier write |
| `npm run format:check` | Prettier check (CI gate) |
| `npm run test:e2e` | Playwright E2E suite |

---

## 🧪 Quality gates

Every push and pull request runs the full **enterprise quality pipeline** in [`.github/workflows/ci.yml`](.github/workflows/ci.yml) on Node 22 — the build is only green when **all** of these pass:

```mermaid
flowchart LR
    A["🔍 Typecheck"] --> B["🧹 Lint"] --> C["🎨 Format check"]
    C --> D["🏗️ Build"] --> E["🎭 Playwright E2E<br/>nav · a11y · links · responsive"]
    E --> F["💡 Lighthouse CI<br/>perf · a11y · seo · best-practices"]
    classDef g fill:#e5ece2,stroke:#5c7a4a,color:#243a1a;
    class A,B,C,D,E,F g;
```

- **Accessibility** is tested with `@axe-core/playwright` — not an afterthought.
- **Broken links** and **responsive layouts** are covered by the E2E suite.
- **Performance budgets** are enforced by Lighthouse CI ([`lighthouserc.json`](lighthouserc.json)).
- **Security headers** (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`, HSTS) are set in [`next.config.ts`](next.config.ts).

---

## 🗺️ Site map

| Route | Purpose |
| --- | --- |
| `/` | Home |
| `/stonex-erp` | StoneX ERP |
| `/stonevision` | StoneVision, with the live demo |
| `/showroom` | Showroom |
| `/legal/privacy`, `/legal/terms`, `/legal/refund` | Legal pages; the app opens them as `/privacy`, `/terms`, `/refund` |

Addresses of pages removed in December 2026 redirect to these (`next.config.ts`).

---

## 🔐 Environment variables

`NEXT_PUBLIC_SITE_URL` (optional): the canonical URL for metadata, sitemap and share cards.

---

## 🎨 Design principles

- **🕊️ The Honesty Law** — *no fake value may ever render.* Unknown costs show as "N/A," pending gates degrade visibly; nothing is papered over.
- **📱 Mobile-first &amp; bilingual** — built for cheap Android phones and a Hindi-speaking workforce; Latin and Devanagari are equal citizens in the type system.
- **⚡ Performance as a feature** — split font instances, `display: optional`, preloaded LCP text, and Lighthouse budgets in CI.
- **♿ Accessible by default** — skip links, focus-visible styling, and axe-checked pages.
- **🎬 Motion is enhancement** — choreography runs only when JS is live and respects `prefers-reduced-motion`.

---

## ☁️ Deployment

Optimised for [**Vercel**](https://vercel.com), but it's a standard Next.js app — any Node 22 host works:

```bash
npm run build && npm run start
```

---

## 📚 Documentation

The product documentation hub — a 14-part guided tour from block intake to delivered invoice — lives in [`src/content/docs-src/`](src/content/docs-src/) and renders at **`/docs`**. Start with `01_Product_Overview.md` for the narrated demo.

---

## 🤝 Contributing

1. Branch from `main`.
2. Keep the pipeline green: `npm run typecheck && npm run lint && npm run format:check && npm run build && npm run test:e2e`.
3. Open a PR — CI runs the full quality gate on every pull request.

---

## 📄 License

**Proprietary — © ShilaTeq. All rights reserved.** This repository is private product IP and is not licensed for redistribution.

<div align="center">

<br/>

**🪨 ShilaTeq — the operating system for stone yards.**

<sub>Built with Next.js 16 · React 19 · TypeScript · Tailwind v4 — in English &amp; हिंदी.</sub>

</div>
