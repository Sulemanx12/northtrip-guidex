# Full-Stack MERN Setup — A to Z Master Guide (Zero to Live DB)

Simple, click-by-click playbook written in plain English. Follow this from Step 1 to the end whenever you start a brand-new full-stack project.

---

## Step 1: Create & Clone the GitHub Repository (Separate Account Setup)

1. Open your browser in the **project/university GitHub profile** (do NOT mix with your personal/SaaS GitHub profile).
2. Click **New Repository**:
   * **Name:** e.g., `northtrip-guidex`
   * **Visibility:** Public or Private
   * Check **Add a license** (optional) and click **Create repository**.
3. Copy the repository URL (`https://github.com/YOUR_USERNAME/YOUR_REPO.git`).
4. Open a terminal on your laptop (inside `Downloads/` or your projects folder) and clone it:
   ```powershell
   git clone [https://github.com/YOUR_USERNAME/YOUR_REPO.git](https://github.com/YOUR_USERNAME/YOUR_REPO.git)
   cd YOUR_REPO
   code .
   ```
   *(This downloads the empty folder and opens it in VS Code.)*

---

## Step 2: Create a Free MongoDB Atlas Cloud Database

1. Go to **mongodb.com/cloud/atlas** and sign up / log in.
2. Click **Create** (or **Build a Database**).
3. Choose the **M0 (Free)** cluster tier.
4. Pick the closest **Region** (e.g., **Mumbai / ap-south-1** for Pakistan).
5. Give the cluster a name (default: `Cluster0`) and click **Create Deployment**.
   *(Skip loading sample data if you want a clean empty database.)*

---

## Step 3: Set Up Database Security (User, Password & IP Access)

1. **Create a Database User (Credentials):**
   * On the security popup (or left menu → **Database Access** → **Add New Database User**):
   * Enter a **Username** (e.g., `rajawork202_db_user`).
   * Copy the **auto-generated Password** (or set your own strong password without special symbols like `@` or `#` that break URLs) and save it safely in Notepad.
   * Click **Create Database User**.
2. **Allow Network Access (IP Whitelist):**
   * Left menu → **Network Access** → **Add IP Address**.
   * Click **Allow Access from Anywhere** (`0.0.0.0/0`) for easy coursework/dev access, then click **Confirm**.

---

## Step 4: Get the Right Connection String (Fixing Pakistan ISP Error)

1. Go back to **Clusters** → click **Connect** next to `Cluster0`.
2. Click **Drivers** (or **Drivers and Client Libraries**).
3. Select **Language:** `JavaScript` and **Client Library:** `Node.js Driver`.
4. **CRITICAL FIX for `queryTxt ETIMEOUT` error:**
   * Local ISPs/routers in Pakistan often block DNS `TXT` lookups used by `mongodb+srv://`.
   * Under *Use this connection string in your application*, turn **ON** the **Legacy URI String** toggle.
   * The link will change from `mongodb+srv://...` to **`mongodb://...`** (with 3 shard addresses inside).
5. Copy this `mongodb://...` link into Notepad.
6. Replace `<db_password>` (including `<` and `>` brackets) with your real database password from Step 3.
   * *(Optional: add your database name after `.net/`, e.g., `...mongodb.net/northtrip?ssl=true&...`)*

---

## Step 5: Install & Connect MongoDB Compass (Desktop GUI)

Compass lets you visually see your database, collections, and saved records.

1. In Atlas → **Connect** → click **Compass**.
2. Select **I don't have MongoDB Compass installed**, pick **Windows 64-bit (10+)**, download, and install it.
3. Open **MongoDB Compass**.
4. Click **Add new connection** (or **New Connection**).
5. Delete the default `mongodb://localhost...` text inside the **URI** box.
6. Paste your **Legacy `mongodb://...` string** (with your real password already inside).
7. Give it a **Name** (e.g., `NorthTrip`).
8. Click **Save & Connect**.
   * *If it works:* Left sidebar will show `NorthTrip` and databases like `admin`, `local`.
   * *Note on DNS:* If you ever still get DNS timeout, change Windows IPv4 DNS (`Win + R` → `ncpa.cpl` → Adapter Properties → IPv4) to Google DNS **`8.8.8.8`** / **`8.8.4.4`** and run `ipconfig /flushdns`.

---

## Step 6: Create Backend Folder & Install Packages (In VS Code)

Open the VS Code terminal inside your project root folder (`YOUR_REPO/`) and run:

```powershell
mkdir server
cd server
npm init -y
npm install express mongoose cors dotenv bcryptjs jsonwebtoken
npm install --save-dev nodemon
```

