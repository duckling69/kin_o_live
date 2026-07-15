# kin-o Signal API

Cloud Run service for Solana-native, signed KIN Signal votes.

## Guarantees

- Re-checks the configured $KIN mint balance on Solana before every vote.
- Verifies the wallet's Ed25519 signed message.
- Stores a single vote per wallet and poll.
- Converts balances to capped square-root weight; balances do not create linear control.
- Never requests a token transfer, approval, or burn.
- Uses Firestore in Google Cloud and an in-memory store only for local development.

## Local development

```bash
npm install
USE_IN_MEMORY_STORE=true npm run dev
```

## Environment

| Variable | Required | Purpose |
| --- | --- | --- |
| `KIN_MINT` | production | Solana mint to check |
| `SOLANA_RPC_URL` | recommended | Mainnet RPC endpoint; use a dedicated provider before public launch |
| `ALLOWED_ORIGINS` | production | Comma-separated website origins |
| `MIN_KIN_BALANCE` | no | Eligibility floor; default `1` |
| `MAX_VOTE_WEIGHT` | no | Influence cap; default `10` |
| `FIRESTORE_COLLECTION_PREFIX` | no | Firestore namespace; default `kin_signal` |

Cloud Run supplies Application Default Credentials to Firestore through the service account. Do not place a service-account JSON key in this repository.
