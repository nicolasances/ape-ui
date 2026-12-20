# CLAUDE.md

Ape, the control plane for Agents in the Toto Ecosystem (a front-end for the ape-tasks API). A Toto web app: Next.js (App Router), React, Tailwind, built on the Toto design system.

## UI

UI must use toto-design. Read `node_modules/toto-design/AGENTS.md` before building or changing UI.

- Use toto-design components before writing your own. Check the component index in `AGENTS.md` and the manifest of each component you use (`node_modules/toto-design/manifests/`).
- Style only with toto-design tokens: the `--tds-*` CSS variables or the Tailwind classes of the toto-design preset. Never write a raw color, size or spacing value.
- For API clients, voice and audio, and chat components, use toto-react (`node_modules/toto-react`) before writing your own.

## Structure

| Where | What |
|---|---|
| `app/` | The pages (Next App Router). `layout.tsx` wraps every page in the frame. |
| `app/api/health/` | The health check of the GKE probes and load balancer (see `DEPLOY.md`). Public, and calls nothing downstream. |
| `auth/` | Sign-in with Google and toto-ms-auth: `AuthProvider`, `useAuth`, `AuthGuard`, the login screen. Import only from `auth/index.ts`: this folder is planned to move to toto-react. |
| `components/frame/` | The frame: `AppShell` with the side menu (sidebar on wide screens, header and overlay on phones). |
| `nav/appNav.ts` | The items of the side menu. Each item's label is also the page title in the header on phones. |
| `config/app.ts` | App name, short name, description, version. |
| `config/endpoints.ts` | The backend APIs and their environment variables. |
| `config/theme.ts` | Token values for the few places that cannot use CSS variables (manifest, theme color). |
| `test/` | Mocha tests, mirroring the folders above. |

## How to

- **Add a screen:** create `app/<name>/page.tsx`. Start it with `<Screen>`, and lay it out with `Section`, `Stack` and `Row`. Do not add another `AppShell`: the layout already has one.
- **Add it to the menu:** add an item to `APP_NAV` in `nav/appNav.ts`, with an icon under `public/icons/`.
- **Call a backend API:** add its name to `ApiName` and its `NEXT_PUBLIC_*` variable to `config/endpoints.ts` (and to `.env.example`). Write one client class per API, with methods named after what they do, on top of toto-react's `TotoAPI` (`new TotoAPI(endpoint)`): it adds the signed-in user's token. See `auth/AuthAPI.ts`.
- **Get the signed-in user:** `const { user } = useAuth()`. Every page is behind `AuthGuard`, so `user` is set on any page.
- **Keep data behind the APIs:** `AuthGuard` runs in the browser and only decides what is shown. It does not protect what a server component renders. Fetch user data in the browser through the API clients (the backend checks the token), not in server components.

## Commands

- `npm run dev`: run locally on port 3000 (copy `.env.example` to `.env.local` first)
- `npm run build`, `npm run typecheck`, `npm test`
