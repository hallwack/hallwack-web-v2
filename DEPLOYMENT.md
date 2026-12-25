# Deploying to a VPS

The site is server-side rendered (SSR). TanStack Start already does this, so there is nothing to switch on: `npm run build` writes a Node server to `.output/`, and that server renders each page and serves the static files and `/api/*`.

```
visitor → nginx (HTTPS, cache) → Node on 127.0.0.1:3000 → Spotify, GitHub
```

These steps are for Ubuntu 24.04 or Debian 12. Replace `example.com` with your domain throughout.

**Using Cloudflare Tunnel?** Do steps 1 to 5, then [the tunnel section](#cloudflare-tunnel) in place of steps 6 and 7. You do not need nginx, certbot, `A` records or open web ports, so skip `nginx` in step 1 and `ufw allow 'Nginx Full'`.

## Before you start

- A VPS with SSH access and a user that can use `sudo`.
- A domain with `A` records for `example.com` and `www` pointing to the VPS (and `AAAA` records if it has IPv6).
- Your latest work committed and pushed to GitHub.

## 1. Prepare the server

```bash
sudo apt update && sudo apt upgrade -y
sudo apt install -y git nginx ufw
curl -fsSL https://deb.nodesource.com/setup_24.x | sudo -E bash -
sudo apt install -y nodejs
node -v   # must be 22.12 or newer

sudo ufw allow OpenSSH
sudo ufw allow 'Nginx Full'
sudo ufw enable
```

Create a user that only runs the site:

```bash
sudo adduser --system --group --home /srv/portfolio --shell /bin/bash portfolio
```

## 2. Get the code

If the repository is private, give the server a read-only deploy key:

```bash
sudo -u portfolio -H ssh-keygen -t ed25519 -f /srv/portfolio/.ssh/id_ed25519 -N ''
sudo cat /srv/portfolio/.ssh/id_ed25519.pub
```

Add that line on GitHub under the repository's **Settings → Deploy keys**, without write access. Then clone:

```bash
sudo -u portfolio -H git clone git@github.com:hallwack/hallwack-web-v2.git /srv/portfolio/app
```

The first connection asks you to confirm GitHub's host key. Compare it with [GitHub's published fingerprints](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/githubs-ssh-key-fingerprints).

## 3. Settings

```bash
cd /srv/portfolio/app
sudo -u portfolio cp .env.example .env
sudo -u portfolio nano .env
sudo chmod 600 .env
```

| Variable                                                              | When it is read      | Notes                                                               |
| --------------------------------------------------------------------- | -------------------- | ------------------------------------------------------------------- |
| `VITE_SITE_URL`                                                       | **at build time**    | `https://example.com`, no trailing slash. Rebuild after changing it |
| `SPOTIFY_CLIENT_ID`, `SPOTIFY_CLIENT_SECRET`, `SPOTIFY_REFRESH_TOKEN` | when the server runs | Optional; the card is hidden without them                           |
| `GITHUB_TOKEN`                                                        | when the server runs | Optional; the grid is hidden without it                             |

Get the Spotify refresh token on your own computer, not on the VPS, because Spotify sends you back to `127.0.0.1`. See `README.md`. Never commit `.env`.

## 4. Build and test

```bash
cd /srv/portfolio/app
sudo -u portfolio -H npm ci
sudo -u portfolio -H npm run build
```

`npm ci` also installs the development packages, which the build needs. If the build is killed on a small VPS, add swap:

```bash
sudo fallocate -l 2G /swapfile && sudo chmod 600 /swapfile
sudo mkswap /swapfile && sudo swapon /swapfile
echo '/swapfile none swap sw 0 0' | sudo tee -a /etc/fstab
```

## 5. Run it as a service

Create `/etc/systemd/system/portfolio.service`:

```ini
[Unit]
Description=Portfolio site
After=network-online.target
Wants=network-online.target

[Service]
User=portfolio
WorkingDirectory=/srv/portfolio/app
EnvironmentFile=/srv/portfolio/app/.env
Environment=NODE_ENV=production HOST=127.0.0.1 PORT=3000
ExecStart=/usr/bin/node .output/server/index.mjs
Restart=always
RestartSec=3
NoNewPrivileges=true
ProtectSystem=strict
PrivateTmp=true

[Install]
WantedBy=multi-user.target
```

