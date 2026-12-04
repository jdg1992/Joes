# Brooklyn Joes Pizza cleaning checklist

A phone-friendly checklist for the Brooklyn Joes Pizza crew. Staff mark opening, daily, closing, and weekly cleaning tasks done with a photo. Managers review the photo, approve it, or send it back with a note. Everyone shares the same list, including from different phones.

## Demo sign-ins

These accounts are created the first time the app starts. The sign-in page shows them too, until someone changes the password.

| Who | Role | Email | Password |
| --- | --- | --- | --- |
| Maya Alvarez | Manager | `maya@brooklynjoes.demo` | `manager-demo` |
| Jordan Blake | Staff | `jordan@brooklynjoes.demo` | `staff-demo` |
| Sam Okonkwo | Staff | `sam@brooklynjoes.demo` | `staff-demo` |

You can also tap **Continue** on the sign-in page.

## Run it on your computer

You need [Node.js 20 or newer](https://nodejs.org).

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). You do not need an account with any other service, and you do not need to create a `.env` file.

The app saves its database and photos in a `data/` folder next to the code. That folder is not committed to git. Other phones on the same Wi-Fi can use it while `npm run dev` is running: find your computer's IP address and open `http://THAT-IP:3000`.

Stop the app with Ctrl+C.

## How a shift uses it

1. Maya (manager) adds tasks: name, area, instructions, and how often they repeat. She can assign someone, or leave it for anyone on shift.
2. Opening, daily, and closing tasks show up on every day's list. A weekly task shows up on the weekday she picked (the hood and filters are Fridays).
3. Jordan or Sam opens **Today**, taps a task, takes or chooses a photo, adds an optional note, and taps **Mark complete**. The app records who did it and when.
4. Maya opens **Review**, looks at the photo, and taps **Approve** or **Send back** with a comment.
5. A sent-back task returns to the checklist so the crew can do it again with a new photo.
6. **Board** shows today's done, pending review, approved, and overdue counts. **History** shows any day, including photos.

Due times use the shop clock (`America/New_York` unless you change it):

| Kind | When it appears | Due |
| --- | --- | --- |
| Opening | Every day | 10:30 AM |
| Daily | Every day | 5:00 PM |
| Closing | Every day | 9:30 PM |
| Weekly | The chosen weekday | 5:00 PM |

A task is overdue only if it is still open after that time. A late photo that is waiting for review counts as done and pending review, not overdue.

Yesterday is already filled in with sample photos so History is not empty. Today starts fresh.

## Change the task list

The example tasks live in one file: `lib/seed-tasks.ts`. Most of them are front of house (counter, drinks, tables, condiments, windows, restrooms, floors, trash). Two kitchen jobs are included: scraping the oven, and a Friday hood cleaning.

When the real list arrives, edit that file only. Areas the crew can choose are at the top of the same file. Then reload the demo:

```bash
npm run db:reset
```

Reset deletes checklist history and loads the file again. It also wipes the database named in `DATABASE_URL` if that variable is set.

## Put it on the internet

The free path is:

