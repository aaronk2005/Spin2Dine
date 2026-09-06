# Spin2Dine

Restaurant discovery with a two-stage cuisine/restaurant wheel, direct browsing, budget and distance filters, location suggestions, and a personal shortlist.

Live app: **https://spin2dine.vercel.app**. Updates to `main` deploy through the existing Vercel project.

See [PROJECT_STATUS.md](PROJECT_STATUS.md) for implemented features, validation, and remaining live-account setup.

## Develop

Use Node 22 or later. Install with `npm ci`, copy `.env.example` to `.env`, set `GOOGLE_PLACES_API_KEY`, then run `npm run dev`. The app and API use http://localhost:3000. Set `PORT` to choose another port. A plain city or address works even if autocomplete or GPS is unavailable.

If the checkout is inside OneDrive and dependency loading is slow, keep the runtime on a normal local disk. Source changes belong in this repository.

## Validate

- `npm run check` checks the client, server, and Vercel entry point.
- `npm test` checks filtering, provider errors, photo proxying, browser request contracts, wheel selection math, and the shared Vercel routes with mocked upstream data.
- `npx playwright install chromium` installs the browser for UI tests; `npm run test:e2e` checks responsive layouts, the spin flow, and account interactions. Its Supabase service is simulated; it does not validate a live database or send emails.
- `npm run build` builds the web app into `dist`.
- `npm run build:server` builds the local Node server into `build-server`.
- `npm start` serves those production builds. Run both builds before starting.

## Behavior

Search respects the requested radius, all selected price levels, cuisine, and open-now setting. It never silently widens the radius or removes budget constraints. Missing price data is resolved from Place Details only when a budget is selected; places whose price remains unknown are excluded from a budget-constrained search. Nearby search returns up to one page of provider results; this is a shortlist rather than an exhaustive directory.

Dietary terms guide the provider search, but do not certify ingredients, preparation, or allergen safety. The interface asks users to confirm these directly with the restaurant.

The wheel chooses uniformly from its displayed options and its pointer matches the selected segment. Users can customize their cuisine choices, spin with the center button, and enable optional ticking/chime sounds (off by default). Restaurant respins exclude the last pick whenever another option exists. The reveal includes a brief confetti animation; reduced-motion mode skips the spinning motion and confetti. Search and details requests can be cancelled, and provider failures are distinct from empty results.

Guests save places on this device. Once Supabase is configured, email signup, login, password recovery, and per-user saved places use Supabase Auth and a table protected by row-level security. Device saves can be explicitly imported after login. Recently viewed places stay on the device, separated by account. Opening a restaurant fetches current details. Existing experimental AI and in-memory API routes are retained for compatibility; the redesigned discovery flow does not rely on them or pretend to perform AI verification.

See [SUPABASE_SETUP.md](SUPABASE_SETUP.md) to activate accounts. Without configuration, restaurant discovery and guest saves continue to work; the login dialog explains that accounts are not yet available.

## Deploy

See [DEPLOYMENT.md](DEPLOYMENT.md). Local development and Vercel share the same route implementation. API credentials remain on the server, including for image requests.
