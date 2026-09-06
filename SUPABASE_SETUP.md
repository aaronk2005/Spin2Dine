# Activate Spin2Dine accounts

The account integration is implemented. It needs a Supabase project before real users can sign up. Guest discovery, spinning, and saving work without it.

1. Sign in at https://supabase.com/dashboard and create a project named **Spin2Dine**. Keep the database password private.
2. Open the project's SQL Editor and run the contents of `supabase/migrations/202609060001_saved_places.sql` once. This creates the saved-places table and policies that allow each signed-in user to access only their own rows.
3. From the project's Connect/API settings, copy the **Project URL** and **publishable key**. Add them to your local `.env`:

   ```dotenv
   VITE_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
   VITE_SUPABASE_PUBLISHABLE_KEY=YOUR_PUBLISHABLE_KEY
   ```

   A legacy anon key is also accepted via `VITE_SUPABASE_ANON_KEY`. Never use a secret or service-role key in the app.
4. Under **Authentication → URL Configuration**, set the Site URL to `http://localhost:3012` for the current local preview. Add these allowed redirect URLs:

   - `http://localhost:3012/auth/callback`
   - `http://localhost:3012/auth/reset`

   If using another local port, add that origin's two routes too. Before launch, set the Site URL to the HTTPS production origin and allow its `/auth/callback` and `/auth/reset` routes.
5. Enable the Email provider and keep email confirmation enabled. Restart the development server after updating environment variables. Production builds need the same public variables set before building.
6. For public signup, configure a custom SMTP provider in Supabase; its default email service is intended for testing and restricts who can receive emails and how frequently they can be sent.

## Verify the real project

- Sign up, follow the confirmation link, and sign in. Complete email confirmation and reset in the same browser that started the flow (PKCE).
- Save a restaurant, refresh, and check it in another browser after signing in.
- Sign out and verify that account saves are absent from the guest list. Sign into a second account and verify it cannot see the first account's saves.
- Request a password reset, follow the link, set a new password, and sign in with it.
- Check that anonymous requests cannot access `saved_places`, and that an authenticated request cannot read or modify a different user's rows.

The automated browser tests simulate Supabase responses. They exercise the app's forms and saved-place state, but live email delivery and database policies must be verified against the new project. No project has been provisioned or migration applied automatically.

References: [React quickstart](https://supabase.com/docs/guides/auth/quickstarts/react), [password authentication](https://supabase.com/docs/guides/auth/passwords), [row-level security](https://supabase.com/docs/guides/database/postgres/row-level-security), [SMTP setup](https://supabase.com/docs/guides/auth/auth-smtp).
