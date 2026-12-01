# Web deployment

This guide covers deploying the `WEB/` browser demo publicly from an openSUSE computer with Nginx, DuckDNS, and HTTPS.

The web demo stores data in the visitor's browser. It does not add accounts, a database, synchronization, or import/export. For packaging the mobile prototype as an APK, see the [dedicated Android APK guide](MOBILE/APK_GUIDE.md).

## 1. Deploy WEB on openSUSE with Nginx and DuckDNS

### Before you start

You need:

- An openSUSE computer that stays on and is reachable from the internet.
- A DuckDNS domain, for example `yourname.duckdns.org`.
- Access to configure the router connected to that computer.
- Ports 80 and 443 available through the router and internet provider.

If the internet provider uses carrier-grade NAT (CGNAT) or blocks inbound connections, router port forwarding will not be enough. Ask the provider for a public IP or use a publicly reachable host instead.

### 1. Create a DuckDNS domain and keep its IP updated

Create a domain and retrieve its token at [DuckDNS](https://www.duckdns.org/). Keep the token private; do not put it in this repository.

Install the web server and tools:

```bash
sudo zypper refresh
sudo zypper install nginx curl cronie
sudo systemctl enable --now nginx
```

Create a private updater script, replacing the two example values:

```bash
mkdir -p "$HOME/duckdns"
chmod 700 "$HOME/duckdns"
cat > "$HOME/duckdns/update.sh" <<'EOF'
#!/bin/sh
set -eu

DOMAIN="yourname"
TOKEN="replace-with-your-duckdns-token"

response=$(curl --fail --silent --show-error --get \
  "https://www.duckdns.org/update" \
  --data-urlencode "domains=$DOMAIN" \
  --data-urlencode "token=$TOKEN" \
  --data-urlencode "ip=")

printf '%s\n' "$response"
test "$response" = "OK"
EOF
chmod 700 "$HOME/duckdns/update.sh"
"$HOME/duckdns/update.sh"
```

The domain value is the subdomain only, without `.duckdns.org`. A successful update prints `OK`. The script contains the private token, so keep its permissions private and never commit or share it.

Enable the cron service if it is not already running. Unit names can vary by openSUSE release; find the installed unit with:

```bash
systemctl list-unit-files | grep -E 'cron|crond'
```

Enable the matching service, then add a five-minute update in your user's crontab:

```bash
sudo systemctl enable --now NAME.service
crontab -e
```

Replace `NAME.service` with the cron unit shown on your system, then add this line:

```cron
*/5 * * * * "$HOME/duckdns/update.sh" >> "$HOME/duckdns/update.log" 2>&1
```

Check `update.log` if the hostname stops resolving to the current public IP.

### 2. Copy the static web app onto the server

From the repository root:

```bash
sudo install -d -o root -g root -m 755 /srv/www/listsaplenty
sudo cp WEB/index.html WEB/styles.css WEB/app.js /srv/www/listsaplenty/
sudo chmod -R a+rX /srv/www/listsaplenty
```

### 3. Configure Nginx

Create `/etc/nginx/conf.d/listsaplenty.conf` (if that directory is included from the `http` section of `/etc/nginx/nginx.conf`) with this server block. Replace the example hostname:

```nginx
server {
    listen 80;
    listen [::]:80;
    server_name yourname.duckdns.org;

    root /srv/www/listsaplenty;
    index index.html;

    location / {
        try_files $uri $uri/ =404;
    }

    location ~* \.(css|js|json|svg)$ {
        add_header Cache-Control "no-cache";
    }
}
```

Check and reload Nginx:

```bash
sudo nginx -t
sudo systemctl reload nginx
```

If Nginx reports an error, fix the reported configuration problem before reloading. If `conf.d` is not included on your release, add the server block to the appropriate included Nginx configuration file.

### 4. Allow web traffic through the router and firewall

Give the openSUSE computer a reserved local IP address in the router. Forward **TCP port 80** and **TCP port 443** from the router to that address.

If the machine uses `firewalld`, check its active zone:

```bash
sudo firewall-cmd --get-active-zones
```

Replace `public` below with the active zone name if different:

```bash
sudo firewall-cmd --zone=public --add-service=http --permanent
sudo firewall-cmd --zone=public --add-service=https --permanent
sudo firewall-cmd --reload
```

If you use the openSUSE firewall managed by YaST instead, allow HTTP and HTTPS there. Do not expose SSH or other services just to serve this site.

Test from a device outside your home network:

```text
http://yourname.duckdns.org
```

If it does not load, verify DuckDNS resolves to your current public IP, the router forwards both ports to the correct machine, the firewall allows HTTP, and your ISP permits inbound connections.

### 5. Enable HTTPS

Use the [Certbot instructions](https://certbot.eff.org/instructions) for your openSUSE release and Nginx to install Certbot and its Nginx plugin. Then request a certificate, substituting your hostname:

```bash
sudo certbot --nginx -d yourname.duckdns.org
sudo certbot renew --dry-run
```

Complete Certbot's prompts and choose its HTTP-to-HTTPS redirect option. The dry run checks that certificate renewal is configured. Confirm the site works at:

```text
https://yourname.duckdns.org
```

The DuckDNS hostname must resolve publicly, and inbound TCP port 80 must be reachable for the usual HTTP-01 certificate validation. Keep port 443 open for HTTPS. If your DNS has an IPv6 (`AAAA`) record, it must point to a working IPv6 route as well; remove or correct a stale record.

### Updating the web version

After changing files under `WEB/`, copy the updated files and reload Nginx:

```bash
sudo cp WEB/index.html WEB/styles.css WEB/app.js /srv/www/listsaplenty/
sudo chmod -R a+rX /srv/www/listsaplenty
sudo nginx -t && sudo systemctl reload nginx
```

Updates to the web version do not update an already-built APK.

## References

- [DuckDNS Linux updater instructions](https://www.duckdns.org/install.jsp)
- [openSUSE Nginx information](https://en.opensuse.org/SDB:Installing_Nginx)
- [Certbot instructions](https://certbot.eff.org/instructions)
