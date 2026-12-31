# Full-Stack MERN Setup — A to Z Master Guide (Zero to Live Demo)

Simple, click-by-click playbook written in plain English. Follow this from Step 1 to the end whenever you build a full-stack MERN project from scratch.

---

## Step 1: Create & Clone the GitHub Repository (Separate Account Setup)

1. Open your browser in the **project/university GitHub profile** (do NOT mix with your personal/SaaS GitHub profile).
2. Click **New Repository**:
   - **Name:** e.g., `northtrip-guidex`
   - **Visibility:** Public or Private
   - Check **Add a license** (optional) and click **Create repository**.
3. Copy the repository URL (`https://github.com/YOUR_USERNAME/YOUR_REPO.git`).
4. Open a terminal inside your projects folder and clone it:
   ```powershell
   git clone [https://github.com/YOUR_USERNAME/YOUR_REPO.git](https://github.com/YOUR_USERNAME/YOUR_REPO.git)
   cd YOUR_REPO
   code .
   ```

---

## Step 2: Create a Free MongoDB Atlas Cloud Database

1. Go to **mongodb.com/cloud/atlas** and sign up / log in.
2. Click **Create** (or **Build a Database**).
3. Choose the **M0 (Free)** cluster tier.
4. Pick the closest **Region** (e.g., **Mumbai / ap-south-1** for Pakistan).
5. Name the cluster (default: `Cluster0`) and click **Create Deployment**.

---

## Step 3: Set Up Database Security (User, Password & IP Access)

1. **Create a Database User:**
   - Left menu → **Database Access** → **Add New Database User**.
   - Enter a **Username** (e.g., `rajawork202_db_user`).
   - Use an auto-generated password (or a strong password without `@` or `#` that break URLs) and save it in Notepad.
   - Click **Create Database User**.
2. **Allow Network Access (IP Whitelist):**
   - Left menu → **Network Access** → **Add IP Address**.
   - Click **Allow Access from Anywhere** (`0.0.0.0/0`), then click **Confirm**.

---

## Step 4: Get the Right Connection String (Fixing Pakistan ISP Error)

1. Go back to **Clusters** → click **Connect** next to `Cluster0`.
2. Click **Drivers** → **Language:** `JavaScript` → **Driver:** `Node.js`.
3. **CRITICAL FIX for `queryTxt ETIMEOUT` error:**
   - Local ISPs in Pakistan often block DNS `TXT` lookups used by `mongodb+srv://`.
   - Turn **ON** the **Legacy URI String** toggle to get the **`mongodb://...`** link with 3 shard addresses.
4. Copy it into Notepad and replace `<db_password>` (including `<` and `>`) with your real password.
   - *(Optional: add your database name after `.net/`, e.g., `...mongodb.net/northtrip?ssl=true&...`)*

---

## Step 5: Install & Connect MongoDB Compass (Desktop GUI)

1. In Atlas → **Connect** → click **Compass** → download and install **Windows 64-bit (10+)**.
2. Open **MongoDB Compass** → click **Add new connection**.
3. Replace the default `localhost` text with your **Legacy `mongodb://...` string**.
4. Give it a **Name** (e.g., `NorthTrip`) and click **Save & Connect**.
   - *DNS backup fix:* Change Windows IPv4 DNS (`Win + R` → `ncpa.cpl`) to **`8.8.8.8`** / **`8.8.4.4`** and run `ipconfig /flushdns`.

---

## Step 6: Create Backend Folder & Install Packages

Open the VS Code terminal inside your project root folder (`YOUR_REPO/`):

```powershell
mkdir server
cd server
npm init -y
npm install express mongoose cors dotenv bcryptjs jsonwebtoken
npm install --save-dev nodemon
```

**What each package does:**
- `express` — builds the REST API server and routes.
- `mongoose` — connects Node.js to MongoDB and enforces schemas.
- `cors` — allows the React frontend to communicate with the Express backend.
- `dotenv` — safely loads secrets from `.env`.
- `bcryptjs` — hashes user passwords before saving them.
- `jsonwebtoken` — creates JWT auth tokens for login sessions.
- `nodemon` — auto-restarts the server on every `Ctrl + S`.

---

## Step 7: Protect Secrets (`.gitignore` & `server/.env`)

1. **Create `.gitignore` in the ROOT folder (`YOUR_REPO/.gitignore`):**
   ```text
   node_modules/
   server/node_modules/
   client/node_modules/
   .env
   server/.env
   client/.env
   ```
   *(Verify `node_modules/` and `.env` turn grey in VS Code Explorer.)*

