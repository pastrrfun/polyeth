# pastrr

**Prediction Market Parlay & DAO on Ethereum**

Stack your predictions. Govern the edge.

![pastrr](./public/logo.png)

---

## What is pastrr?

pastrr is a web3 app with two halves:

- **Parlay** — combine multiple prediction markets (crypto, sports, politics, tech, culture) into a single bet. Odds multiply; potential payout scales. You can bet YES or NO on any market.
- **DAO** — hold $PSTR to vote on protocol proposals: fee changes, oracle additions, grants, and market rules.

Built with **React + Vite + Tailwind + ethers.js v6**. Connects to MetaMask and any injected Ethereum wallet. Ships with a **Demo Mode** so anyone can try the full experience without spending real ETH.

---

## Features

- 🔗 **Connect any Ethereum wallet** (MetaMask, Rabby, Coinbase Wallet, etc. via `window.ethereum`)
- 🎲 **Parlay Builder** — 2+ legs, YES/NO on each, live odds calculation, stake flow
- 🏛️ **DAO Governance** — browse proposals, cast FOR/AGAINST/ABSTAIN votes, treasury stats
- 🧪 **Demo Mode** — simulated transactions, persistent localStorage balance (5 ETH starter)
- 📱 **Fully mobile responsive** — collapses cleanly to a drawer nav + stacked layouts
- 🎨 **Wireframe design system** — dark purple theme with interactive mouse-reactive background
- ✨ **Toast notifications** for every transaction
- 🔗 Social links: X (@pastrrfun), GitHub (pastrrfun), Buy $PSTR (gmgn.ai)

---

## Running locally

