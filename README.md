# Pulse

Pulse is a proof-first cross-chain arbitrage dashboard built for Arc/Circle testnet workflows.

It connects a wallet, requests live router quotes, runs every route through a cost model, and only arms execution when the route survives fees, slippage, gas, delay risk, and Arc settlement assumptions.

> Status: testnet MVP / alpha demo. Pulse is not production-ready for real-capital trading.

## Table Of Contents

- [Overview](#overview)
- [Problem](#problem)
- [Solution](#solution)
- [Features](#features)
- [How It Works](#how-it-works)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [Running The App](#running-the-app)
- [Testing The App Manually](#testing-the-app-manually)
- [Available Scripts](#available-scripts)
- [Quality Gate](#quality-gate)
- [Current Limitations](#current-limitations)
- [Roadmap](#roadmap)
- [Security Notes](#security-notes)

## Overview

Pulse is designed around one principle:

```text
Verify first. Execute second.
```

Instead of showing raw arbitrage spreads as opportunities, Pulse subtracts the real surfaces that usually destroy profit:

- swap fees
- slippage
- gas
- bridge or settlement cost
- execution delay risk
- confidence/risk scoring

If the final modeled number is not strong enough, Pulse rejects the route.

## Problem

Cross-chain arbitrage dashboards often make bad routes look profitable because they show headline spread without settlement reality.

A route can look positive before execution, then lose money because of:

- AMM price impact
- multi-hop swap fees
- quote staleness
- CCTP or bridge delay
- gas spikes
- failed transaction risk
- missing final balance reconciliation

Pulse makes those hidden costs visible before execution.

## Solution

Pulse uses a Proof Engine to score each route before the wallet signs anything.

The current app can:

1. Connect an EVM wallet.
2. Fetch live 0x quotes.
3. Model route costs and confidence.
4. Mark routes as `EXECUTE`, `REJECT`, or `SIMULATE` internally.
5. Allow Arc testnet proof execution only when checks pass.
6. Run a CCTP testnet burn/attestation/mint flow into Arc.
7. Store recent autopsy records locally in the browser.

## Features

- Landing page with Pulse positioning and product narrative.
- Dashboard with live opportunity feed.
- Wallet connection through wagmi/viem.
- 0x live quote scanning.
- Proof Engine cost breakdown.
- Scout route explanation agent UI.
- Manual and Guarded execution modes.
- Arc testnet USDC proof transfer.
- Circle CCTP testnet flow.
- Recent autopsy cards after testnet execution.
- Environment checker that does not print secrets.
- ESLint, TypeScript, Vitest, and production build gate.

## How It Works

### 1. Live Quote Scan

The dashboard calls:

```text
GET /api/opportunities
```

The API uses the configured quote provider key to fetch live router quotes.

Current visible provider:

- `0x`

The 1inch backend path still exists, but the UI button is hidden until a key is available.

Current Base route coverage includes WETH, cbBTC, cbETH, DAI, EURC, bridged USDT, and AERO paths. The scanner still caps candidates and runs sequentially to reduce quote-provider rate-limit pressure.

### 2. Proof Engine

Each route is scored using:

- raw quoted spread
- swap fee estimate
- slippage buffer
- gas buffer
- Arc settlement model
- delay risk
- confidence score

Routes with negative or tiny modeled net profit are rejected.

### 3. Execution Modes

#### Manual

Manual means the user chooses a route and clicks execution.

Execution can arm when:

- wallet is connected
- selected quote is live
- route verdict is `EXECUTE`
- Arc USDC proof balance is available

#### Guarded

Guarded adds stricter safety rules.

Execution can arm only when:

- verdict is `EXECUTE`
- risk is `LOW`
- confidence is at least `80`
- modeled net profit is greater than `0.1 USDC`
- route uses the ETH/BTC Arc settlement strategy
- wallet, quote, and Arc USDC checks pass

### 4. Arc Proof Execution

The current execution action is a testnet proof transfer, not a production arbitrage trade.

It sends a tiny Arc testnet USDC transfer and creates an autopsy record after confirmation.

### 5. CCTP To Arc

The CCTP flow:

1. Approves testnet USDC on the source chain.
2. Burns USDC through Circle CCTP.
3. Polls Circle Iris for attestation.
4. Receives/mints on Arc testnet.

Standard-finality attestations on Base/OP-style L2 testnets can take roughly 15-25 minutes. A pending attestation is normal after burn confirmation.

## Tech Stack

- Next.js 14 App Router
- React 18
- TypeScript
- Tailwind CSS
- wagmi
- viem
- TanStack Query
- 0x Swap API
- Circle CCTP testnet
- Vitest
- ESLint

## Project Structure

```text
app/
  api/
    cctp/
      attestation/route.ts   Circle Iris attestation polling
      prepare/route.ts       CCTP approve and burn transaction builder
      receive/route.ts       Arc receive transaction builder
    execution/testnet/route.ts
    opportunities/route.ts   Live opportunity scanning API
  dashboard/page.tsx         Main trading dashboard
  page.tsx                   Landing page

components/
  CctpFlow.tsx               CCTP UI flow
  OpportunityCard.tsx        Feed card
  ProofEngine.tsx            Route proof panels
  WalletButton.tsx           Wallet connect modal
  Scout.tsx                  Scout visual states
  ui.tsx                     Shared UI primitives

lib/
  live-engine.ts             Live quote scanner and route scoring
  engine.ts                  Shared route/autopsy types
  cctp.ts                    CCTP constants and encoders
  tokens.ts                  Chain, token, and route definitions
  settlement.ts              Arc settlement cost model
  wagmi.ts                   Wallet/chain config

tests/
  cctp.test.ts
  engine.test.ts
  live-engine.test.ts

docs/
  COMPLETION_PLAN.md

scripts/
  check-env.mjs
```

## Getting Started

Install dependencies:

```bash
npm install
```

On Windows PowerShell, if script execution blocks `npm`, use:

```bash
npm.cmd install
```

## Environment Variables

Copy the example env file:

```bash
cp .env.example .env.local
```

On Windows PowerShell:

```powershell
Copy-Item .env.example .env.local
```

Required for the current 0x live quote flow:

```env
ZEROX_API_KEY=
PULSE_QUOTE_PROVIDER=0x
NEXT_PUBLIC_PULSE_TESTNET_CHAIN_ID=5042002
NEXT_PUBLIC_ARC_RPC_URL=https://rpc.testnet.arc.network
NEXT_PUBLIC_SEPOLIA_RPC_URL=
NEXT_PUBLIC_BASE_SEPOLIA_RPC_URL=
```

Optional/recommended:

```env
ONEINCH_API_KEY=
NEXT_PUBLIC_ETHEREUM_RPC_URL=
NEXT_PUBLIC_BASE_RPC_URL=
NEXT_PUBLIC_ARBITRUM_RPC_URL=
NEXT_PUBLIC_OPTIMISM_RPC_URL=
NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID=
PULSE_TESTNET_EXECUTOR_ADDRESS=
```

Important:

- Keep `ZEROX_API_KEY` and `ONEINCH_API_KEY` server-side only.
- Do not rename them with `NEXT_PUBLIC_`.
- `.env.local` is ignored by Git.

Check env readiness:

```bash
npm run check:env
```

Windows:

```bash
npm.cmd run check:env
```

The checker reports missing variables without printing secret values.

## Running The App

Development server:

```bash
npm run dev
```

Windows:

```bash
npm.cmd run dev
```

Open:

```text
http://localhost:3000
```

Dashboard:

```text
http://localhost:3000/dashboard
```

Production build:

```bash
npm run build
npm run start
```

## Testing The App Manually

### Basic Dashboard Test

1. Open `http://localhost:3000/dashboard`.
2. Click `CONNECT WALLET`.
3. Approve the wallet connection.
4. Select `Base` as the quote chain.
5. Keep provider as `0x`.
6. Wait for live route cards.
7. Click a route card.
8. Confirm the main panel updates with:
   - selected route
   - start amount
   - expected output
   - net profit
   - confidence
   - Proof Engine breakdown
   - Scout explanation

Most live routes may show `REJECT`. That is expected. It means the modeled route is not profitable after costs.

### Manual Mode Test

1. Select `MANUAL`.
2. Choose a live route.
3. Check the execution button.

Expected blocked states:

- `ROUTE REJECT`
- `LIVE QUOTE NEEDED`
- `NEED ARC USDC`

Expected executable state:

- `EXECUTE ARC USDC TRANSFER`

The button should only arm for an executable route with Arc USDC available.

### Guarded Mode Test

1. Select `GUARDED`.
2. Choose a route.
3. Read the Guarded mode note.

Guarded mode should block routes that do not meet stricter safety requirements.

### Arc Proof Transfer Test

1. Switch wallet to Arc Testnet.
2. Use the faucet link to get Arc testnet USDC.
3. Select an executable route.
4. Click `EXECUTE ARC USDC TRANSFER`.
5. Approve the wallet transaction.
6. Wait for confirmation.
7. Confirm a recent autopsy card appears.

### CCTP Test

1. Get testnet USDC on Base Sepolia or Sepolia.
2. Open the `CCTP TO ARC` section.
3. Select the source chain.
4. Click `RUN CCTP TO ARC`.
5. Approve the source-chain allowance if needed.
6. Approve the burn.
7. Wait for Circle attestation.
8. Approve the Arc receive/mint transaction.

Attestation can take 15-25 minutes on testnet.

## Available Scripts

```bash
npm run dev
```

Starts the local development server.

```bash
npm run build
```

Creates a production build.

```bash
npm run start
```

Starts the production server after a build.

```bash
npm run lint
```

Runs Next/ESLint checks.

```bash
npm run test
```

Runs Vitest tests.

```bash
npm run typecheck
```

Runs TypeScript without emitting files.

```bash
npm run check:env
```

Checks environment readiness without printing secrets.

```bash
npm run check
```

Runs the full local quality gate:

- env check
- lint
- tests
- typecheck
- production build

## Quality Gate

Before sharing or deploying, run:

```bash
npm run check
```

Windows:

```bash
npm.cmd run check
```

Current automated test coverage includes:

- CCTP encoder behavior
- autopsy accounting behavior
- scanner invalid-address/config-required states

## Current Limitations

Pulse is currently a testnet MVP.

Known limitations:

- No production arbitrage execution.
- No real balance-delta P&L reconciliation yet.
- No persistent backend database.
- Recent autopsies are stored in browser localStorage.
- Live 0x quotes may all reject when no profitable route exists.
- Quote scanning is intentionally gentle to avoid free-tier rate limits.
- CCTP attestation can take a long time on testnet.
- 1inch UI is hidden until a usable key is available.
- No CI pipeline yet.
- No dependency security audit has been completed in this workspace.

## Roadmap

See [docs/COMPLETION_PLAN.md](docs/COMPLETION_PLAN.md).

Near-term:

- Add more quote routes carefully.
- Tune route priority and scan caps from live 0x results.
- Add a clearly labeled demo/sandbox route mode for testing happy paths.
- Add Playwright browser tests.
- Add persistent execution history.
- Improve CCTP resume/retry UX after refresh.

Production-track:

- Design real execution architecture.
- Add preflight transaction simulation.
- Add real P&L reconciliation.
- Add monitoring and rate limiting.
- Add security review and dependency audit.
- Add Terms, Privacy, and risk disclosures.

## Security Notes

- Pulse is experimental software.
- Nothing in this app is financial advice.
- Do not commit `.env.local`.
- Do not expose quote API keys with `NEXT_PUBLIC_`.
- Do not use this app with production funds.
- Always verify routes and transactions on testnet first.
- Cross-chain flows carry smart contract, bridge, market, and finality risk.
