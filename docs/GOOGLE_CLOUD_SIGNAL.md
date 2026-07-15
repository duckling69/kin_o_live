# Google Cloud setup for KIN Signal

This deploys only the signed-vote API to Cloud Run and stores votes in Firestore. Keep the website on its existing host. Cloud Run can scale to zero, so there is no reason to reserve always-on capacity before beta.

Official references:

- [Install the Google Cloud CLI](https://cloud.google.com/sdk/docs/install)
- [Create and manage Firestore databases](https://cloud.google.com/firestore/native/docs/manage-databases)
- [Deploy Cloud Run services from source](https://cloud.google.com/run/docs/deploying-source-code)
- [Configure a Cloud Run service identity](https://cloud.google.com/run/docs/configuring/services/service-identity)
- [Create budget alerts](https://cloud.google.com/billing/docs/how-to/budgets)

## 1. Pick or create the project

Open [Google Cloud Console](https://console.cloud.google.com/) and note the **Project ID** (not only the display name). Replace `YOUR_PROJECT_ID` below.

```bash
gcloud auth login
gcloud config set project YOUR_PROJECT_ID
gcloud config set run/region asia-south1
```

`asia-south1` keeps the API and database in Mumbai. A Firestore location cannot be changed later, so use another region now if most beta users will be elsewhere.

## 2. Protect the $300 credit

Before deploying, open [Billing → Budgets & alerts](https://console.cloud.google.com/billing/budgets) and create a project-scoped budget:

- Budget amount: **$25/month**
- Email thresholds: **50%, 80%, 100%**
- Forecast threshold: **100%**

Budget alerts notify you; they are not a hard spending cap. Leave Cloud Run minimum instances at `0`.

## 3. Enable the required APIs

```bash
gcloud services enable \
  run.googleapis.com \
  firestore.googleapis.com \
  cloudbuild.googleapis.com \
  artifactregistry.googleapis.com
```

## 4. Create Firestore

Create the default Firestore Standard database in Native mode with restrictive client access:

```bash
gcloud firestore databases create \
  --database='(default)' \
  --location=asia-south1 \
  --edition=standard \
  --type=firestore-native
```

If the default database already exists, do not create a second one. Check with:

```bash
gcloud firestore databases list
```

The browser never connects to Firestore. Only the Cloud Run service account can read and write votes.

## 5. Create a least-privilege service account

```bash
gcloud iam service-accounts create kin-signal-api \
  --display-name="kin-o KIN Signal API"

gcloud projects add-iam-policy-binding YOUR_PROJECT_ID \
  --member="serviceAccount:kin-signal-api@YOUR_PROJECT_ID.iam.gserviceaccount.com" \
  --role="roles/datastore.user"
```

Do **not** create or download a service-account JSON key. Cloud Run supplies credentials through its service identity.

## 6. Configure runtime values

Create a local file named `services/signal-api/signal.env.yaml` (it is intentionally git-ignored):

```yaml
KIN_MINT: "59hnixSn47LtAHXq9YTvZsBe1TRYqPefMXQMtPpqdory"
SOLANA_RPC_URL: "https://api.mainnet-beta.solana.com"
ALLOWED_ORIGINS: "https://kin-o.live,https://www.kin-o.live"
MIN_KIN_BALANCE: "1"
MAX_VOTE_WEIGHT: "10"
FIRESTORE_COLLECTION_PREFIX: "kin_signal"
```

The public Solana RPC is suitable for a private test, but it is rate-limited. Before inviting the community, replace it with a dedicated mainnet RPC URL from a provider such as Helius or QuickNode. Treat an RPC URL containing an API key like a secret.

## 7. Deploy the service

From the repository root:

```bash
gcloud run deploy kin-signal-api \
  --source services/signal-api \
  --region asia-south1 \
  --allow-unauthenticated \
  --service-account="kin-signal-api@YOUR_PROJECT_ID.iam.gserviceaccount.com" \
  --env-vars-file=services/signal-api/signal.env.yaml \
  --min=0 \
  --max=3 \
  --memory=256Mi \
  --cpu=1
```

Get the resulting URL:

```bash
gcloud run services describe kin-signal-api \
  --region=asia-south1 \
  --format='value(status.url)'
```

Verify it:

```bash
curl "YOUR_CLOUD_RUN_URL/health"
curl "YOUR_CLOUD_RUN_URL/v1/polls"
```

## 8. Connect the website

In the website's Vercel project, add these **Production and Preview** environment variables:

```text
NEXT_PUBLIC_SIGNAL_API_URL=YOUR_CLOUD_RUN_URL
NEXT_PUBLIC_KIN_MINT=59hnixSn47LtAHXq9YTvZsBe1TRYqPefMXQMtPpqdory
NEXT_PUBLIC_SOLANA_RPC_URL=YOUR_SOLANA_RPC_URL
```

Redeploy the website, open `/signal`, connect a Solana wallet, and test with a wallet that owns at least `1 $KIN`.

## Before public promotion

- Confirm the mint address and token decimals on Solscan.
- Use a dedicated Solana RPC and monitor its rate limits.
- Run an abuse test with duplicate wallets, expired challenges, invalid signatures, and closed polls.
- Publish clear token-risk and governance disclosures; do not describe `$KIN` as an investment or promise price appreciation.
- Have counsel review public token and governance language for the jurisdictions you target.
