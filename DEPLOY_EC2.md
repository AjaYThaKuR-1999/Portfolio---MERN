# AWS EC2 Deployment Guide (PM2 + Nginx + GitHub Actions)

Step-by-step guide to prepare an Ubuntu EC2 instance once so GitHub Actions deploys automatically on every push to `main`.

---

## 1. Launch EC2 Instance
- **AMI**: Ubuntu Server 24.04 LTS
- **Instance Type**: `t2.micro` or `t3.micro` (Free Tier)
- **Key Pair**: Create/download `.pem` key (you'll paste its contents into GitHub Secrets)
- **Security Group Inbound Rules**:
  - `SSH (22)` — Your IP (or `0.0.0.0/0` for GitHub Actions SSH)
  - `HTTP (80)` — `0.0.0.0/0`
  - `HTTPS (443)` — `0.0.0.0/0`

---

## 2. One-Time EC2 Server Setup
SSH into your EC2 instance and run:

```bash
# Update system & install Nginx
sudo apt update && sudo apt upgrade -y
sudo apt install -y nginx curl

# Install Node.js 22
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
sudo apt install -y nodejs

# Install PM2 globally & enable auto-start on reboot
sudo npm install -g pm2
pm2 startup systemd
# (Run the `sudo env ...` command that pm2 outputs)

# Create deployment directory owned by ubuntu user
sudo mkdir -p /var/www/portfolio/client/dist /var/www/portfolio/server
sudo chown -R ubuntu:ubuntu /var/www/portfolio
```

---

## 3. Create Production `.env` on EC2
Create `/var/www/portfolio/server/.env` (never committed to Git):

```bash
nano /var/www/portfolio/server/.env
```

Paste:
```env
NODE_ENV=production
PORT=5000
MONGO_URI=your_mongodb_atlas_connection_string
CLIENT_URL=http://YOUR_EC2_PUBLIC_IP
JWT_SECRET=a_very_long_random_production_secret
JWT_EXPIRES_IN=7d
```

---

## 4. Configure Nginx (One-Time)
Create `/etc/nginx/sites-available/portfolio`:

```bash
sudo nano /etc/nginx/sites-available/portfolio
```

Paste:
```nginx
server {
    listen 80;
    server_name _;

    # React static build
    root /var/www/portfolio/client/dist;
    index index.html;

    # React Router SPA fallback
    location / {
        try_files $uri $uri/ /index.html;
    }

    # Express API reverse proxy
    location /api/ {
        proxy_pass http://127.0.0.1:5000;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

Enable it and reload Nginx:
```bash
sudo ln -sf /etc/nginx/sites-available/portfolio /etc/nginx/sites-enabled/default
sudo nginx -t
sudo systemctl reload nginx
```

---

## 5. Enable GitHub Actions CD
In your GitHub Repo → **Settings → Secrets and variables → Actions**:

1. **Secrets** (New repository secret):
   - `EC2_HOST` → Your EC2 Public IPv4 address
   - `EC2_USER` → `ubuntu`
   - `EC2_SSH_KEY` → Full contents of your `.pem` private key file
2. **Variables** (New repository variable):
   - `ENABLE_DEPLOY` → `true`

From then on, every push to `main` builds `client` + `server`, uploads artifacts to EC2, installs prod dependencies, and restarts `portfolio-api` via PM2.

---

## 6. Optional: Free HTTPS with Certbot (When You Add a Domain)
```bash
sudo apt install -y certbot python3-certbot-nginx
sudo certbot --nginx -d yourdomain.com -d www.yourdomain.com
```
Update `CLIENT_URL=https://yourdomain.com` in `/var/www/portfolio/server/.env` and run `pm2 restart portfolio-api`.
