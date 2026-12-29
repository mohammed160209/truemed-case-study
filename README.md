# TrueMed case study

A static website with three pages:

- `index.html`: the landing page and case study.
- `prototype.html`: the page where visitors try the app.
- `app.html`: the phone app prototype. The prototype page loads it in a frame.

Every medicine, batch and alert in the prototype is invented demo data. The site makes no calls to any backend, so it needs no keys or environment variables.

Built with Vite, React, Tailwind CSS v4, Motion, GSAP and Lenis. Fonts come from Google Fonts (Nunito, Geist, Geist Mono). Apple devices show SF Pro Rounded through the system font.

## Run it on your computer

You need Node.js 20.19 or newer (Node 22 LTS is fine).

```
npm ci
npm run dev
```

Then open the address it prints, usually http://localhost:5173.

To build and check the finished site:

```
npm run build
npm run preview
```

The finished site goes into the `dist` folder.

## Host it on Vercel

1. Put this folder in a GitHub repository, or run `npx vercel` from the folder.
2. In Vercel, import the project. `vercel.json` already sets these, so the defaults work:
   - Framework preset: Vite
   - Install command: `npm ci`
   - Build command: `npm run build`
   - Output directory: `dist`
3. No environment variables are needed.

The pages link to each other with relative paths, so the site works at the root of a domain or in a subfolder. The prototype page's address is `/prototype.html`.

## Where things are

- `src/site/`: landing page (React, `main.tsx`) and prototype page (`proto-page.ts`), with their styles in `site.css` and `proto-page.css`.
- `src/proto/`: the phone app prototype.
- `src/data/`: the invented demo strips and alerts.
- `src/lib/api.ts`: answers the app's checks in the browser from the demo data.
- `public/`: icon and footer artwork.

## Still to fill in before sharing

- The footer's LinkedIn, GitHub and email icons only jump back to the top of the page. Put your links in `src/site/sections/Footer.tsx`.
- The footer's three sources are plain text, with no links.
- The page doesn't say your role, the dates or the Tamasha Fest result yet.
