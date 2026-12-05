# Deploying with Coolify

Production runs on a [Coolify](https://coolify.io) server as one Docker Compose resource built from `docker-compose.coolify.yml`. Coolify clones the repo, builds the images on its own server, routes `inertia.it.com` to the stack through its proxy (Traefik) and issues the TLS certificate. The database is the shared PostgreSQL 16 in Coolify's **Shared Infrastructure** project (`shared-postgres`). See [Database](#database-shared-postgres).

Cutover finished on 2026-10-21: `inertia.it.com` and `www.inertia.it.com` are served by the `inertia` resource (Inertia project, `production` environment, uuid `smu9zcyqqxhwhd7fybqqmn7j`) on `https://coolify.homecloud.one`.

The Coolify proxy's `--providers.docker.constraints` setting (Servers → localhost → Proxy) lists the app uuids Traefik routes; hosts it doesn't route fall through to the host nginx. Keep Inertia's uuid in that list.

```
browser ──https──▶ Coolify proxy (Traefik, TLS)
                        │
                        ▼
                  web (nginx :80) ── static webpack build
                   ├── / /features /pricing /about /robots.txt /sitemap.xml,
                   │   /api/*, /mcp, /rails/active_storage/*  ──▶ api (Rails :3000) ──▶ shared PostgreSQL
                   └── /collab (WebSocket)              ──▶ collab (Hocuspocus :1234) ──▶ api
```

| Service | Built from | Health check |
| --- | --- | --- |
| `web` | `frontend/Dockerfile` (webpack build served by nginx, config in `frontend/nginx/default.conf`) | `GET /healthz` |
| `api` | `backend/Dockerfile`; `bin/docker-entrypoint` runs `db:prepare` before the server starts, so migrations run on every deploy | `GET /up` |
| `collab` | `collab-server/Dockerfile` | `GET /` on port 1234 |

Only `web` gets a domain. `api` and `collab` are reachable only inside the stack's network; `api` also joins Coolify's external `coolify` network to reach the shared PostgreSQL container by its name. Uploads (Active Storage, disk service) live in the `inertiaitcom_storage` Docker volume, the one the old droplet stack created; the compose file mounts it as an external volume, so it must exist before the first deploy.

`config.assume_ssl` is on in production: every public request arrives through Coolify's TLS proxy, and the collab service and health checks call `http://api:3000` directly, which `force_ssl` would otherwise redirect.

## Deploys

CI runs only when started by hand (Alex, 2026-11-19: GitHub Actions no longer runs on push or pull requests), so a push to `main` does not deploy by itself. To deploy, run the CI workflow on `main` from the Actions tab ("Run workflow"), or use **Deploy** in Coolify. Coolify reads the repo through its GitHub App with **Auto Deploy off**; the `image` job in `.github/workflows/ci.yml` builds the web, api and collab images and pushes them to GHCR (`ghcr.io/perfect-ink/inertia/<service>/prod:sha-<commit>`), and the last job, `deploy`, runs after every other CI job succeeds on `main`, sets the resource's `IMAGE_TAG` to that commit and POSTs its deploy endpoint. Nothing is built on the VPS: Coolify pulls the images and starts the new containers and only switches traffic once their health checks pass.

To deploy by hand, use **Deploy** on the resource in Coolify.

## Configuration

Set these in the resource's **Environment Variables** tab in Coolify. Only `RAILS_MASTER_KEY` and `DATABASE_URL` are required; the rest default to the `inertia.it.com` values in `docker-compose.coolify.yml`.

| Variable | Used by | Notes |
| --- | --- | --- |
| `RAILS_MASTER_KEY` | api | Contents of `backend/config/master.key`. Decrypts `config/credentials.yml.enc` (`secret_key_base`, `jwt_secret_key`, the `database:` connection). Mark it as a secret. |
| `DATABASE_URL` | api | `postgres://<user>:<password>@ueatxx7exko0js1mqgkcs0wn:5432/inertia_production`: shared-postgres's internal URL from its Coolify page, with the database at the end changed from `/takeover_production` to `/inertia_production`. Mark it as a secret. Required: the deploy fails without it. |
| `APP_URL` | api | Public origin. The frontend bundle's `API_URL` is set in CI's `image` job, and used for Active Storage URLs from background jobs. |
| `COLLAB_URL` | web (build, set in CI's `image` job) | Public WebSocket URL, `wss://inertia.it.com/collab`. |
| `CORS_ORIGINS` | api | Defaults to the public origin plus `capacitor://localhost` (iOS app). |
| `OAUTH_CALLBACK_BASE_URL`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `APPLE_CLIENT_ID`, `APPLE_TEAM_ID`, `APPLE_KEY_ID`, `APPLE_PRIVATE_KEY` | api | Social sign-in; each provider stays off while its values are empty. |
| `ANTHROPIC_API_KEY` | api | Anthropic API key for AI workers. Mark it as a secret. Empty (the default) keeps workers off: queued runs fail with "No AI client is configured". With a key, task text is sent to Anthropic's API when a worker runs. Read once at boot, so changing it needs a restart. |

The bundle's `API_URL` and `COLLAB_URL` are build arguments in CI's `image` job: changing them means editing the workflow and running CI. Never put a secret in them, since they ship to every browser.

CI's deploy job needs two GitHub secrets: `COOLIFY_WEBHOOK` (`https://coolify.homecloud.one/api/v1/deploy?uuid=smu9zcyqqxhwhd7fybqqmn7j&force=false`) and `COOLIFY_TOKEN` (a Coolify API token with deploy permission, from Keys & Tokens). Without them the job fails and nothing deploys.

## One-time setup

1. **Server.** Coolify (`https://coolify.homecloud.one`) runs on the droplet itself (104.131.183.186) as the `localhost` server; its Traefik proxy holds ports 80/443 and passes hosts it doesn't route on to the host nginx, which still serves other sites. The resource lives in the **Inertia** project, `production` environment.
2. **Database.** Set `DATABASE_URL` (above). The first boot creates `inertia_production` on the shared PostgreSQL and loads the schema.
3. **Repository.** In Coolify: Sources → add a GitHub App with access to `perfct-ink/inertia`.
4. **Resource.** New resource → the GitHub App source → `perfct-ink/inertia`, branch `main`, build pack **Docker Compose**, compose file `/docker-compose.coolify.yml`.
5. **Domain.** On the `web` service, set the domain to `https://inertia.it.com,https://www.inertia.it.com`. Leave `api` and `collab` without a domain.
6. **Environment.** Add `RAILS_MASTER_KEY` (plus any social sign-in values) as above.
7. **Auto Deploy.** Leave it off under the resource's Advanced settings; CI's deploy job starts deploys. Add the `COOLIFY_WEBHOOK` and `COOLIFY_TOKEN` GitHub secrets (above).
8. **First deploy.** Click Deploy and wait for all three services to report healthy. Before DNS moves, you can check it on a temporary domain (Coolify can generate an sslip.io one) or with `curl -H 'Host: inertia.it.com' http://<server-ip>/healthz`.

## Cutover from the droplet (done 2026-10-21)

Both stacks mounted the same `inertiaitcom_storage` volume, so no uploads were copied. The `web` domain moved from a test sslip.io address to `inertia.it.com`, and the droplet deploy (`deploy/deploy.sh`, `docker-compose.prod.yml`, the host nginx vhost) was removed from the repo. What's left on the droplet is a one-time cleanup by hand, in Coolify → Servers → localhost → Terminal or over SSH:

```
sudo rm /etc/nginx/sites-enabled/inertia.it.com /etc/nginx/sites-available/inertia.it.com && sudo nginx -t && sudo systemctl reload nginx
cd /var/www/inertia.it.com && docker compose down
```

Keep the `inertiaitcom_storage` volume: Coolify uses it.

## Database (shared PostgreSQL)

The database is `inertia_production` on `shared-postgres` (uuid `ueatxx7exko0js1mqgkcs0wn`, image `postgres:16-alpine`) in Coolify's Shared Infrastructure project, production environment. It isn't public; the `api` container reaches it on the `coolify` Docker network by its container name, which is the uuid.

It connects as the instance's `takeover` user (the image's superuser), so the first boot's `db:prepare` creates `inertia_production` and loads the schema itself.

### Switch from MySQL (2026-10-29)

Production moved from the DigitalOcean managed MySQL cluster to `inertia_production` on shared-postgres on 2026-10-29. Alex chose not to copy the MySQL data, so the PostgreSQL database started empty and accounts and documents from before then aren't in it. At Alex's request the old `inertia_production` database was then dropped from the DigitalOcean MySQL cluster (`db-mysql-nyc3-18456`); the cluster itself stays, since other apps' databases live there. The `database:` block in the Rails credentials is now unused.

## Rollback

In Coolify, the resource's **Deployments** tab can redeploy any earlier successful deployment. Migrations don't roll back automatically, so keep schema changes backward compatible or plan their reversal.

Two shipped migrations cannot be reversed by `rails db:rollback`: `20260611051106_add_workspace_id_to_tasks` and `20261021000001_create_task_participants` run a data backfill with a bare `execute` inside `change`, so rolling back past them raises `ActiveRecord::IrreversibleMigration`. They are not edited, since they have already run. If production ever needs to go back past either one, the recovery is to redeploy the earlier release and restore the database from the backup taken before the deploy (take one before any risky migration), not to run `db:rollback`.

## Running the production stack locally

`make build-coolify` builds the three production images. To run them, supply `RAILS_MASTER_KEY` (or `SECRET_KEY_BASE`, `JWT_SECRET_KEY` and a `DATABASE_URL` for a local PostgreSQL), create the external network once with `docker network create coolify`, and publish `web`'s port 80.
