# TicketPass

TicketPass is a working demo of event tickets issued by a smart contract on Base. You pick an event,
mint a ticket for free, and it lands in your wallet as an ERC-1155 token that you can check on a
public block explorer.

**Live demo:** https://ticket-demo-live.vercel.app

| Network                 | TicketPass contract                                                                                                             |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| Base Mainnet            | [`0x37d058C09CEbD7734F13FD431B91395644ed2cEF`](https://basescan.org/address/0x37d058C09CEbD7734F13FD431B91395644ed2cEF)         |
| Base Sepolia (fallback) | [`0x3e3DD6Ea88cfc92356F23A06f660467CEBc3034f`](https://sepolia.basescan.org/address/0x3e3DD6Ea88cfc92356F23A06f660467CEBc3034f) |

## Why it exists

Minting an NFT normally means buying crypto first to pay for gas. I wanted a ticketing demo that anyone
could use in a couple of minutes, so a relayer wallet with a small ETH budget pays the gas for every
mint. You need a wallet address, but no ETH.

With the live demo you can:

- **Mint** a sample ticket for one of three events.
- **Verify** a ticket by scanning its QR code, which opens the token on BaseScan.
- **Transfer** a ticket to another wallet.
- **Explore** the Smart contracts tab, which walks through the mint, the Solidity source, and where
  this kind of contract could be useful beyond events.

The catch: only minting is sponsored. A transfer is sent from your own wallet, so you need a small
amount of ETH on Base to pay for it.

## How it works

| Part                        | What it does                                                                                       |
| --------------------------- | -------------------------------------------------------------------------------------------------- |
| `web/`                      | Next.js App Router site in TypeScript. RainbowKit, wagmi, and viem handle wallets and chain reads. |
| `contracts/src/TicketPass.sol` | ERC-1155 contract built on OpenZeppelin. Each token ID is one event, with its own supply cap and a transfer on/off setting. |
| `POST /api/mint`            | Checks the request, then mints one ticket from the relayer wallet, which holds `MINTER_ROLE`.      |
| `web/public/nft/`           | Square ticket artwork and JSON metadata, served over HTTPS. The contract's `uri(id)` points here.  |

A mint goes through these steps:

1. The browser sends a wallet address, an event ID, and a Turnstile token to `POST /api/mint`.
2. The server checks the token, then the wallet and IP limits.
3. It reserves a slot in the sponsored budget, which decides between Base Mainnet and Base Sepolia.
4. The relayer calls `mintTo` on the contract and pays the gas.

The metadata lives on the same host as the site. That makes it quick for wallets to load, but it can
be changed and depends on the site staying up, unlike a pinned IPFS file. Ticket ownership is stored
on-chain either way.

## Protecting the gas budget

Free minting invites bots, so several limits stand between a script and the relayer's balance.

| Guardrail               | Limit                                  | What happens                                                                             |
| ----------------------- | -------------------------------------- | ---------------------------------------------------------------------------------------- |
| Cloudflare Turnstile    | Every mint request                     | Requests that fail the human check are rejected before anything else runs.               |
| Wallet limit            | 3 per wallet in a rolling 24 hours     | Counted in Upstash Redis. Further requests get a 429 response.                           |
| IP limit                | 5 per IP address in a rolling 24 hours | Counted in Upstash Redis. Further requests get a 429 response.                           |
| Global budget cap       | 500 sponsored mainnet mints in total   | An atomic Redis counter reserves each slot. Once it is full, mints move to Base Sepolia. |
| `SPONSOR_ENABLED`       | Emergency switch on the server         | Any value other than `true` sends new mints to Base Sepolia.                             |
| `pause()` on the contract | Emergency switch on-chain            | The contract admin can stop all minting on that network. Transfers still work.           |

The daily limits count attempts, so a failed mint can use one up.

## Run it locally

Clone with submodules, since the contract libraries are included that way:

```sh
git clone --recurse-submodules https://github.com/myagh1/Ticket-demo.git
cd Ticket-demo
```

### Contracts

Requires [Foundry](https://book.getfoundry.sh/getting-started/installation).

```sh
cd contracts
forge build
forge test -vv
```

Deployment steps are in [contracts/README.md](contracts/README.md).

### Web app

Requires Node.js and npm.

```sh
cd web
npm install
cp .env.local.example .env.local   # then replace every PASTE_HERE
npm run dev
```

The site runs at http://localhost:3000. Before pushing a change, run:

```sh
npm test
npm run lint
npm run build
```

API routes and error codes are in [web/README.md](web/README.md). Keep private keys in `.env` files
or a Foundry keystore. Git ignores `.env` files in this repo.

## Disclaimer

These tickets won't get you into a real event. TicketPass is an independent demo and is not
affiliated with or endorsed by the University of Florida, Wac's, or Pi Kappa Alpha.