2. **Create `server/.env`:**
   ```env
   PORT=5000
   MONGODB_URI=paste_your_legacy_mongodb_uri_here
   JWT_SECRET=paste_a_long_random_secret_here
   ```
   Generate a strong `JWT_SECRET`:
   ```powershell
   node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
   ```

---

## Step 8: Connect MongoDB & Create the Basic Server

1. **`server/config/db.js`** — connects Mongoose using `process.env.MONGODB_URI` and exits on failure.
2. **`server/server.js`** — configures `dotenv.config()`, `connectDB()`, `cors()`, `express.json()`, mounts routes, and listens on `PORT || 5000`.
3. **Run & test:**
   ```powershell
   npx nodemon server.js
   ```
   Verify `Server running on http://localhost:5000` and `MongoDB Connected: ac-...`. Open `http://localhost:5000` in your browser to see `{ "message": "API is running!" }`.

---

## Step 9: Push to GitHub & Keep 2 Accounts Separate (`403` Fix)

Run inside the repo folder (NO `--global` flag):

```powershell
cd ..   # back to root folder (YOUR_REPO/)
git remote set-url origin [https://Sulemanx12@github.com/Sulemanx12/YOUR_REPO.git](https://Sulemanx12@github.com/Sulemanx12/YOUR_REPO.git)
git config user.name "Sulemanx12"
git config user.email "your_uni_github_noreply_email@users.noreply.github.com"

git add .
git commit -m "feat: setup express server and mongodb connection"
git push -u origin main
```

- If `git push` still picks the wrong account, open **Windows Credential Manager → Windows Credentials**, delete `git:https://github.com`, and push again.

---

## Step 10: Build Backend MVC Architecture & Median Logic

Organize `server/` cleanly:
- **`models/`** (`User.js`, `Place.js`, `PriceReport.js`, `Trip.js`) — MongoDB schemas.
- **`utils/median.js`** — `calculateMedian(numbers)` sorts prices and picks the middle value so fake outlier quotes (e.g., `22,000 PKR` among `3400–4000 PKR`) never skew displayed rates.
- **`middleware/`** — JWT verification middleware to protect private routes (`POST /api/places/:id/reports`, `/api/trips`).
- **`controllers/`** — Business logic for auth, places, live median recalculation on new reports, and trip saving.
- **`routes/`** — Express route definitions mounted in `server.js` (`/api/auth`, `/api/places`, `/api/trips`).

---

## Step 11: Seed the Database (`server/seed.js`)

Populate realistic data so **every filter combination** (`4 destinations × 2 types × 3 seasons = 24 combos`) returns results:

- Create `server/seed.js` with a demo user (`demo@northtrip.pk` / `demo1234`), all 24 budget stay/food places, and outlier-proof `PriceReport` entries.
- Run inside `server/`:
  ```powershell
  node seed.js
  ```
- Verify output: `Seed complete! Added 24 places (all 24 filter combos covered).`
- *(Note: `◇ injected env (3) from .env` is just the new `dotenv` status log confirming your existing `.env` loaded properly.)*

---

## Step 12: Set Up React Frontend (Vite) & Packages

In the project root (`YOUR_REPO/`):

```powershell
cd client
npm install axios react-router-dom framer-motion lucide-react
```

1. **`client/index.html`** — Load Google Fonts (`Cormorant Garamond` + `Inter`).
2. **`client/src/api.js`** — Single Axios helper pointing to `import.meta.env.VITE_API_URL || 'http://localhost:5000/api'` with a request interceptor that auto-attaches `Authorization: Bearer <token>` from `localStorage`.
3. **`client/src/index.css`** — Matte deep-blue theme (`#070d18` / `#0f1a2b`), floating glass navbar, hairline borders, `tabular-nums` for PKR alignment, bright crisp `.hero-media` (`brightness(0.95)`), light `.hero-scrim`, full-screen `.explore-banner` (`min-height: 100vh`), and `.back-btn`.
4. **`client/src/components/Navbar.jsx`** — Floating frosted-glass navbar with active links and Login/Logout toggle.
5. **`client/src/App.jsx`** — React Router setup + seasonal accent color CSS variable (`--accent`) switcher.

---

## Step 13: Add Live Background Videos (`client/public/videos/`)