**What every command & package does:**
* `mkdir server` — creates the `server` folder to keep backend code separate from frontend.
* `cd server` — moves the terminal inside `server`.
* `npm init -y` — creates `package.json` (your project's list of packages).
* `express` — creates the web server and API routes (e.g., `/api/places`).
* `mongoose` — connects Node.js to MongoDB and enforces data rules (schemas).
* `cors` — allows your React frontend to talk to your Express backend without browser errors.
* `dotenv` — loads secret keys from `.env` into your code safely.
* `bcryptjs` — hashes (scrambles) user passwords before storing them in MongoDB.
* `jsonwebtoken` — creates secure login tokens (digital ID cards) for users/admins.
* `nodemon` (`--save-dev`) — automatically restarts the server whenever you press `Ctrl + S`.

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
   *Verify:* `node_modules/` turns grey in VS Code Explorer (ignored by Git).

2. **Create `.env` inside `server/` (`YOUR_REPO/server/.env`):**
   ```env
   PORT=5000
   MONGODB_URI=paste_your_legacy_mongodb_uri_here
   JWT_SECRET=paste_a_long_random_secret_here
   ```
   *To generate a strong random `JWT_SECRET`, run this in terminal and paste the output:*
   ```powershell
   node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
   ```
   *Verify:* `server/.env` also turns grey in VS Code Explorer (never uploaded to GitHub).

---

## Step 8: Connect MongoDB & Create the Basic Server

1. **Create `server/config/db.js`:**
   ```js
   const mongoose = require('mongoose');

   const connectDB = async () => {
     try {
       const conn = await mongoose.connect(process.env.MONGODB_URI);
       console.log(`MongoDB Connected: ${conn.connection.host}`);
     } catch (error) {
       console.error(`MongoDB Error: ${error.message}`);
       process.exit(1);
     }
   };

   module.exports = connectDB;
   ```

2. **Create `server/server.js`:**
   ```js
   const express = require('express');
   const cors = require('cors');
   const dotenv = require('dotenv');
   const connectDB = require('./config/db');

   dotenv.config();
   connectDB();

   const app = express();

   app.use(cors());
   app.use(express.json());

   // Test route
   app.get('/', (req, res) => {
     res.json({ message: 'API is running!' });
   });

   const PORT = process.env.PORT || 5000;
   app.listen(PORT, () => {
     console.log(`Server running on http://localhost:${PORT}`);
   });
   ```

3. **Run and Test (inside `server/` folder):**
   ```powershell
   npx nodemon server.js
   ```
   *Verify in terminal:* You should see:
   * `Server running on http://localhost:5000`
   * `MongoDB Connected: ac-...`
   *Verify in browser:* Open **`http://localhost:5000`** → you should see `{ "message": "API is running!" }`.
   *(Remember: `localhost:5000` only works while the terminal server is running. Press `Ctrl + C` to stop it.)*

---

## Step 9: Push to GitHub & Keep 2 Accounts Separate (`403` Error Fix)

If Windows already saved your **main/personal** GitHub account (`Hacku244`), pushing to a **secondary/uni** account (`Sulemanx12`) gives a **`403 Permission denied`** error.

**Run these commands ONLY inside the secondary repo folder (no `--global` flag):**

```powershell
cd ..   # go back to root folder (YOUR_REPO/)
git remote set-url origin [https://Sulemanx12@github.com/Sulemanx12/YOUR_REPO.git](https://Sulemanx12@github.com/Sulemanx12/YOUR_REPO.git)
git config user.name "Sulemanx12"
git config user.email "your_uni_github_noreply_email@users.noreply.github.com"

git add .
git commit -m "feat: setup express server and mongodb connection"
git push -u origin main
```

*Why this keeps your main account safe:*
* Global Git config stays on your personal/SaaS account (`Hacku244`).
* This folder is permanently locked to `Sulemanx12`.
* In GitHub → **Settings → Emails**, turn **ON** *Keep my email addresses private* and use the `noreply` email above so your real email is never exposed in commits.
* If `git push` still uses the wrong account, open **Windows Credential Manager → Windows Credentials**, remove the `git:https://github.com` entry, and run `git push` again to sign in with the right account.

---

## Quick Naming Rules (For Every Future Project)

* **Folders:** lowercase (`server`, `config`, `models`, `controllers`, `routes`, `middleware`, `client`)
* **Mongoose Models & React Components:** `PascalCase` (`User.js`, `Place.js`, `Navbar.jsx`)
* **Routes, Controllers & Helpers:** `camelCase` (`db.js`, `authController.js`, `placeRoutes.js`)
* **Secret/Env files:** `.env` (always listed in `.gitignore`)

---

## Daily Progress Log
* **Day 1 (Done):** Steps 1–9 complete. Live MongoDB Atlas + Compass + Express server + isolated GitHub push.
* **Day 2 (Next):** Create Mongoose Models (`server/models/`).