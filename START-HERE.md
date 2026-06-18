# Start here 👋

You don't need to understand the code. This file is the only thing you need.

## What you have right now

A finished app for **Followup.ai** — it records sales calls, turns them into
notes automatically, and files everything into your CRM. **It already runs**
in "demo mode" with fake sample data so you can see exactly what it looks like:

```
cd /Users/brandon/followup-ai
npm run dev
```

Then open **http://localhost:3100** in your browser. Click around — the landing
page, the dashboard, settings. Nothing here costs money or touches a real
account yet. It's all pretend data.

## To make it real

The app plugs into 5 outside services (think of them like Lego pieces). Each
one, you sign up for, copy a couple of "keys" (long passwords), and paste them
into **one file**: `.env.local` (it's already created for you, sitting in the
project folder). You just fill in the blanks after each `=` sign and save.

> After pasting keys, stop the app (Ctrl+C in the terminal) and run
> `npm run dev` again so it picks them up.

Do them top to bottom. **Steps 1–5 are required** to make it actually work.
6–8 are optional / later.

---

### ✅ 1. Supabase — the database + login (FREE)
This stores users and meetings, and handles people logging in.
- Go to **supabase.com** → create a free account → "New project".
- Once it's made, open **Project Settings → API**. Copy these into `.env.local`:
  - `Project URL` → paste after `NEXT_PUBLIC_SUPABASE_URL=`
  - `anon public` key → paste after `NEXT_PUBLIC_SUPABASE_ANON_KEY=`
  - `service_role` key → paste after `SUPABASE_SERVICE_ROLE_KEY=`
- Then set up the tables: in Supabase, open the **SQL Editor**, click "New
  query", open the file `supabase/migrations/0001_init.sql` from this project,
  copy ALL of it, paste it in, and click **Run**. (One time only.)

### ✅ 2. Anthropic — the AI brain (PAY AS YOU GO, cheap)
This is what reads the call and pulls out the important info.
- Go to **console.anthropic.com** → sign up → add a little credit (a few
  dollars goes a long way) → **API Keys** → "Create Key".
- Paste it after `ANTHROPIC_API_KEY=`.

### ✅ 3. AssemblyAI — turns the audio into text (FREE credit to start)
This listens to the call recording and writes down what was said.
- Go to **assemblyai.com** → sign up → copy your API key from the dashboard.
- Paste it after `ASSEMBLYAI_API_KEY=`.

### ✅ 4. HubSpot — the CRM the notes get filed into (FREE developer account)
This is where contacts and call notes end up.
- Go to **developers.hubspot.com** → create a developer account → create an
  app. In the app's **Auth** tab:
  - Copy the **Client ID** → paste after `HUBSPOT_CLIENT_ID=`
  - Copy the **Client secret** → paste after `HUBSPOT_CLIENT_SECRET=`
  - Add this redirect URL in HubSpot:
    `http://localhost:3100/api/integrations/hubspot/callback`

### ✅ 5. Zoom — where the calls come from (FREE)
This sends us the recording when a meeting ends.
- Go to **marketplace.zoom.us** → "Develop" → "Build App" → choose a
  **Server-to-Server OAuth** or **General** app.
  - Copy **Client ID** → `ZOOM_CLIENT_ID=`
  - Copy **Client Secret** → `ZOOM_CLIENT_SECRET=`
  - In the app's **Feature → Event Subscriptions**, you'll get a
    **Secret Token** → `ZOOM_WEBHOOK_SECRET_TOKEN=`
  - Point its webhook at: `http://localhost:3100/api/webhooks/zoom`
    (for testing you'll need a tunnel like ngrok; or set it to your real
    website address once you've done step 8).

---

### 6. Lemon Squeezy — only when you want to CHARGE customers (later)
Skip this until you're ready to sell. It handles payments. You'd paste
`LEMON_SQUEEZY_API_KEY`, `LEMON_SQUEEZY_WEBHOOK_SECRET`, your store id, and the
3 product "variant" ids.

### 7. Google Meet — optional, the harder one
Supporting Meet (in addition to Zoom) needs extra Google setup. Leave it off
unless you specifically need Meet. Zoom alone is plenty to start.

### 8. Put it on the internet (when you're ready)
Right now it only runs on your computer. To give it a real web address, deploy
to **vercel.com** (free): connect the project, and paste the same `.env.local`
values into Vercel's "Environment Variables" screen. Vercel gives you a URL —
use that URL (instead of `localhost:3100`) in the HubSpot and Zoom redirect/
webhook settings above.

---

## The honest summary

- **You can ignore everything except `.env.local`.** Fill in the blanks, save,
  restart. That's the whole job.
- Steps 1–5 = a working app for yourself. Step 6 = charging others. Step 8 =
  live on the web.
- If a key looks wrong or something won't connect, just tell me which step
  you're on and paste the error — I'll sort it out.
