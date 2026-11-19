# Australia-Aid — Frontend + Supabase

This is a frontend-only React/Vite version of the supplied Australia-Aid website. The old Express backend and local JSON user database have been removed. Supabase provides hosted authentication and the profiles database.

## Folder structure

- `src/components/layout/` — shared brand/layout components
- `src/components/ui/` — reusable UI primitives (Button, Card, FormField) and component styles
- `src/context/` — global authentication context
- `src/lib/` — Supabase client/configuration
- `src/App.jsx` — page routing and website pages
- `src/App.css`, `src/index.css` — UI/UX styles and global design
- `public/` — static images/icons
- `supabase/schema.sql` — database, RLS, profile creation trigger
- `dist/` — generated production build (created after `npm run build`)

## 1. Set up Supabase

1. Visit https://supabase.com and sign in/create an account.
2. Create a project (name it `Australia-Aid`; choose a secure database password and region close to your users).
3. In project dashboard open **SQL Editor → New query**.
4. Open `supabase/schema.sql` from this ZIP, copy all its contents, paste into the SQL editor, then click **Run**.
5. Go to **Project Settings → API** (or **Connect**) and copy the **Project URL** and the public **anon/publishable key**. Use only the public key in the frontend. Never place a `service_role` key in this app.

## 2. Configure administrator account (fixed admin identity)

The frontend does not store a fixed admin password. It uses Supabase Auth, which safely validates credentials. To create the administrator:

1. In Supabase go to **Authentication → Users → Add user → Create new user**.
2. Create the fixed admin account with your chosen admin email and password. Confirm the user if your dashboard offers a confirmation option.
3. After creation, go to **SQL Editor** and run the following, replacing the email with the exact administrator email:
   ```sql
   update public.profiles
   set role = 'admin'
   where email = 'your-admin-email@example.com';
   ```
4. To check the role:
   ```sql
   select email, role from public.profiles where email = 'your-admin-email@example.com';
   ```
   It should return `admin`.
5. Sign in at your website's **Admin sign in** page. The admin is routed to `/admin/dashboard`. All ordinary registrations are assigned `user` role and cannot assign themselves administrator privileges.

The admin account's email/password are fixed by the account you create in Supabase, not embedded in JavaScript. Change/reset the password in Supabase Auth if necessary.

## 3. Run locally

1. Install Node.js LTS (recommended Node 22 or newer): https://nodejs.org
2. Extract this ZIP and open the project folder in VS Code.
3. Open a terminal in the project root.
4. Run:
   ```bash
   npm install
   ```
5. Copy `.env.example` to `.env` and fill:
   ```env
   VITE_SUPABASE_URL=https://YOUR-PROJECT.supabase.co
   VITE_SUPABASE_ANON_KEY=YOUR_PUBLIC_ANON_OR_PUBLISHABLE_KEY
   ```
6. Start development:
   ```bash
   npm run dev
   ```
7. Vite prints a local URL (usually `http://localhost:5173`). Open it in your browser.

## 4. Deploy to Vercel

1. Create a GitHub repository for this project.
2. Upload/push the project files. Do **not** upload `.env` (it is ignored).
3. Sign in to https://vercel.com and choose **Add New → Project**.
4. Import the GitHub repository.
5. Framework preset: **Vite**. Build command: `npm run build`. Output directory: `dist`. Install command: `npm install`.
6. In Vercel project **Settings → Environment Variables**, add:
   - `VITE_SUPABASE_URL` — your Supabase Project URL
   - `VITE_SUPABASE_ANON_KEY` — your public anon/publishable key
   Apply to Production, Preview and Development as needed.
7. Click **Deploy**.
8. After deployment, if you change environment variables, redeploy the latest deployment.
9. In Supabase **Authentication → URL Configuration**, set **Site URL** to your Vercel domain, e.g. `https://your-project.vercel.app`, and add that domain under **Redirect URLs**. For local dev add `http://localhost:5173/**`.
10. Test: open the site in an incognito browser, create a user account, confirm email if enabled, sign in, sign out, and test admin separately.

## 5. Deploy alternative: Netlify

1. Push to GitHub and import the repository into Netlify.
2. Build command: `npm run build`; publish directory: `dist`.
3. Add the two `VITE_` variables under **Site configuration → Environment variables**.
4. Add a redirect rule so React Router deep-links work. Create `public/_redirects` with:
   ```
   /*  /index.html  200
   ```
5. Deploy, then set the Supabase Site URL/Redirect URLs to the Netlify domain.

## Security and limitations

- Supabase Auth handles password verification and session storage; passwords are never stored in this app's profiles table.
- The frontend contains only the public Supabase anon/publishable key. RLS protects profile access.
- Admin profile access is permitted by a SQL security-definer helper. The admin role must be set manually in SQL by the project owner.
- This is frontend-only, so do not store private API keys or secrets in `VITE_` variables.
- This version preserves the site and user/admin authentication + admin user directory. Local file storage/Express API have been removed.
