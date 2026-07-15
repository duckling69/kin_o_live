# kin-o

kin-o is a live streaming platform where viewers can back streamers, take part in their communities as they grow, and join native brand-sponsored experiences on the same platform.

## What kin-o changes

Traditional streaming treats support as a one-way transaction. kin-o connects streamer growth, viewer participation, and brand sponsorships in one value loop.

- Tips and subscriptions split 50/50: half goes directly to the streamer and half enters the streamer vault.
- Meaningful supporter activity can earn recognition, access, points, and community rewards.
- Vault capital earns yield that streamers can use for quests and community rewards.
- Brands can match with streamers from live signals and fund sponsorships or live drops directly on the platform.
- Live drops, quests, and community voting create additional ways for supporters to participate.
- Advanced programs are introduced only after vault health, streamer activity, community quality, legal, and security review.

## KIN Signal

`/signal` is the first pre-beta utility for the independent Solana community token `$KIN`.

- Connects to an injected Solana wallet and reads the configured mint balance.
- Uses a wallet-signed message; voting never requests a token transfer or routine burn.
- Re-checks eligibility server-side before recording the vote.
- Applies capped square-root weighting so balances do not create linear control.
- Treats private-beta results as advisory; the founder retains final product and safety decisions.
- Stores challenges and votes in Firestore through the Cloud Run service in `services/signal-api`.

`$KIN` is not the official kin-o platform token and does not provide equity, revenue share, or promised returns.

## Roadmap

### 01 — Working MVP

Live streaming, real-time chat, streamer profiles, tipping, vault progress, whitelist onboarding, and an early sponsorship workflow.

### 02 — Private beta

Onboard the first streamer cohort, validate the viewer journey, test the 50/50 split, and run native brand campaigns.

### 03 — Vault participation

Launch yield-bearing streamer vaults, recognize meaningful supporter activity, and use vault yield for live drops, quests, and community rewards.

### 04 — Streamer readiness

Evaluate vault health, consistent streaming, supporter retention, and community quality before introducing advanced programs.

### 05 — Community programs

Expand gated access, sponsor-funded drops, community voting, and time-boxed streamer programs only after legal, security, and beta review.

The roadmap is milestone-based. Timing and final mechanics will follow beta evidence, legal review, security work, and community readiness.

## Founder

**Vivek Jha** is the solo founder of kin-o and a full-stack and blockchain engineer. He studied Mathematical Computation at NIT Rourkela and has worked across on-chain infrastructure, prediction markets, and AI agents.

Before kin-o, Vivek helped build core systems at CRSHMARKET during its pre-revenue stage and contributed as the company raised more than $800K in five months. He has also shipped infrastructure used by 50K+ users across YieldOS and staker.fun and has won four hackathons.

- GitHub: https://github.com/duckling69
- LinkedIn: https://www.linkedin.com/in/vivek-jha-17000918b/
- Business email: vivekjha@kin-o.live
- Website: https://www.kin-o.live/
- X: https://x.com/kin_o_live

## Current stage

The MVP has been built and demonstrated. kin-o has 200+ followers on X, 50+ active community members, and 100 whitelist signups ahead of private beta.

## Development

```bash
npm install
npm run dev
```

Open http://localhost:3000.

For the local KIN Signal API:

```bash
cd services/signal-api
npm install
USE_IN_MEMORY_STORE=true npm run dev
```

Set `NEXT_PUBLIC_SIGNAL_API_URL=http://localhost:8080` in `.env.local`.

Production Google Cloud setup is documented in [`docs/GOOGLE_CLOUD_SIGNAL.md`](docs/GOOGLE_CLOUD_SIGNAL.md).
