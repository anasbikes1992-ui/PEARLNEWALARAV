# PearlHub Pro — Contabo VPS + aaPanel Deployment Guide

> Full production deployment for Laravel API + Next.js Web + Supabase PostgreSQL on a Contabo VPS managed with aaPanel.

---

## Table of Contents

1. [Server Requirements](#1-server-requirements)
2. [Initial Server Setup](#2-initial-server-setup)
3. [aaPanel Installation](#3-aapanel-installation)
4. [Backend (Laravel) Deployment](#4-backend-laravel-deployment)
5. [Web (Next.js) Deployment](#5-web-nextjs-deployment)
6. [Nginx Configuration](#6-nginx-configuration)
7. [SSL Certificates](#7-ssl-certificates)
8. [Supabase PostgreSQL Connection](#8-supabase-postgresql-connection)
9. [Queue & Scheduler](#9-queue--scheduler)
10. [Firebase Push Notifications](#10-firebase-push-notifications)
11. [Backup Strategy](#11-backup-strategy)
12. [Monitoring & Maintenance](#12-monitoring--maintenance)
13. [Production Checklist](#13-production-checklist)

---

## 1. Server Requirements

| Resource | Minimum | Recommended |
|----------|---------|-------------|
| CPU | 2 vCPU | 4 vCPU |
| RAM | 4 GB | 8 GB |
| Storage | 40 GB SSD | 80 GB NVMe |
| OS | Ubuntu 22.04 LTS | Ubuntu 24.04 LTS |
| Bandwidth | 1 TB | Unlimited |

**Contabo Plan:** VPS S or higher (4 vCPU, 8 GB RAM, 200 GB NVMe recommended).

---

## 2. Initial Server Setup

```bash
# SSH into your Contabo server
ssh root@YOUR_SERVER_IP

# Update system
apt update && apt upgrade -y

# Set hostname
hostnamectl set-hostname pearlhub-prod

# Create deploy user (do not run the app as root)
adduser deploy
usermod -aG sudo deploy

# Configure firewall
ufw allow OpenSSH
ufw allow 80
ufw allow 443
ufw allow 8888  # aaPanel (remove after setup if desired)
ufw enable
```

---

## 3. aaPanel Installation

```bash
# Install aaPanel (run as root)
wget -O install.sh https://www.aapanel.com/script/install_7.0_en.sh && bash install.sh aapanel

# Note the panel URL, username, and password from output
# Access: http://YOUR_SERVER_IP:8888/RANDOM_PATH
```

**Install in aaPanel App Store:**
- Nginx (latest)
- PHP 8.3
- Redis 7.x
- Node.js 20.x (via Node.js Version Manager in aaPanel)

**PHP 8.3 Extensions** (enable in aaPanel → PHP → Extensions):
- pdo_pgsql
- pgsql
- mbstring
- xml
- curl
- zip
- bcmath
- redis
- gd
- intl
- fileinfo

> Do NOT install MySQL — we use Supabase PostgreSQL remotely.

---

## 4. Backend (Laravel) Deployment

### 4.1 Upload Code

```bash
# As deploy user
cd /www/wwwroot

# Clone from your Git repository
git clone https://github.com/YOUR_ORG/pearlhub-pro.git
cd pearlhub-pro/backend

# Install Composer dependencies (no dev)
composer install --no-dev --optimize-autoloader
```

### 4.2 Environment Configuration

```bash
cp .env.example .env

# Edit with production values
nano .env
```

**Critical `.env` values for production:**

```ini
APP_NAME="PearlHub Pro"
APP_ENV=production
APP_DEBUG=false
APP_URL=https://api.pearlhub.lk

DB_CONNECTION=pgsql
DB_HOST=db.YOUR_PROJECT_REF.supabase.co
DB_PORT=5432
DB_DATABASE=postgres
DB_USERNAME=postgres
DB_PASSWORD=YOUR_SUPABASE_DB_PASSWORD

CACHE_STORE=redis
QUEUE_CONNECTION=redis
SESSION_DRIVER=redis

REDIS_HOST=127.0.0.1
REDIS_PORT=6379

WEBXPAY_PUBLIC_KEY=your_live_public_key
WEBXPAY_SECRET_KEY=your_live_secret_key
WEBXPAY_SANDBOX=false

MAIL_MAILER=smtp
MAIL_HOST=smtp.your-provider.com
MAIL_PORT=587
MAIL_USERNAME=noreply@pearlhub.lk
MAIL_PASSWORD=your_mail_password
MAIL_ENCRYPTION=tls
MAIL_FROM_ADDRESS=noreply@pearlhub.lk
MAIL_FROM_NAME="PearlHub Pro"
```

### 4.3 Application Setup

```bash
php artisan key:generate
php artisan migrate --force
php artisan db:seed --force  # Only if needed
php artisan config:cache
php artisan route:cache
php artisan view:cache
php artisan storage:link

# Set permissions
chown -R www:www /www/wwwroot/pearlhub-pro/backend
chmod -R 755 /www/wwwroot/pearlhub-pro/backend/storage
chmod -R 755 /www/wwwroot/pearlhub-pro/backend/bootstrap/cache
```

---

## 5. Web (Next.js) Deployment

### 5.1 Build

```bash
cd /www/wwwroot/pearlhub-pro/web

# Install dependencies
npm ci --production=false  # Need devDeps for build

# Create production env
cp .env.example .env.local
nano .env.local
```

**`.env.local` content:**

```ini
NEXT_PUBLIC_API_BASE_URL=https://api.pearlhub.lk/api/v1
NEXT_PUBLIC_SITE_URL=https://pearlhub.lk
```

```bash
# Build
npm run build
```

### 5.2 Run with PM2

```bash
# Install PM2 globally
npm install -g pm2

# Start Next.js
cd /www/wwwroot/pearlhub-pro/web
pm2 start npm --name "pearlhub-web" -- start -- -p 3000

# Save PM2 process list and set startup
pm2 save
pm2 startup
```

---

## 6. Nginx Configuration

### 6.1 Backend API (`api.pearlhub.lk`)

Create site in aaPanel or add config manually:

```nginx
server {
    listen 80;
    listen 443 ssl http2;
    server_name api.pearlhub.lk;

    root /www/wwwroot/pearlhub-pro/backend/public;
    index index.php;

    # SSL (managed by aaPanel / Let's Encrypt)
    ssl_certificate    /www/server/panel/vhost/cert/api.pearlhub.lk/fullchain.pem;
    ssl_certificate_key /www/server/panel/vhost/cert/api.pearlhub.lk/privkey.pem;

    # Security headers
    add_header X-Content-Type-Options nosniff always;
    add_header X-Frame-Options DENY always;
    add_header X-XSS-Protection "1; mode=block" always;
    add_header Referrer-Policy strict-origin-when-cross-origin always;
    add_header Strict-Transport-Security "max-age=31536000; includeSubDomains; preload" always;

    # Max upload size
    client_max_body_size 20m;

    location / {
        try_files $uri $uri/ /index.php?$query_string;
    }

    location ~ \.php$ {
        fastcgi_pass unix:/tmp/php-cgi-83.sock;
        fastcgi_index index.php;
        fastcgi_param SCRIPT_FILENAME $realpath_root$fastcgi_script_name;
        include fastcgi_params;
    }

    location ~ /\.(?!well-known) {
        deny all;
    }

    # CORS for API
    location /api {
        add_header Access-Control-Allow-Origin * always;
        add_header Access-Control-Allow-Methods "GET, POST, PUT, PATCH, DELETE, OPTIONS" always;
        add_header Access-Control-Allow-Headers "Authorization, Content-Type, Accept" always;

        if ($request_method = OPTIONS) {
            return 204;
        }

        try_files $uri $uri/ /index.php?$query_string;
    }
}
```

### 6.2 Web Frontend (`pearlhub.lk`)

```nginx
server {
    listen 80;
    listen 443 ssl http2;
    server_name pearlhub.lk www.pearlhub.lk;

    ssl_certificate    /www/server/panel/vhost/cert/pearlhub.lk/fullchain.pem;
    ssl_certificate_key /www/server/panel/vhost/cert/pearlhub.lk/privkey.pem;

    # Security headers
    add_header X-Content-Type-Options nosniff always;
    add_header X-Frame-Options SAMEORIGIN always;
    add_header Referrer-Policy strict-origin-when-cross-origin always;
    add_header Strict-Transport-Security "max-age=31536000; includeSubDomains; preload" always;

    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }

    # Static assets
    location /_next/static {
        proxy_pass http://127.0.0.1:3000;
        expires 365d;
        add_header Cache-Control "public, immutable";
    }
}
```

---

## 7. SSL Certificates

### Via aaPanel (Recommended)

1. Go to **aaPanel → Website → Your Site → SSL**
2. Select **Let's Encrypt**
3. Enter domain: `pearlhub.lk`, `api.pearlhub.lk`
4. Click **Apply** — auto-renews every 90 days

### Via Certbot (Manual)

```bash
apt install certbot python3-certbot-nginx
certbot --nginx -d pearlhub.lk -d www.pearlhub.lk -d api.pearlhub.lk
```

---

## 8. Supabase PostgreSQL Connection

### Connection Details

From your Supabase project dashboard → **Settings → Database**:

```
Host:     db.YOUR_PROJECT_REF.supabase.co
Port:     5432
Database: postgres
User:     postgres
Password: (your project password)
```

### SSL Mode

Supabase requires SSL. Add to `backend/.env`:

```ini
DB_SSLMODE=require
```

And in `backend/config/database.php`, under the `pgsql` connection:

```php
'sslmode' => env('DB_SSLMODE', 'prefer'),
```

### Connection Pooling

For production with many concurrent users, use Supabase's connection pooler:

```
Host:     db.YOUR_PROJECT_REF.supabase.co
Port:     6543  (pooler port, not 5432)
```

---

## 9. Queue & Scheduler

### Laravel Queue Worker (Systemd)

Create `/etc/systemd/system/pearlhub-queue.service`:

```ini
[Unit]
Description=PearlHub Pro Queue Worker
After=network.target redis.service

[Service]
User=www
Group=www
Restart=always
RestartSec=5
WorkingDirectory=/www/wwwroot/pearlhub-pro/backend
ExecStart=/usr/bin/php artisan queue:work redis --sleep=3 --tries=3 --max-time=3600
StandardOutput=append:/var/log/pearlhub-queue.log
StandardError=append:/var/log/pearlhub-queue-error.log

[Install]
WantedBy=multi-user.target
```

```bash
systemctl daemon-reload
systemctl enable pearlhub-queue
systemctl start pearlhub-queue
```

### Laravel Scheduler (Cron)

```bash
crontab -e -u www
```

Add:

```
* * * * * cd /www/wwwroot/pearlhub-pro/backend && php artisan schedule:run >> /dev/null 2>&1
```

---

## 10. Firebase Push Notifications

### Setup

1. Create a Firebase project at [console.firebase.google.com](https://console.firebase.google.com)
2. Add Android & iOS apps
3. Download `google-services.json` → `mobile/android/app/`
4. Download `GoogleService-Info.plist` → `mobile/ios/Runner/`

### Backend Integration

Install the Firebase Admin SDK in Laravel:

```bash
composer require kreait/laravel-firebase
```

Add to `.env`:

```ini
FIREBASE_CREDENTIALS=/www/wwwroot/pearlhub-pro/backend/storage/firebase-service-account.json
```

Upload your Firebase service account JSON to that path.

### Mobile Configuration

The `firebase_messaging` package is already in `pubspec.yaml`. Ensure:

- Android: `google-services.json` is in `android/app/`
- iOS: `GoogleService-Info.plist` is added to the Xcode project

---

## 11. Backup Strategy

### Application Code

```bash
# aaPanel → Cron → Add Task
# Type: Shell Script
# Period: Daily at 3:00 AM

#!/bin/bash
BACKUP_DIR="/www/backup/pearlhub"
mkdir -p $BACKUP_DIR
DATE=$(date +%Y%m%d_%H%M%S)

# Backend files (excluding vendor & storage)
tar -czf $BACKUP_DIR/backend_$DATE.tar.gz \
  -C /www/wwwroot/pearlhub-pro \
  --exclude='backend/vendor' \
  --exclude='backend/storage/logs' \
  backend/

# Keep only last 7 days
find $BACKUP_DIR -name "backend_*" -mtime +7 -delete
```

### Database (Supabase)

Supabase handles automated daily backups on paid plans. For manual backups:

```bash
# Requires pg_dump installed locally
PGPASSWORD=YOUR_PASSWORD pg_dump \
  -h db.YOUR_PROJECT_REF.supabase.co \
  -p 5432 \
  -U postgres \
  -d postgres \
  -Fc \
  -f /www/backup/pearlhub/db_$(date +%Y%m%d).dump
```

### Uploads / Storage

```bash
# Backup Laravel storage uploads
tar -czf /www/backup/pearlhub/storage_$(date +%Y%m%d).tar.gz \
  /www/wwwroot/pearlhub-pro/backend/storage/app/public/
```

---

## 12. Monitoring & Maintenance

### Health Check Endpoint

The API serves `/api/v1/categories` as a lightweight health check (no auth required).

### PM2 Monitoring (Next.js)

```bash
pm2 monit              # Real-time dashboard
pm2 logs pearlhub-web  # View logs
pm2 restart pearlhub-web  # Restart
```

### Queue Worker Status

```bash
systemctl status pearlhub-queue
journalctl -u pearlhub-queue -f  # Follow logs
```

### Log Rotation

Add to `/etc/logrotate.d/pearlhub`:

```
/www/wwwroot/pearlhub-pro/backend/storage/logs/*.log {
    daily
    missingok
    rotate 14
    compress
    notifempty
}

/var/log/pearlhub-queue*.log {
    daily
    missingok
    rotate 14
    compress
    notifempty
}
```

### Deployment Updates

```bash
# Pull latest code
cd /www/wwwroot/pearlhub-pro

# Backend
cd backend
git pull origin main
composer install --no-dev --optimize-autoloader
php artisan migrate --force
php artisan config:cache
php artisan route:cache
php artisan view:cache
systemctl restart pearlhub-queue

# Web
cd ../web
git pull origin main
npm ci
npm run build
pm2 restart pearlhub-web
```

---

## 13. Production Checklist

### Before Launch

- [ ] `APP_DEBUG=false` in backend `.env`
- [ ] `APP_ENV=production`
- [ ] Strong `APP_KEY` generated
- [ ] Supabase DB password is strong and unique
- [ ] WebXPay sandbox mode OFF (`WEBXPAY_SANDBOX=false`)
- [ ] WebXPay live keys configured
- [ ] SSL certificates active for both domains
- [ ] CORS configured for production domain only
- [ ] Redis running for cache and queues
- [ ] Queue worker systemd service enabled
- [ ] Scheduler cron job active
- [ ] Firewall allows only 80, 443, and SSH
- [ ] aaPanel port (8888) restricted to your IP or disabled
- [ ] Firebase configured for push notifications
- [ ] Mail provider configured (not `log` driver)
- [ ] File upload size limit set in Nginx
- [ ] Storage symlink created (`php artisan storage:link`)
- [ ] All migrations run (`php artisan migrate --force`)

### DNS Records

| Type | Name | Value |
|------|------|-------|
| A | `pearlhub.lk` | YOUR_SERVER_IP |
| A | `www.pearlhub.lk` | YOUR_SERVER_IP |
| A | `api.pearlhub.lk` | YOUR_SERVER_IP |

### Post-Launch

- [ ] Test user registration flow end-to-end
- [ ] Test booking + payment flow
- [ ] Test admin login and dashboard
- [ ] Test mobile app with production API
- [ ] Verify email delivery
- [ ] Verify push notification delivery
- [ ] Set up uptime monitoring (UptimeRobot or similar)
- [ ] Schedule regular backup verification
