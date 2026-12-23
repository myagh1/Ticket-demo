# TicketPass contracts

ERC-1155 event tickets built with Foundry and OpenZeppelin Contracts v5. Each token id is one event,
with its own supply cap and an optional soulbound (non-transferable) mode.

## Setup

```sh
git submodule update --init
cd contracts
forge test -vv
```

## Deploy

| Variable          | Required | Description                                                        |
| ----------------- | -------- | ------------------------------------------------------------------ |
| `RELAYER_ADDRESS` | Yes      | Sponsored relayer wallet that receives `MINTER_ROLE`               |
| `BASE_URI`        | No       | Metadata prefix with trailing slash, e.g. `ipfs://<cid>/`          |

Import the deployer key into an encrypted Foundry keystore with `cast wallet import deployer --interactive`, then:

```sh
forge script script/DeployTicketPass.s.sol --rpc-url https://sepolia.base.org --account deployer --broadcast
```

The deployer holds `DEFAULT_ADMIN_ROLE`. The script configures demo events 1, 2, and 3 with a supply
of 10,000 transferable tickets each.
