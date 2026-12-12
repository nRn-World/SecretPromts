<div align="center">
  <a href="https://nrnworld.one/SecretPromts/">
    <img src="./logo/logo.png" alt="SecretPrompts Logo" width="110" height="110" />
  </a>

  <h1>SECRET PROMPTS</h1>
  <p>
    <strong>Curated AI Image Prompts, Ready to Copy.</strong><br />
    A dark-mode visual gallery of tested AI prompts with real, uncropped reference results for Nano Banana, Midjourney, Gemini, ChatGPT &amp; DALL-E.
  </p>

  <p>
    <a href="https://nrnworld.one/SecretPromts/">
      <img src="https://img.shields.io/badge/LIVE_GALLERY-nrnworld.one%2FSecretPromts-f59e0b?style=for-the-badge&logo=googlechrome&logoColor=white" alt="Live Website" />
    </a>
  </p>

  <p>
    <img src="https://img.shields.io/badge/React-19.2-61DAFB?style=flat-square&logo=react&logoColor=black" alt="React 19" />
    <img src="https://img.shields.io/badge/TypeScript-5.9-3178C6?style=flat-square&logo=typescript&logoColor=white" alt="TypeScript" />
    <img src="https://img.shields.io/badge/Vite-7.3-646CFF?style=flat-square&logo=vite&logoColor=white" alt="Vite" />
    <img src="https://img.shields.io/badge/Tailwind_CSS-4.1-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white" alt="Tailwind CSS" />
    <img src="https://img.shields.io/badge/Firebase-12-FFCA28?style=flat-square&logo=firebase&logoColor=black" alt="Firebase" />
    <img src="https://img.shields.io/badge/Vercel_API-Serverless-000000?style=flat-square&logo=vercel&logoColor=white" alt="Vercel API" />
    <img src="https://img.shields.io/badge/License-CC_BY--NC_4.0-71717a?style=flat-square" alt="License" />
  </p>
</div>

---

## What is SecretPrompts?

**SecretPrompts** is a high-craft AI prompt gallery built to feel like a modern streaming & art showcase. Instead of guessing what a prompt might generate, visitors browse **tested visual results first**, inspect the exact model and aspect ratio, customize `[variables]` inline, and **copy any prompt in one click**.

🌐 **Explore live:** [https://nrnworld.one/SecretPromts/](https://nrnworld.one/SecretPromts/)

---

## Key Features

| Area | Highlights |
| :--- | :--- |
| **Visual Gallery & Motion Reel** | Full-bleed spotlight Hero, dual opposite-rolling aspect-ratio Marquee, and `aspect-[4/5]` prompt cards that display **100% uncropped artwork** with ambient color glow. |
| **Zero-Duplicate Discovery** | Ranked **Top 10 — Trending Now**, deduplicated **Latest Drops**, and a clean **More to Discover** grid — plus instant search, model filters, and non-empty category pills. |
| **1-Click Copy & Customization** | One-click `Copy Prompt` with copy-as-like tracking, interactive `[variable]` prompt fields, fullscreen **Quick Zoom Lightbox**, and direct `/prompt/<slug>` share links. |
| **Creator & Community Ecosystem** | Google Auth via Firebase, Favorites, Likes, User Profiles, collapsible **Author Program** applications, and a built-in **Admin Dashboard**. |
| **Multi-Language & Mobile-First** | Supports **English, Swedish, German, Spanish & Turkish** with a clean `375px`-tested sticky mobile header and zero horizontal overflow. |
| **SEO & Upload API** | Post-build static SEO generator (`sitemap.xml`, `robots.txt`, per-prompt & category OG pages) plus a rate-limited Vercel serverless API (`/api/prompts`, `/api/admin-key`). |

---

## Tech Stack

- **Frontend:** React 19, TypeScript 5.9, Vite 7 (`vite-plugin-singlefile`), Tailwind CSS 4, Lucide Icons, GSAP
- **Backend & Auth:** Firebase Authentication, Cloud Firestore, client-side smart image compression (`1200px` / `<=180KB`)
- **Serverless API:** Vercel Functions (`api/prompts.ts`, `api/admin-key.ts`) with Firebase Admin & rate limiting
- **Hosting & CI/CD:** GitHub Actions deploying to Firebase Hosting & GitHub Pages

---

## Project Structure

```text
SecretPromts/
├── api/                     # Vercel serverless Upload & Admin Key API
├── public/                  # Static assets
├── scripts/
│   └── generate-seo-pages.mjs  # Generates static prompt/category HTML, OG images & sitemap.xml
├── src/
│   ├── components/          # Hero, Marquee, CinemaRow, PromptCard, Filters, Modals, Admin
│   ├── context/             # AuthContext, PromptContext, LanguageContext
│   ├── data/                # Canonical taxonomy, models, tags & initial seed data
│   ├── firebase/            # Firebase config, Firestore queries, Auth & image compression
│   └── utils/               # Router, SEO meta tags, slugs, clipboard & date helpers
├── firestore.rules          # Security rules (locks privateConfig/*)
└── package.json
```

---

## Getting Started

### Prerequisites

- **Node.js 18+** and **npm**
- A Firebase project configured in `src/firebase/config.ts`

### Local Development

```bash
# Clone the repository
git clone https://github.com/nRn-World/SecretPromts.git
cd SecretPromts

# Install dependencies
npm install

# Start the local dev server
npm run dev
```

### Production Build (App + Static SEO Pages)

```bash
npm run build
```

This bundles the application into `dist/` and automatically runs `scripts/generate-seo-pages.mjs` to generate static `/prompt/<slug>` pages, category landing pages, `sitemap.xml`, `robots.txt`, and `404.html`.

---

## License & Contact

Built and maintained by **nRn World** — [nrnworld.one/SecretPromts](https://nrnworld.one/SecretPromts/)  
Licensed under **CC BY-NC 4.0**. For creator inquiries or DMCA/content reports, contact `bynrnworld@gmail.com`.