To give a real "you are standing there" feel:
1. Download **horizontal 16:9**, single-shot, continuous ambient clips (no cuts, no text, no watermarks).
   - **Recommended size:** 720p HD, **5–12 MB** per clip *(avoid 50 MB+ files so GitHub won't warn and live sites load fast)*.
2. Save them inside `client/public/videos/` with lowercase names:
   - `murree.mp4` (misty pine forest / fog)
   - `nathia-gali.mp4` (falling snow / winter road)
   - `naran.mp4` (alpine slope / flowing glacial stream)
   - `kaghan.mp4` (moving clouds over mountain ridges)
3. Reference them directly as `/videos/naran.mp4` (Vite serves everything inside `public/` at the root URL).

---

## Step 14: Build All 5 Pages (with Framer Motion & Back Buttons)

Inside `client/src/pages/`:
- **`Home.jsx`** — Full-screen live video hero that crossfades dynamically when hovering/selecting destinations (`AnimatePresence`), season pills, and quick Explore CTA.
- **`Explore.jsx`** — Full-screen destination video banner (`100vh`), Back button, 4 filters (`Destination`, `Type`, `Season`, `Max PKR`), and staggered Framer Motion place cards showing live median rates.
- **`PlaceDetail.jsx`** — Back button, place summary with median rate, dated traveler `PriceReport` list, and protected **Add Price Report** form that recalculates the median live.
- **`Planner.jsx`** — Back button, trip calculator (`Stay Total + Food Total = Grand Total → Per Person`), `tabular-nums` alignment, and Save Trip to MongoDB.
- **`Login.jsx`** — Back button + clean Login / Register toggle saving JWT token and user info to `localStorage`.

---

## Step 15: Run Both Servers & Common Troubleshooting

You need **two terminals running at the same time**:
- Terminal 1 (`server/`): `npx nodemon server.js` *(must show `MongoDB Connected` on port `5000`)*
- Terminal 2 (`client/`): `npm run dev` *(opens `http://localhost:5173`)*

**Quick Fixes:**
- **`ERR_CONNECTION_REFUSED` on `:5000/api/places`** → Backend terminal is stopped. Start `server/` with `npx nodemon server.js`.
- **Empty results on some Explore filters** → Re-run `node seed.js` inside `server/`.
- **Text hidden behind fixed navbar / video too dark** → Ensure `.explore-banner` has `position: relative; overflow: hidden; padding-top: 120px;` and `.hero-media` uses high brightness (`0.95`) with a light `.hero-scrim`.
- **GitHub `GH001: Large files detected (50+ MB)` warning** → Files between 50–100 MB still push, but files over 100 MB are rejected. Compress videos to 5–12 MB (720p) before final deployment.

---

## Step 16: Production Deployment (Render + Vercel — When Ready for Viva)

1. **Backend on Render.com:**
   - New **Web Service** → select repo → **Root Directory:** `server` → **Build:** `npm install` → **Start:** `node server.js`.
   - Add Environment Variables: `MONGODB_URI`, `JWT_SECRET`, `PORT=5000`.
   - Copy the generated backend URL (e.g., `https://northtrip-api.onrender.com`).
2. **Frontend on Vercel.com:**
   - Import repo → **Root Directory:** `client`.
   - Add Environment Variable: `VITE_API_URL` = `https://YOUR-RENDER-URL.onrender.com/api` *(include `/api` at the end)*.
   - Deploy.
3. **Demo Tip:** Render free tier sleeps after 15 minutes of inactivity. Open the live URL 2–3 minutes before your viva to wake the backend up.

---

## Quick Naming Rules
- **Folders:** lowercase (`server`, `config`, `models`, `controllers`, `routes`, `middleware`, `client`, `pages`, `components`)
- **Mongoose Models & React Components:** `PascalCase` (`User.js`, `Place.js`, `Navbar.jsx`, `Home.jsx`)
- **Routes, Controllers & Helpers:** `camelCase` (`db.js`, `median.js`, `authController.js`, `placeRoutes.js`)
- **Secrets:** `.env` (always inside `.gitignore`)

---

## Daily Progress Log
- **Day 1 (Done):** Steps 1–9 — MongoDB Atlas + Compass + Express server + isolated GitHub push.
- **Day 2 (Done):** Steps 10–15 — Backend MVC + Median Truth algorithm + 24-place seed script + React Vite UI + Framer Motion + 4 live destination videos + full GitHub backup push.
- **Next (Before Viva):** Optional video compression (5–12 MB each) + Step 16 deployment on Render & Vercel.