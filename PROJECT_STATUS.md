# Spin2Dine project status

Production: **https://spin2dine.vercel.app**. GitHub `main` is connected to the existing Vercel project and automatically deploys updates. Hosting configuration and the production auth redirect URLs are documented in [DEPLOYMENT.md](DEPLOYMENT.md).

## Implemented

- Clean, responsive discovery UI with the original spoon-and-smile logo.
- Location suggestions, restaurant browsing, distance/budget/dietary filters, saved places, and recently viewed places.
- Two-stage cuisine and restaurant wheels with cuisine customization, optional sound, a restaurant reveal, and respins that avoid the previous pick when alternatives exist.
- Supabase email signup, login, password recovery, and account-specific saved-place integration. Guest saves remain on the device.
- Shared Express/Vercel restaurant routes, server-side photo proxying, and consistent error handling.

## Account setup still to finish

The local preview has working Supabase public configuration, and the live project's Auth settings allow email signup with email confirmation. The latest database check reported that `public.saved_places` did not exist. Run `supabase/migrations/202609060001_saved_places.sql` in the project and verify the row-level security policies using two real accounts.

Confirm the email callback/reset URLs and email delivery settings in the Supabase dashboard. See [SUPABASE_SETUP.md](SUPABASE_SETUP.md). Real signup, recovery email delivery, and cross-device account saves still need an end-to-end check against the live project. Automated auth tests simulate Supabase responses.

Environment files are intentionally excluded from Git. New checkouts and deployments need their own configuration from `.env.example`, including Google server credentials and the two public Supabase values. The preview normally runs at `http://localhost:3012`; use `PORT=3012` or configure redirect URLs for another port.

## Validation

- `npm run check`: TypeScript passed.
- `npm test`: 17 API/unit/runtime tests passed, including the emitted Vercel API running in plain Node ESM.
- `npm run test:e2e`: 15 browser tests passed, including 320–1280px layouts, full and reduced-motion spins, cuisine selection, respins, and account flows.
- `npm run build`: production client build passed. It currently reports a bundle-size advisory worth revisiting as the app grows.
- The spin-to-restaurant flow and photos were also checked with live Google restaurant data.

Use Node 22 or later. Install browser test dependencies with `npx playwright install chromium`. See [README.md](README.md) and [DEPLOYMENT.md](DEPLOYMENT.md) for development and deployment commands.

Older experimental wheel components and in-memory/AI endpoints remain in the repository for compatibility. The active app uses `home.tsx`, `spin-flow.tsx`, and `discovery-wheel.tsx`; avoid changing the retired components when updating the current experience.
