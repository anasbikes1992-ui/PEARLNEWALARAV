# aaPanel on Contabo: MySQL Fix and Deployment Setup

## Goal
Use aaPanel for one-click Nginx + PHP + MySQL and keep reliable backups for PearlHub Pro.

## 1. Install stack in aaPanel
1. Deploy a Contabo Ubuntu server (22.04 or 24.04 recommended).
2. Install aaPanel from the official installer.
3. In aaPanel App Store, install:
   - Nginx
   - PHP 8.3
   - MySQL 8.0 (or MariaDB 10.6+)
   - Redis
4. Ensure required PHP extensions are enabled:
   - pdo
   - pdo_mysql
   - mbstring
   - xml
   - curl
   - zip
   - bcmath
   - redis

## 2. Create database and user
In aaPanel Database:
1. Create database: `pearlhub_pro`
2. Create user: `pearlhub_user`
3. Assign a strong password
4. Grant full privileges only to this database

## 3. Apply environment profile
1. Copy `.env.aapanel.example` to `.env`
2. Update:
   - `APP_URL`
   - `DB_DATABASE`
   - `DB_USERNAME`
   - `DB_PASSWORD`
   - WebXPay keys and callback URLs
3. Run:

```bash
cd /www/wwwroot/your-project/backend
php artisan key:generate
php artisan config:clear
php artisan cache:clear
php artisan migrate --seed
```

## 4. Fix common MySQL local issues
If migrations fail locally, verify:
1. MySQL service is running
2. `DB_HOST`, `DB_PORT`, `DB_DATABASE`, `DB_USERNAME`, `DB_PASSWORD` in `.env` are correct
3. Database exists before migrate
4. App cache cleared:

```bash
php artisan config:clear
php artisan cache:clear
php artisan migrate:status
```

## 5. Backup strategy (easy and repeatable)
You can use either option below.

### Option A: aaPanel scheduled backup
1. In aaPanel Cron, create a database backup task for `pearlhub_pro`
2. Set retention (for example 7 or 14 copies)
3. Enable remote storage (optional) for off-server backups

### Option B: project script-based backup
Run:

```bash
chmod +x scripts/mysql_backup.sh scripts/mysql_restore.sh
DB_HOST=127.0.0.1 DB_PORT=3306 DB_DATABASE=pearlhub_pro DB_USERNAME=pearlhub_user DB_PASSWORD='your-password' ./scripts/mysql_backup.sh
```

Restore:

```bash
DB_HOST=127.0.0.1 DB_PORT=3306 DB_DATABASE=pearlhub_pro DB_USERNAME=pearlhub_user DB_PASSWORD='your-password' ./scripts/mysql_restore.sh /var/backups/pearlhub-mysql/pearlhub_pro_YYYYMMDD_HHMMSS.sql.gz
```

## 6. Production safety checks
1. `APP_DEBUG=false`
2. Queue worker running
3. Redis running
4. HTTPS enabled and valid certificate
5. WebXPay return and webhook URLs are reachable publicly
