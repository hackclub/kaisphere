# Kai Sphere

A single-viewport Next.js App Router site with a photo-textured Three.js sphere,
three tiny orbiting chips, and the fixed line “That Awesome.”

## Run locally

Use Node.js 22 or newer (Node.js 24 LTS recommended).

```sh
bun install
bun run dev
```

Open http://localhost:3000. For a reproducible production check:

```sh
bun install --frozen-lockfile
bun run typecheck
bun run build
bun run start
```

## Deploy with Vercel

1. In Vercel, select **Add New → Project** and import `hackclub/kaisphere`.
2. Select the `main` branch and leave the root directory at the repository root.
3. Use the detected **Next.js** framework preset, Node.js 24, and Bun from
   `bun.lock` (`bun install`, then `bun run build`). No environment variables are required.
4. Select **Deploy** when ready.

This repository does not create or modify a Vercel deployment itself.

## Implementation

- `app/page.tsx` and `app/globals.css` retain the latest minimal public design:
  off-white, restrained blue, serif headline, no scrolling, no controls or status labels.
  The supporting desktop copy is enlarged to 18px (16px on short screens);
  the source site's mobile layout continues to hide this copy.
- `components/KaiSphere.tsx` imports Three.js inside a client effect. The original
  r169 geometry, portrait UV projection, lighting, chip sizes, and slow orbit are
  preserved using the pinned `three@0.169.0` package.
- The effect cancels animation frames, disconnects its resize observer, removes
  event listeners, and disposes GPU resources on unmount. Async texture callbacks
  are guarded against unmount. Reduced motion renders a still frame and still
  supports deliberate pointer/keyboard rotation without an animation loop.
- The original `public/kai.png` is copied byte-for-byte. Its circular fallback
  remains visible without JavaScript, without WebGL, on context loss, or on a
  failed Three.js/texture load. The Three.js MIT notice is in `public/THREE-LICENSE.txt`.
- The original Google Fonts stylesheet supplies DM Sans and Instrument Serif;
  Arial/Georgia fallbacks apply when fonts cannot load.

## Source and versions

Ported from https://the-kai-sphere.mihirmaroju.chatgpt.site on 2026-10-21.
Only the authorized public HTML, CSS, JavaScript, photo, and Three.js source/license
were inspected. Hosting-injected challenge scripts and unused legacy styling are
not application source and are excluded. No Sites metadata or credentials are included.

Next.js 16.4.2 and React/React DOM 19.3.1 were verified against the npm registry;
the current stable families were checked against the
[Next.js installation documentation](https://nextjs.org/docs/app/getting-started/installation)
and [React release index](https://react.dev/versions).
Exact installed versions and integrity hashes are captured in `bun.lock`.

## Verification

Verified on 2026-10-21: production build and TypeScript checking passed; the
production server returned the homepage, all eight referenced Next.js assets,
the unchanged PNG and license successfully, plus a 404 for an unknown route.
Source checks confirmed the fixed copy, three chips, slow orbit, fixed viewport,
and absence of removed controls/cycling. npm reported zero known vulnerabilities.
The photo SHA-256 is `a7f0f5d7bfb6e89049ed80dc0b9454578f7c7a19e327df409ced72d659706294`.

Browser/GPU visual QA requires a connected browser; none was available in the
execution environment. Verify the sphere,
drag/arrow-key controls, reduced-motion setting, and mobile layout in your browser
before publishing.
