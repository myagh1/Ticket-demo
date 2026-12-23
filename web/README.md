# Web app

Next.js app and sponsored minting API for the `TicketPass` contract.

## Setup

```sh
npm install
cp .env.local.example .env.local   # then replace every PASTE_HERE
npm run dev
```

| Command         | Purpose               |
| --------------- | --------------------- |
| `npm test`      | Run the unit tests    |
| `npm run lint`  | Run ESLint            |
| `npm run build` | Create a production build |

## Pages

| Path       | Purpose                                                        |
| ---------- | -------------------------------------------------------------- |
| `/`        | Overview, live sponsorship status, and an interactive sample pass |
| `/mint`    | Pick an event and mint a sponsored ticket                      |
| `/smart-contracts` | Interactive mint lifecycle, annotated contract source, and outlook |
| `/tickets` | View, verify, and transfer the connected wallet's tickets      |

## API

| Route                    | Purpose                                                       |
| ------------------------ | ------------------------------------------------------------- |
| `GET /api/status`        | Active network, contract addresses, and remaining sponsored mints |
| `POST /api/mint`         | Verifies the request and mints one ticket from the relayer    |

`POST /api/mint` runs these checks in order, and stops at the first failure:

1. Input validation
2. Cloudflare Turnstile
3. Rolling 24-hour limits per wallet, then per IP

It then reserves a sponsored slot on Base. If sponsoring is off or the cap is reached, it mints on
Base Sepolia instead.

Minting needs no wallet signature, so the address is not proof of ownership: anyone who passes these
checks can mint a ticket to any address, and it counts against that address's daily limit.

Errors have the shape `{ ok: false, code, error }`. A `MINT_PENDING` error also includes `txHash`:
the transaction was sent but not confirmed in time, so check it before retrying.
