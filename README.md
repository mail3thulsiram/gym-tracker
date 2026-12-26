# Gym tracker

One trainer, many athletes. The trainer signs in. Each athlete gets a private link and logs
their own workouts and meals from their phone, with no password.

## Tech stack

| Part | What we use | Why |
|---|---|---|
| Website + server | Next.js 16, React 19, TypeScript | One project for pages and backend, made for Vercel |
| Design | Tailwind CSS 4 | Same look as before |
| Database | Neon Postgres (free plan) | 1 GB free, no card, connects to Vercel in a few clicks |
| Login | Own login: scrypt password hash + secure cookie | Only one user, so no paid login service is needed |
| Input checks | Zod | Bad data never reaches the database |

## Deploy on Vercel

You need [Node.js](https://nodejs.org) 22 or newer and a Vercel account.

1. **Upload the project.** Open this folder in VS Code, open the terminal and run:
   ```
   npx vercel
   ```
   Sign in and accept the default answers. The site opens but says "Database not connected". That is normal.
2. **Add your secret code.** On vercel.com open the project, then Settings > Environment Variables.
   Add `SETUP_CODE` with a long secret only you know. Choose Production.
3. **Add the free database.** In the project open Storage, choose Neon, pick the Free plan and connect it
   to this project. Leave "Connection Name" empty, so the variable is called exactly `DATABASE_URL`.
4. **Publish.**
   ```
   npx vercel --prod
   ```
   The tables are created by themselves during this step.
5. **Create the trainer login.** Open the site, press "Trainer sign in", and use your `SETUP_CODE`.
   Then add an athlete, open them, and press "Send on WhatsApp".

Always share links from the production address (the one from `--prod`). Preview addresses may ask visitors
to sign in to Vercel.

To publish changes later, run `npx vercel --prod` again. Or push the folder to GitHub and import it in Vercel,
then every push publishes by itself.

## Run it on your laptop

1. Copy `.env.example` to `.env.local`. Paste your Neon connection string and choose a `SETUP_CODE`.
   Tip: make a second free Neon project for testing, so you don't touch real athletes.
2. Run:
   ```
   npm install
   npm run db:setup
   npm run dev
   ```
3. Open http://localhost:3000

## Settings

| Name | Needed | What it does |
|---|---|---|
| `DATABASE_URL` | yes | Added by Neon |
| `SETUP_CODE` | yes | Needed to create the trainer login and to reset a forgotten password |
| `NEXT_PUBLIC_GYM_NAME` | no | The gym name on every page. Redeploy after changing it |
| `GYM_TIMEZONE` | no | Decides when a new day starts. Default `Asia/Kolkata` |

## How the private link stays safe

- Every link has a long random code that can't be guessed.
- A link can only read and change that one athlete's log. The server checks this on every save.
- Anyone who has the link can open it. If it gets shared by mistake, press "Make new link" and the old one stops working.
- Google is told not to list these pages.
- Removing an athlete stops their link too. Their old logs stay in the database.

## Where things are

```
app/            pages (login, setup, reset, trainer/..., a/[token]/... for athletes)
actions/        everything that writes to the database
components/     buttons, forms, workout and diet screens
lib/            login, database, dates, totals
lib/access.ts   decides who may change which log. Read this first
db/schema.sql   the tables
```
