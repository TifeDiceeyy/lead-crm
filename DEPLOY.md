# Lead CRM — Deployment Guide

This app runs as a standard Next.js application. Pick any platform below.

---

## Before You Deploy (All Platforms)

### 1. Copy `.env.example` to `.env.local` and fill it in

```bash
cp .env.example .env.local
```

Minimum required variables:

| Variable | Description |
|---|---|
| `N8N_WEBHOOK_URL_LEAD_CRM` | Your n8n master scoring workflow webhook URL |
| `NEXT_PUBLIC_N8N_DASHBOARD_WEBHOOK_URL` | n8n webhook that returns leads for the dashboard |
| `SCORING_METHOD` | `rule_based` \| `bant` \| `ai` |

Optional (only if using Supabase storage):

| Variable | Description |
|---|---|
| `SUPABASE_URL` | Your Supabase project URL |
| `SUPABASE_SERVICE_KEY` | Supabase service role key |

Source-specific webhooks (only if using those lead sources):

```
N8N_WEBHOOK_URL_TYPEFORM=
N8N_WEBHOOK_URL_JOTFORM=
N8N_WEBHOOK_URL_FORMSTACK=
N8N_WEBHOOK_URL_TALLY=
N8N_WEBHOOK_URL_CALENDLY=
N8N_WEBHOOK_URL_FACEBOOK=
N8N_WEBHOOK_URL_GMAIL=
N8N_WEBHOOK_URL_GOOGLE_ADS=
N8N_WEBHOOK_URL_CHATBOT=
N8N_WEBHOOK_URL_PHONE=
N8N_WEBHOOK_URL_REFERRAL=
N8N_WEBHOOK_URL_WEBINAR=
N8N_WEBHOOK_URL_LINKEDIN=
N8N_WEBHOOK_URL_CSV=
```

### 2. Verify the build locally

```bash
npm install
npm run build
```

Should end with `✓ Generating static pages` and no errors.

---

## Option 1 — Vercel (Recommended)

Vercel is the easiest and fastest path. Zero config needed.

### Steps

