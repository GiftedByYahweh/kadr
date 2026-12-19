# Deploy

Production runs `docker-compose.yml` on one Hetzner server. GitHub Actions
builds the `kadr-api`, `kadr-worker` and `kadr-caddy` images, pushes them to
GHCR (`ghcr.io/giftedbyyahweh/<image>:<commit sha>` and `:latest`) and then
deploys over SSH: it uploads `docker-compose.yml`, pulls the images of that
commit and restarts the stack. `migrate` applies migrations before `api`
starts. Caddy gets HTTPS certificates automatically.

The `deploy` job runs on every push to `master` after CI passes, once the
`DEPLOY_HOST` variable is set (see step 4). Without it only the images are
published.

## One-time setup

### 1. Keys and tokens

Generate the key GitHub Actions uses to deploy (keep the private key for
step 4):

```sh
ssh-keygen -t ed25519 -N '' -C kadr-deploy -f kadr-deploy
```

Tokens:

- Hetzner Cloud console → project → Security → API tokens → Read & Write.
- Cloudflare → My Profile → API Tokens → Custom token, your account and zone
  only: `Account / Workers R2 Storage / Edit`, `Zone / Zone / Read`,
  `Zone / DNS / Edit`.

### 2. Server, DNS and storage

`infrastructure/environments/prod` creates the Hetzner server (Ubuntu 24.04,
firewall for 22, 80, 443; cloud-init installs Docker, creates the `deploy`
user with the deploy key and `/opt/kadr`), the `A`/`AAAA` records for
`kadr.<domain>`, `kadr-admin.<domain>` and `kadr-gallery.<domain>` (DNS only, so Caddy issues
certificates itself) and the `kadr-prod` R2 bucket with CORS for the admin and
gallery origins.

Create `infrastructure/environments/prod/terraform.tfvars` (not committed):

```hcl
domain                = "<domain>"
account_id            = "<cloudflare account id>"
cloudflare_api_token  = "<cloudflare token>"
hcloud_token          = "<hetzner token>"
server_type           = "<type from the Hetzner price list, e.g. cx23>"
admin_ssh_public_key  = "<contents of ~/.ssh/id_ed25519.pub>"
deploy_ssh_public_key = "<contents of kadr-deploy.pub>"
```

```sh
cd infrastructure/environments/prod
terraform init
terraform apply
```

Cloud-init needs a minute or two after the server appears. Then Cloudflare →
R2 → Manage API tokens → `Object Read & Write` for `kadr-prod` only.

### 3. Environment file

Create `/opt/kadr/.env` on the server (`ssh root@<server_ipv4>`, owner `deploy`,
mode `600`). Addresses come from `terraform output`:

```sh
POSTGRES_USER=kadr
POSTGRES_PASSWORD=<openssl rand -hex 32>
POSTGRES_DB=kadr
PASSWORD_PEPPER=<openssl rand -hex 32>

STORAGE_ENDPOINT=<terraform output storage_endpoint>
STORAGE_REGION=auto
STORAGE_BUCKET=kadr-prod
STORAGE_ACCESS_KEY_ID=<R2 token access key id>
STORAGE_SECRET_ACCESS_KEY=<R2 token secret>
STORAGE_FORCE_PATH_STYLE=false

GALLERY_URL=https://kadr-gallery.<domain>
ADMIN_ADDRESS=kadr-admin.<domain>
GALLERY_ADDRESS=kadr-gallery.<domain>
PORTFOLIO_ADDRESS=kadr.<domain>
```

`PASSWORD_PEPPER` must never change after users are created, otherwise their
passwords stop working.

### 4. GitHub

Repository → Settings → Secrets and variables → Actions:

| Tab       | Name          | Value                          |
| --------- | ------------- | ------------------------------ |
| Variables | `DEPLOY_HOST` | `terraform output server_ipv4` |
| Variables | `DEPLOY_USER` | `deploy`                       |

Repository → Settings → Environments → New environment `production`, then add
environment secrets:

| Name                 | Value                                 |
| -------------------- | ------------------------------------- |
| `DEPLOY_SSH_KEY`     | contents of `kadr-deploy`             |
| `DEPLOY_KNOWN_HOSTS` | output of `ssh-keyscan <server_ipv4>` |

The variables are repository-level because the `deploy` job checks
`DEPLOY_HOST` before it enters the environment.

### 5. First deploy and photographer account

Push to `master` (or re-run the CI workflow). After the deploy job is green:

```sh
ssh root@<server_ipv4>
cd /opt/kadr
docker compose run --rm -it api node --import tsx scripts/create-user.ts
```

## Operations

```sh
cd /opt/kadr
docker compose ps
docker compose logs -f api worker
```

Roll back to an earlier commit:

```sh
IMAGE_TAG=<commit sha> docker compose up -d --no-build --wait
```

Manual commands without `IMAGE_TAG` use `:latest`, which is the last deployed
commit.
