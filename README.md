# XENIA'27 — Frontend

Official frontend repository for **PCSB / CSI XENIA'27**.

## Tech Stack
- **Next.js 16** (App Router)
- **React 19**
- **JavaScript** (`.js` / `.jsx`)
- **Tailwind CSS v4**
- **ESLint**

> Requires **Node.js >= 20.19** (or **>= 24**).

## Getting Started

```bash
npm ci
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Available Scripts
| Command | Purpose |
| --- | --- |
| `npm run dev` | Start local development server |
| `npm run lint` | Check code with ESLint |
| `npm run build` | Verify production build |
| `npm run start` | Run the production build locally |

## Project Structure

```text
public/
  images/            # Static images (reference as /images/<file>)
src/
  app/               # Pages and routes (e.g. src/app/about/page.js)
  components/        # Reusable UI components (e.g. src/components/Navbar.jsx)
```

- Use `@/` imports for files under `src/` (e.g. `import Navbar from "@/components/Navbar"`).
- Put images in `public/images/` and render them with `next/image`.
- Use `next/link` (`<Link href="...">`) for internal page navigation.
- Add `"use client";` at the top of a component only if it uses hooks or browser events.

## Contributing & PR Workflow

1. Pull the latest `main` and create a new branch:
   ```bash
   git checkout main
   git pull origin main
   git checkout -b feat/<component-name>
   ```
2. Build your component in JavaScript (`.js`/`.jsx`) using Tailwind CSS (or a `*.module.css` file). Check both **desktop and mobile** layouts.
3. **Avoid editing shared files** (`src/app/layout.js`, `src/app/globals.css`, `next.config.mjs`, `package.json`, `package-lock.json`, `AGENTS.md`) without coordinating first.
4. Make sure both checks pass before pushing:
   ```bash
   npm run lint
   npm run build
   ```
5. Push your branch and open a **Pull Request** targeting `main` with a short description and **desktop + mobile screenshots** (or a short screen recording).
6. Address any review comments on the same branch.

## Before Opening a PR
- [ ] Only files related to your task are changed (no `index.html`, unused assets, or `.env` files)
- [ ] No new dependencies added without approval
- [ ] `npm run lint` and `npm run build` pass cleanly
- [ ] Tested on desktop and mobile viewports
- [ ] Screenshots or recording attached to the PR