1. Push this folder to a GitHub repo
2. Go to [vercel.com](https://vercel.com) → **Add New Project** → Import your repo
3. In the **Environment Variables** section, add all variables from `.env.example`
4. Click **Deploy**

Vercel detects Next.js automatically. Every push to `main` triggers a new deployment.

### Custom Domain

Settings → Domains → Add your domain → Follow the DNS instructions.

---

## Option 2 — Netlify

### Steps

1. Push this folder to a GitHub repo
2. Go to [netlify.com](https://netlify.com) → **Add New Site** → Import from Git
3. Build settings are pre-configured in `netlify.toml`:
   - Build command: `npm run build`
   - Publish directory: `.next`
   - Plugin: `@netlify/plugin-nextjs` (handles API routes + SSR)
4. Go to **Site Settings → Environment Variables** and add all vars from `.env.example`
5. Click **Deploy Site**

### Note

The `netlify.toml` file in this repo handles everything automatically. No manual build configuration needed in the UI.

---

## Option 3 — Railway

### Steps

1. Push this folder to a GitHub repo
2. Go to [railway.app](https://railway.app) → **New Project** → **Deploy from GitHub repo**
3. Railway auto-detects Next.js
4. Click **Variables** → add all vars from `.env.example`
5. Railway sets `PORT` automatically — no action needed

### Alternative: Railway CLI

```bash
npm install -g @railway/cli
railway login
railway init
railway up
railway variables set N8N_WEBHOOK_URL_LEAD_CRM=https://...
```

---

## Option 4 — Render

### Steps

1. Push this folder to a GitHub repo
2. Go to [render.com](https://render.com) → **New** → **Web Service**
3. Connect your GitHub repo
4. Configure:
   - **Environment:** Node
   - **Build Command:** `npm install && npm run build`
   - **Start Command:** `npm start`
5. Add all environment variables from `.env.example`
6. Click **Create Web Service**

---

## Option 5 — Docker (Self-Hosted / Coolify / Any VPS)

A `Dockerfile` and `docker-compose.yml` are included. The Docker image uses Next.js standalone output for minimal image size.

### Quick Start with Docker Compose

```bash
# Copy and fill in your env file
cp .env.example .env.local

# Build and start
docker compose up -d --build
```

The app will be available at `http://localhost:3000`.

### Build Image Only

```bash
docker build -t lead-crm .
docker run -p 3000:3000 --env-file .env.local lead-crm
```

### Coolify

1. Create a new **Service** → **Docker Compose**
2. Paste the contents of `docker-compose.yml`
3. Add your environment variables in the Coolify UI
4. Deploy

### DigitalOcean Droplet / Any VPS

```bash
# On your server
git clone <your-repo> lead-crm
cd lead-crm
cp .env.example .env.local
nano .env.local        # fill in your values
docker compose up -d --build
```

Add a reverse proxy (Nginx or Caddy) pointing port 80/443 → 3000.

**Caddy example (`/etc/caddy/Caddyfile`):**

```
yourdomain.com {
  reverse_proxy localhost:3000
}
```

---

## Option 6 — DigitalOcean App Platform

### Steps

1. Push this folder to a GitHub repo
2. Go to [DigitalOcean](https://cloud.digitalocean.com/apps) → **Create App** → Select your repo
3. DigitalOcean detects Next.js automatically
4. Configure:
   - **Build Command:** `npm run build`
   - **Run Command:** `npm start`
5. In **App Spec → Environment Variables**, add all vars from `.env.example`
6. Choose your plan (Basic works fine) → **Create Resources**

---

## Option 7 — AWS Amplify

### Steps

1. Push this folder to a GitHub repo
2. Go to [AWS Amplify Console](https://console.aws.amazon.com/amplify/) → **New App** → **Host web app**
3. Connect your GitHub repo
4. Amplify auto-detects Next.js (App Router is supported on Amplify Gen 2)
5. In **Environment Variables**, add all vars from `.env.example`
6. Click **Save and Deploy**

### Note on Next.js Version

Amplify fully supports Next.js with the App Router. Server-side routes (`/api/*`) are deployed as Lambda functions automatically.

---

## Option 8 — AWS App Runner

App Runner is a good middle ground — simpler than ECS, more scalable than Amplify.

### Steps

1. **Build and push the Docker image to ECR:**

```bash
# Set your vars
REGION=us-east-1
ACCOUNT_ID=$(aws sts get-caller-identity --query Account --output text)
REPO=lead-crm

# Create ECR repo (first time only)
aws ecr create-repository --repository-name $REPO --region $REGION

# Login and push
aws ecr get-login-password --region $REGION | \
  docker login --username AWS --password-stdin $ACCOUNT_ID.dkr.ecr.$REGION.amazonaws.com

docker build -t $REPO .
docker tag $REPO:latest $ACCOUNT_ID.dkr.ecr.$REGION.amazonaws.com/$REPO:latest
docker push $ACCOUNT_ID.dkr.ecr.$REGION.amazonaws.com/$REPO:latest
```

2. **Create App Runner service:**
   - Go to [AWS App Runner Console](https://console.aws.amazon.com/apprunner/)
   - **Create Service** → **Container registry** → **Amazon ECR**
   - Select your ECR image
   - Set **Port** to `3000`
   - Add all environment variables under **Configure service → Environment variables**
   - Click **Create & Deploy**

---

## Option 9 — AWS ECS + Fargate

A `task-definition.json` is included for ECS Fargate deployment.

### Steps

#### 1. Push Docker Image to ECR

```bash
REGION=us-east-1
ACCOUNT_ID=$(aws sts get-caller-identity --query Account --output text)

# Create ECR repo (first time only)
aws ecr create-repository --repository-name lead-crm --region $REGION

# Login, build, tag, push
aws ecr get-login-password --region $REGION | \
  docker login --username AWS --password-stdin $ACCOUNT_ID.dkr.ecr.$REGION.amazonaws.com

docker build -t lead-crm .
docker tag lead-crm:latest $ACCOUNT_ID.dkr.ecr.$REGION.amazonaws.com/lead-crm:latest
docker push $ACCOUNT_ID.dkr.ecr.$REGION.amazonaws.com/lead-crm:latest
```

#### 2. Store Secrets in AWS Secrets Manager

```bash
aws secretsmanager create-secret \
  --name lead-crm/N8N_WEBHOOK_URL_LEAD_CRM \
  --secret-string "https://your-n8n-instance/webhook/lead-crm" \
  --region $REGION

aws secretsmanager create-secret \
  --name lead-crm/SUPABASE_URL \
  --secret-string "https://xxxx.supabase.co" \
  --region $REGION

aws secretsmanager create-secret \
  --name lead-crm/SUPABASE_SERVICE_KEY \
  --secret-string "your-service-role-key" \
  --region $REGION
```

#### 3. Create CloudWatch Log Group

```bash
aws logs create-log-group --log-group-name /ecs/lead-crm --region $REGION
```

#### 4. Register Task Definition

Replace `<ACCOUNT_ID>` and `<REGION>` in `task-definition.json`, then:

```bash
# Replace placeholders
sed -i "s/<ACCOUNT_ID>/$ACCOUNT_ID/g; s/<REGION>/$REGION/g" task-definition.json

aws ecs register-task-definition \
  --cli-input-json file://task-definition.json \
  --region $REGION
```

#### 5. Create ECS Cluster and Service

```bash
# Create cluster
aws ecs create-cluster --cluster-name lead-crm --region $REGION

# Create service (attach to your VPC/subnets/security groups)
aws ecs create-service \
  --cluster lead-crm \
  --service-name lead-crm-svc \
  --task-definition lead-crm \
  --desired-count 1 \
  --launch-type FARGATE \
  --network-configuration "awsvpcConfiguration={subnets=[subnet-xxxx],securityGroups=[sg-xxxx],assignPublicIp=ENABLED}" \
  --region $REGION
```

#### 6. Add a Load Balancer (optional but recommended for production)

Create an Application Load Balancer pointing to port 3000 of your ECS tasks through the AWS console or CLI.

---

## Post-Deployment Checklist

- [ ] Open `https://your-domain.com/setup` — complete the setup wizard
- [ ] Submit a test lead via `https://your-domain.com/form`
- [ ] Check `https://your-domain.com/dashboard` — lead should appear
- [ ] Verify n8n received the webhook and scored the lead
- [ ] Verify Google Sheets was updated by n8n

---

## Environment Variables Reference

| Variable | Required | Description |
|---|---|---|
| `N8N_WEBHOOK_URL_LEAD_CRM` | Yes | Master scoring + routing workflow |
| `NEXT_PUBLIC_N8N_DASHBOARD_WEBHOOK_URL` | Yes | Dashboard data feed (returns leads) |
| `SCORING_METHOD` | Yes | `rule_based` \| `bant` \| `ai` |
| `SUPABASE_URL` | Only for Supabase storage | Supabase project URL |
| `SUPABASE_SERVICE_KEY` | Only for Supabase storage | Supabase service role key |
| `N8N_WEBHOOK_URL_TYPEFORM` | Only for Typeform source | Typeform-specific n8n webhook |
| `N8N_WEBHOOK_URL_JOTFORM` | Only for JotForm source | JotForm-specific n8n webhook |
| *(other source URLs)* | Only if enabled | See `.env.example` |
