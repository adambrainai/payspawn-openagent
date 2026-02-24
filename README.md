# payspawn-agent

On-chain spending limits for AI agents. Daily cap and per-tx limits enforced by smart contract on Base. Works with any agent wallet. Prevents prompt injection drains.

## Getting Started

```bash
cd payspawn-agent
npm install
```

### Configuration

Edit `.env` and set your 12-word mnemonic phrase.

For on-chain registration, also set `REGISTRATION_PRIVATE_KEY` and `PINATA_JWT`.

### Running

```bash
# Development mode with hot-reload
npm run dev

# Production
npm start
```

## Agent Details

| Property | Value |
|----------|-------|
| **Name** | payspawn-agent |
| **Skills** | check_credential, check_balance, setup_limits, pause_agent |
| **Payments** | Disabled |
| **Registration** | Included |

## Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `MNEMONIC` | Yes | Agent wallet seed phrase |
| `REGISTRATION_PRIVATE_KEY` | For registration | Wallet paying gas |
| `PINATA_JWT` | For registration | IPFS metadata upload |

## Resources

- [SDK Docs](https://www.npmjs.com/package/@openagentmarket/nodejs)
- [Explorer](https://8004agents.ai)
- [GitHub](https://github.com/openagentmarket)