```bash
sudo systemctl daemon-reload
sudo systemctl enable --now portfolio
systemctl status portfolio
curl -I http://127.0.0.1:3000      # expect 200
```

`HOST=127.0.0.1` keeps Node reachable only through nginx.

## 6. nginx

Create `/etc/nginx/sites-available/portfolio`:

```nginx
# Keeps API answers for as long as the app says, so visitors do not each
# cause a call to Spotify or GitHub.
proxy_cache_path /var/cache/nginx/portfolio keys_zone=portfolio:10m max_size=50m;
limit_req_zone $binary_remote_addr zone=portfolio_api:10m rate=5r/s;

server {
    listen 80;
    listen [::]:80;
    server_name example.com;

    gzip on;
    gzip_types text/css application/javascript application/json application/xml image/svg+xml text/plain;

    proxy_http_version 1.1;
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;

    location /api/ {
        limit_req zone=portfolio_api burst=20 nodelay;
        proxy_cache portfolio;
        proxy_cache_lock on;
        proxy_pass http://127.0.0.1:3000;
    }

    location / {
        proxy_pass http://127.0.0.1:3000;
    }
}

# One address for the site: send www to the bare domain.
server {
    listen 80;
    listen [::]:80;
    server_name www.example.com;
    return 301 https://example.com$request_uri;
}
```

```bash
sudo ln -s /etc/nginx/sites-available/portfolio /etc/nginx/sites-enabled/
sudo rm -f /etc/nginx/sites-enabled/default
sudo nginx -t && sudo systemctl reload nginx
```

## 7. HTTPS

```bash
sudo apt install -y certbot python3-certbot-nginx
sudo certbot --nginx -d example.com -d www.example.com
sudo certbot renew --dry-run
```

Choose to redirect HTTP to HTTPS if asked. Renewal is automatic.

## Cloudflare Tunnel

```
visitor → Cloudflare (HTTPS, cache) → cloudflared on the VPS → Node on 127.0.0.1:3000
```

1. In the Cloudflare dashboard, open **Zero Trust → Networks → Tunnels**. Create a tunnel, or open the one this VPS already runs. For a new one, run the install command shown there on the VPS.
2. Add a public hostname (also called a published application route): `example.com`, service `HTTP`, URL `localhost:3000`. Cloudflare creates the DNS record; delete any old `A` or `AAAA` record for that name first.
3. Send `www` to the bare domain: add a proxied `A` record for `www` pointing to `192.0.2.1`, then under **Rules → Redirect Rules** use the "Redirect from WWW to root" template.
4. Under **SSL/TLS → Edge Certificates**, turn on **Always Use HTTPS**.
5. Under **Caching → Cache Rules**, match URI paths starting with `/api/`, choose **Eligible for cache**, and have the edge TTL follow the `Cache-Control` header. Without this, visitors' requests reach the server and it may call Spotify or GitHub more often.

If `cloudflared` runs in Docker, `localhost` means the container itself: use host networking.

Then continue with step 8. Where Troubleshooting says to clear the nginx cache, use **Caching → Purge Cache** instead, and for `502` also check `systemctl status cloudflared`.

## 8. Check it

```bash
curl -s https://example.com | grep -o '<title>[^<]*</title>'   # rendered on the server
curl -s https://example.com/sitemap.xml                        # shows your domain
curl -s https://example.com/robots.txt
curl -i https://example.com/api/github                         # 200 once the token is set
```

In a browser, "View page source" should show the page text, not an empty shell.

## Updating the site

After pushing changes, including new blog posts:

```bash
cd /srv/portfolio/app
sudo -u portfolio -H git pull --ff-only
sudo -u portfolio -H npm ci
sudo -u portfolio -H npm run build
sudo systemctl restart portfolio
```

The build replaces `.output/` while the old server is still running, so a visitor may see an error for the minute or so this takes. For a portfolio that is usually acceptable.

