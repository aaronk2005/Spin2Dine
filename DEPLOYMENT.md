# Deploy Spin2Dine

The app retains its React/Vite + Express architecture and Vercel deployment configuration.

## Vercel

Production URL: **https://spin2dine.vercel.app**. The existing `spin2dine` project is connected to `aaronk2005/Spin2Dine`; pushes to `main` deploy to production. Keep this project and URL for future updates. The old `spin2dine.org` domain currently does not resolve; use the Vercel URL.

Production has `GOOGLE_PLACES_API_KEY`, `VITE_SUPABASE_URL`, and `VITE_SUPABASE_PUBLISHABLE_KEY` configured. The old `VITE_GOOGLE_PLACES_API_KEY` setting was removed. Configure Supabase's Site URL as `https://spin2dine.vercel.app` and allow `https://spin2dine.vercel.app/auth/callback` and `https://spin2dine.vercel.app/auth/reset`, alongside any local development redirect URLs.

Server imports reachable from `api/index.ts` must use explicit `.js` extensions and relative paths for app modules. Vercel emits these TypeScript files as native Node ESM; extensionless imports and Vite aliases can work locally but fail in the deployed function. The emitted-runtime test checks this without the TypeScript runtime loader.

Import the repository into Vercel and set `GOOGLE_PLACES_API_KEY` as a server environment variable. The existing `vercel.json` builds the static app from `package.json`, builds `api/index.ts` as the function, routes `/api/*` to that function, serves static files, and falls back to `index.html` for client routes.

`api/index.ts` and the local server both use `registerRoutes`, including the shared Places router. This avoids the previous difference between local and production API behavior. `npm run check` includes the function entry point, and `npm test` exercises its search, details, and unknown-route behavior.

Enable the Google Places and Geocoding services needed by the API key. Keep the key in `GOOGLE_PLACES_API_KEY`; do not add a `VITE_` prefix to new secrets. The old server-side fallback for `VITE_GOOGLE_PLACES_API_KEY` remains for compatibility with existing deployments. Optional AI keys are needed only for the retained experimental endpoints.

Run `npm run check`, `npm test`, and `npm run build` before deployment. Vercel's actual hosted routing and environment should be smoke-tested after deployment. No public deployment is performed by local builds.

## Local production server

Run:

```sh
npm ci
npm run build
npm run build:server
npm start
```

The default port is 3000 and can be changed with `PORT`. Web assets are served from `dist`, while server output lives in `build-server` so it cannot overwrite the Vercel function entry point.

For accounts, complete [SUPABASE_SETUP.md](SUPABASE_SETUP.md), set `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` in Vercel before building, and add the deployed origin's auth callback and reset URLs to Supabase. These two values are public browser configuration. Never expose a Supabase service-role or secret key.

The existing in-memory preferences, favorites, history, and experimental AI endpoints are legacy compatibility routes, not the account backend. The UI uses Supabase Auth and the RLS-protected `saved_places` table for signed-in users, and browser storage for guests.