You need [Node.js 18+](https://nodejs.org) installed.

```bash
npm install
npm run dev
```

Open http://localhost:5173.

To build for production:

```bash
npm run build
```

Output goes to `dist/`.

---

## How to use the app

### First time

1. Open the app. You'll land on the home page.
2. Click **"Try Demo Mode"** (or the "Demo" button in the nav) — this gives you 5 ETH of fake balance with no real wallet needed.
3. Click **Markets** in the nav.
4. Pick at least **2 markets**. On each card tap **YES** or **NO**.
5. Click **Parlay** in the nav (or the "Slip" button on the Markets page).
6. Enter a stake amount (or use the quick-pick buttons).
7. Click **Place parlay**. The app simulates a tx, randomly resolves based on combined probability, and updates your balance + history.

### With a real wallet

1. Install MetaMask (or any Ethereum wallet).
2. Click **Connect Wallet** in the top right.
3. Approve the connection. Your address and balance will appear.
4. Currently the production contracts are not yet deployed, so the Parlay page will show "Real-money parlays coming soon" when you try to stake with a real wallet. Toggle Demo Mode to try the full flow.

### DAO

1. Go to **DAO** in the nav.
2. Enable Demo Mode to get 1,000 PSTR of voting power.
3. Click **Vote FOR / AGAINST / ABSTAIN** on any active proposal.
4. Your vote updates the tallies live and is persisted locally.

---

## Deploy to Vercel (without Git Bash)

You don't need the command line or Git Bash. Here's the easiest route, using only your web browser:

### Step 1 — Create a GitHub account (skip if you have one)

1. Go to https://github.com and sign up.
2. Verify your email.

### Step 2 — Create a new repository

1. At the top right of GitHub, click the **+** icon → **New repository**.
2. Repository name: `pastrr` (or whatever you like).
3. Set it to **Public** (so Vercel's free tier works easily).
4. **Do NOT** check "Add a README file" — your zip already has one.
5. Click **Create repository**.

You'll see a page that says "Quick setup." Leave this tab open.

### Step 3 — Upload the project files

1. On that same page, click the link that says **"uploading an existing file"**.
2. Unzip the `pastrr.zip` file on your computer.
3. Drag the **contents** of the unzipped folder (all the files and folders — `src/`, `public/`, `package.json`, etc.) onto the GitHub upload area.
   - **Important:** Do not drag the outer `pastrr` folder. Drag what's _inside_ it.
   - GitHub may take a moment to stage all the files.
4. **Do NOT upload `node_modules`** if it exists. The `.gitignore` handles this, but double-check.
5. Scroll down. In the "Commit changes" box, type something like: `Initial commit`.
6. Click **Commit changes**.

Wait a few seconds. Your files are now on GitHub.

### Step 4 — Deploy on Vercel

1. Go to https://vercel.com.
2. Click **Sign Up** → **Continue with GitHub**. Authorize Vercel.
3. On the Vercel dashboard, click **Add New…** → **Project**.
4. You'll see a list of your GitHub repos. Find **`pastrr`** and click **Import**.
5. Vercel should auto-detect it as a **Vite** project. If the settings panel asks:
   - **Framework Preset**: Vite
   - **Build Command**: `npm run build` (default)
   - **Output Directory**: `dist` (default)
   - **Install Command**: `npm install` (default)
6. Click **Deploy**.

Wait about 60–90 seconds. Vercel will build and deploy your app.

When it finishes, you'll see a screen with a live URL like `https://pastrr-xxxxx.vercel.app`. Click it.

**Your app is live.** 🚀

### Step 5 — Custom domain (optional)

1. In your Vercel project, click **Settings** → **Domains**.
2. Enter the domain you own (e.g. `pastrr.fun`).
3. Vercel gives you DNS records to add at your registrar (GoDaddy, Namecheap, Cloudflare, etc.). Add them.
4. Wait 5–60 minutes for DNS to propagate. Vercel will issue an SSL cert automatically.

### Future updates (also no Git Bash)

When you want to change something:

1. Go to your repo on GitHub (https://github.com/YOUR_USERNAME/pastrr).
2. Click the file you want to edit → click the **pencil icon** (top right of the file view).
3. Edit inline, scroll down, click **Commit changes**.
4. **Or** — to upload new/changed files, click **Add file** → **Upload files**, drag the new versions, commit.
5. Vercel detects the push and auto-redeploys within ~60s. Check your Vercel dashboard.

---

## Project structure

```
pastrr/
├── public/
│   ├── favicon.png        # Favicon (uses logo)
│   ├── logo.png           # Brand logo
│   └── banner.png         # Reference banner (not used at runtime)
├── src/
│   ├── components/
│   │   ├── Background.jsx # Interactive mouse-reactive backdrop
│   │   ├── Navbar.jsx     # Top nav + wallet connect + socials
│   │   ├── Footer.jsx
│   │   └── Toast.jsx      # Notification system
│   ├── context/
│   │   ├── Web3Context.jsx # Wallet state + demo mode
│   │   └── AppContext.jsx  # Parlay legs + history + votes
│   ├── data/
│   │   └── mockData.js     # Seed markets + proposals
│   ├── pages/
│   │   ├── Home.jsx
│   │   ├── Markets.jsx
│   │   ├── Parlay.jsx
│   │   ├── DAO.jsx
│   │   └── NotFound.jsx
│   ├── utils/
│   │   └── format.js       # Parlay math + formatters
│   ├── App.jsx
│   ├── main.jsx
│   └── index.css           # Tailwind + custom design tokens
├── index.html
├── package.json
├── vite.config.js
├── tailwind.config.js
├── postcss.config.js
├── vercel.json             # SPA rewrite rules
├── pastrr-preview.jsx      # Single-file standalone preview version
└── README.md
```

---

## Design system

- **Colors** — `ink` (deep purple-black) base + `plum` accents (ranging from `#F5ECFF` to `#4C1D95`)
- **Fonts** — Syne (display), Sora (body), JetBrains Mono (code/data)
- **Cards** — "wireframe" style: translucent with subtle border + inner glow, inspired by the banner
- **Outline text** — `text-wireframe` utility creates the outlined hero text like the banner's "Deploy / Manage"
- **Grid background** — fixed perspective floor + subtle overlay grid + mouse-tracked radial glow

---

## Tech choices

- **Vite** for fastest dev + smallest prod bundle
- **React Router** for client-side routing
- **ethers.js v6** (minimal use — just `BrowserProvider` + `formatEther`)
- **Tailwind CSS** for the design system
- **No wagmi / no walletconnect** — keeps the bundle tiny and works with any injected wallet
- **localStorage** for persisting parlay slip, history, votes, and demo balance

---

## Replacing demo with real contracts

When you're ready to go fully on-chain, the two places to wire up contracts are:

1. **`src/pages/Parlay.jsx`** → `placeBet` function. The `if (demoMode)` branch simulates the bet. The `else` branch is where you'd call your Parlay contract:
   ```js
   const signer = await provider.getSigner()
   const parlay = new Contract(PARLAY_ADDRESS, PARLAY_ABI, signer)
   const tx = await parlay.placeParlay(legs, { value: parseEther(stake) })
   await tx.wait()
   ```

2. **`src/pages/DAO.jsx`** → `handleVote` function. Same pattern — the demo branch records locally; the real branch would call `governance.castVote(proposalId, choice)`.

---

## Links

- 🐦 [X / Twitter](https://x.com/pastrrfun)
- 💻 [GitHub](https://github.com/pastrrfun)
- 💎 [Buy $PSTR on gmgn.ai](https://gmgn.ai)

---

## License

Personal project. Do whatever you want with it.