To go back to an earlier version, `git checkout <commit>`, then repeat the last three commands. Return with `git checkout main`.

## Automatic deploys with GitHub Actions

`.github/workflows/deploy.yml` runs on every push to `main`: it lints and builds on GitHub, copies `.output/` to the VPS, restarts the service, and restores the previous version if the new one does not answer. Finish steps 1 to 7 first. The server's `.env` stays on the server.

On the VPS, let `portfolio` restart its own service and nothing else:

```bash
sudo apt install -y rsync curl
echo 'portfolio ALL=(root) NOPASSWD: /usr/bin/systemctl restart portfolio' | sudo tee /etc/sudoers.d/portfolio
sudo chmod 440 /etc/sudoers.d/portfolio
sudo visudo -c
```

On your own computer, make a key used only for deploys:

```bash
ssh-keygen -t ed25519 -f ~/.ssh/portfolio_deploy -N '' -C github-actions
cat ~/.ssh/portfolio_deploy.pub
```

On the VPS, allow that key (paste the public line in place of `PUBLIC_KEY`):

```bash
sudo -u portfolio mkdir -p -m 700 /srv/portfolio/.ssh
echo 'PUBLIC_KEY' | sudo -u portfolio tee -a /srv/portfolio/.ssh/authorized_keys
sudo -u portfolio chmod 600 /srv/portfolio/.ssh/authorized_keys
```

On GitHub, under **Settings → Secrets and variables → Actions**:

| Name              | Kind     | Value                                                    |
| ----------------- | -------- | -------------------------------------------------------- |
| `VPS_HOST`        | Secret   | The server's IP address or host name                     |
| `VPS_SSH_KEY`     | Secret   | The whole of `~/.ssh/portfolio_deploy` (the private key) |
| `VPS_KNOWN_HOSTS` | Secret   | Output of `ssh-keyscan -t ed25519 YOUR_VPS_HOST`         |
| `VITE_SITE_URL`   | Variable | `https://example.com`, no trailing slash                 |
| `VPS_PORT`        | Variable | Only if SSH is not on port 22; add `-p` to `ssh-keyscan` |

Compare the scanned key with `cat /etc/ssh/ssh_host_ed25519_key.pub` on the VPS. `VPS_HOST` must be written exactly as you gave it to `ssh-keyscan`.

Then push to `main`, or start it by hand under **Actions → Deploy → Run workflow**.

## Troubleshooting

| Symptom                          | Look at                                                                                |
| -------------------------------- | -------------------------------------------------------------------------------------- |
| `502 Bad Gateway`                | `systemctl status portfolio`, then `journalctl -u portfolio -n 50`                     |
| Changed `.env`, nothing happened | `sudo systemctl restart portfolio`; rebuild too if you changed `VITE_SITE_URL`         |
| No canonical link or share image | `VITE_SITE_URL` was empty when you built                                               |
| Spotify card missing             | `curl -i https://example.com/api/spotify`. The refresh token expires after 6 months    |
| Contribution grid missing        | `curl -i https://example.com/api/github`. The token may have expired                   |
| API answer looks stale           | It is cached, for up to an hour for GitHub. `sudo rm -rf /var/cache/nginx/portfolio/*` |

## Google Search Console

Do this once the site is live on HTTPS.

1. Open <https://search.google.com/search-console> and choose **Add property**.
2. Choose **Domain** and enter `example.com`. It covers `www`, `http` and `https`.
3. Google shows a `TXT` record. Add it in your domain's DNS settings, wait a few minutes (sometimes hours), then press **Verify**. Leave the record in place.
4. Open **Sitemaps**, enter `https://example.com/sitemap.xml` and press **Submit**.
5. Paste your home page address into the search bar at the top (**URL inspection**) and choose **Request indexing**. Repeat for `/projects`.

If you cannot edit DNS, choose **URL prefix** instead, pick the **HTML file** method, put the downloaded file in `public/`, then commit and update the site as above.

Appearing in results can take days or weeks, and Google does not promise to index every page. Check progress under **Pages**.