- [Vercel](https://vercel.com) hosts the website
- [Turso](https://turso.tech) hosts the database (so every phone sees the same tasks)
- Vercel Blob stores the photos

Do this once. After that, the crew only needs the website link.

### 1. Create the database

1. Create a free Turso account at [turso.tech](https://turso.tech).
2. Install the Turso command-line tool.
   - Mac or Linux, in Terminal:

     ```bash
     curl -sSfL https://get.tur.so/install.sh | bash
     ```

   - Windows, in PowerShell:

     ```powershell
     irm get.tur.so/install.ps1 | iex
     ```

3. Close and reopen the terminal, then sign in. A browser window opens.

   ```bash
   turso auth login
   ```

4. Create the database and copy the two secrets. Leave the terminal open so you can paste them into Vercel in the next step.

   ```bash
   turso db create brooklyn-joes
   turso db show brooklyn-joes --url
   turso db tokens create brooklyn-joes
   ```

   The URL looks like `libsql://brooklyn-joes-yourname.turso.io`. The token is a long string. Treat both like passwords. Do not put them in the git repo.

You do not need to create tables yourself. The app creates them the first time someone opens the site.

### 2. Deploy the website

1. Create a free Vercel account and sign in with GitHub: [vercel.com/signup](https://vercel.com/signup).
2. Click **Add New… → Project** and import this repository.
3. Leave the framework as Next.js. Do not change the build command.
4. Open **Environment Variables** and add these before the first deploy:

   | Name | Value |
   | --- | --- |
   | `AUTH_SECRET` | A long random string. On your computer run `node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"` and paste the result. |
   | `DATABASE_URL` | The `libsql://...` URL from Turso. |
   | `DATABASE_AUTH_TOKEN` | The token from `turso db tokens create`. |
   | `APP_TIMEZONE` | `America/New_York` |
   | `ALLOW_DEMO_LOGIN` | `true` while you are trying the demo. Set this to `false` before real use. |
   | `SHOW_DEMO_HINTS` | `true` while you are trying the demo. Set this to `false` before real use. |

5. Click **Deploy** and wait until it finishes. Open the site Vercel gives you (something like `brooklyn-joes.vercel.app`).

The first visit can take a few seconds. The app is creating the tables, the demo people, and the cleaning tasks.

### 3. Turn on photo storage

Without this step, task photos have nowhere permanent to live on Vercel.

1. In the Vercel project, open the **Storage** tab.
2. Create a **Blob** store and connect it to this project.
3. Vercel adds a variable named `BLOB_READ_WRITE_TOKEN`. You do not need to copy it by hand.
4. Open **Deployments**, open the latest deployment menu (⋯), and choose **Redeploy** so the new token is picked up.

Photos are private to the Blob store. The site only shows them after someone is signed in.

### 4. Sign in and try a task

Open the Vercel link on a phone. Continue as Jordan, complete one task with a photo, then continue as Maya and approve it. The board and history update for both people because they share the Turso database.

## Before the real shop uses it

The demo passwords are in this public repository. Before you rely on the app:

1. Sign in as each person and change the password under **Account** (tap the name in the header).
2. In Vercel, set `ALLOW_DEMO_LOGIN` to `false` and `SHOW_DEMO_HINTS` to `false`, then redeploy.
3. Keep `AUTH_SECRET`, `DATABASE_URL`, `DATABASE_AUTH_TOKEN`, and `BLOB_READ_WRITE_TOKEN` only in Vercel's environment settings. Never commit a `.env` file.

`.env.example` lists every variable. Copy it to `.env` only if you want to point your own computer at Turso. Leave it blank to keep using the local `data/` folder.

## Reset the demo

This deletes every user, task, checklist, and local photo, then creates the demo data again. If `DATABASE_URL` points at Turso, it wipes that database too.

```bash
npm run db:reset
```

## Useful commands

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the local site |
| `npm test` | Check due times and the day counts |
| `npm run typecheck` | Check the code for type errors |
| `npm run build` | Build the production site |
| `npm run db:reset` | Wipe and recreate the demo data |

## If something goes wrong

- **Vercel says `Set AUTH_SECRET`.** Add `AUTH_SECRET` in the project settings and redeploy.
- **The page says it could not open the database.** Check that `DATABASE_URL` starts with `libsql://` and that `DATABASE_AUTH_TOKEN` is the database token from `turso db tokens create`, not your Turso account password.
- **Photos fail after deploy.** Create the Blob store, confirm `BLOB_READ_WRITE_TOKEN` exists, and redeploy.
- **A phone photo will not upload.** Use a JPEG or PNG. Very large photos are rejected over 8MB; the app shrinks normal phone photos before saving.
- **“Today” looks like the wrong day.** Set `APP_TIMEZONE` to the shop's time zone, for example `America/New_York`, and redeploy.
- **Port 3000 is already in use.** Run `npx next dev -p 3001` and open [http://localhost:3001](http://localhost:3001).
