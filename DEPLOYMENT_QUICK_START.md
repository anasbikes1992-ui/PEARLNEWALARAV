# Deployment Guide - Quick Start

## 🎯 Overview

This guide will help you deploy PearlHub Pro to production in 3 steps:

1. **Get Supabase Password** (2 minutes)
2. **Push to GitHub** (5 minutes)
3. **Deploy to Vercel** (5 minutes)

**Total Time**: ~15 minutes

---

## Step 1: Get Supabase Database Password 🔑

Your Supabase project is already set up. You just need the database password.

### How to Find Your Password:

1. Go to: https://supabase.com/dashboard
2. Click on project **"pearlhublklarav"** (ID: `imjtsrvegidosavtxmtp`)
3. Click **"Project Settings"** (gear icon in sidebar)
4. Click **"Database"** in the left menu
5. Under **"Connection string"**, click **"URI"**
6. Copy the connection string (it will look like this):

```
postgresql://postgres:[YOUR-PASSWORD]@db.imjtsrvegidosavtxmtp.supabase.co:6543/postgres
```

7. The part after `postgres.` and before `@` is your password
8. **Save this password** - you'll need it in the next step

### Update Backend Environment:

Open `backend/.env` and replace this line:

```env
DB_PASSWORD=YOUR_SUPABASE_DB_PASSWORD
```

With your actual password:

```env
DB_PASSWORD=your_actual_password_here
```

**⚠️ Important**: After updating `.env`, DO NOT commit this file to git (it's already in `.gitignore`)

---

## Step 2: Push to GitHub 🚀

Your GitHub repository is ready: https://github.com/anasbikes1992-ui/PEARLNEWALARAV

### Execute These Commands:

```powershell
# Navigate to project directory
cd "d:\Peal New Larav"

# Configure git (if first time)
git config user.name "Your Name"
git config user.email "your.email@example.com"

# Add all files
git add .

# Create initial commit
git commit -m "feat: PearlHub Pro multi-service marketplace

Platform Features:
- Laravel 10 backend (25+ models, 33+ endpoints)
- Next.js 16 web app (35+ pages)
- Flutter 3.11.3 mobile app (15+ screens)
- PostgreSQL database (Supabase, 25+ tables)
- Comprehensive docs (7 files, 5,900+ lines)

Infrastructure:
- Coolify server (84.247.149.182)
- Supabase PostgreSQL (imjtsrvegidosavtxmtp)
- Vercel-ready web deployment
- Play Store ready mobile app

Documentation:
- Architecture, API reference, database schema
- Web app guide, mobile app guide
- Development guide, roadmap"

# Add GitHub remote
git remote add origin https://github.com/anasbikes1992-ui/PEARLNEWALARAV.git

# Push to GitHub
git branch -M main
git push -u origin main
```

**✅ Expected Output**: Your code will be pushed to GitHub successfully.

---

## Step 3: Deploy Web to Vercel 🌐

### Option A: Vercel Dashboard (Easiest)

1. Go to: https://vercel.com/new
2. Sign in with GitHub
3. Click **"Import Git Repository"**
4. Select **"anasbikes1992-ui/PEARLNEWALARAV"**
5. Configure:
   - **Framework Preset**: Next.js
   - **Root Directory**: `web`
   - **Build Command**: `npm run build`
   - **Output Directory**: `.next`
6. Add Environment Variables:
   ```
   NEXT_PUBLIC_API_BASE_URL=http://84.247.149.182:8000/api/v1
   NEXT_PUBLIC_SUPABASE_URL=https://imjtsrvegidosavtxmtp.supabase.co
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY=sb_publishable_rD3QmScswbH0R_xhoHIDJA_S7M4ckma
   ```
7. Click **"Deploy"**

**⏱️ Deployment Time**: 3-5 minutes

**✅ Result**: You'll get a URL like `https://pearlhub-pro.vercel.app`

### Option B: Vercel CLI (Advanced)

```powershell
# Install Vercel CLI globally
npm install -g vercel

# Navigate to web directory
cd "d:\Peal New Larav\web"

# Login to Vercel
vercel login

# Deploy to production
vercel --prod

# Follow prompts:
# Set up and deploy? Yes
# Which scope? [Select your account]
# Link to existing project? No
# Project name? pearlhub-pro
# In which directory? ./
# Override settings? No
```

**✅ Expected Output**: 
```
✅  Preview: https://pearlhub-pro-[hash].vercel.app
✅  Production: https://pearlhub-pro.vercel.app
```

---

## Step 4: Update Backend CORS Settings

After Vercel deployment, update your backend to allow requests from Vercel:

1. Open `backend/.env`
2. Update these lines with your Vercel URL:

```env
# Replace with your actual Vercel URL
FRONTEND_URL=https://pearlhub-pro.vercel.app
SANCTUM_STATEFUL_DOMAINS=pearlhub-pro.vercel.app,localhost:3000
SESSION_DOMAIN=.vercel.app
```

3. Restart your backend server on Coolify

---

## Step 5: Verify Deployment ✅

### Test Web App:

1. Open: `https://pearlhub-pro.vercel.app` (your Vercel URL)
2. Check homepage loads
3. Try browsing listings
4. Test user registration/login

### Test API Connection:

Open browser console and run:

```javascript
fetch('http://84.247.149.182:8000/api/v1/categories')
  .then(res => res.json())
  .then(data => console.log('Categories:', data))
```

**✅ Expected**: You should see categories data

### Common Issues:

**Issue**: "Failed to fetch" or CORS error

**Solution**: 
1. Check backend is running on Coolify (84.247.149.182:8000)
2. Verify `backend/.env` has correct `FRONTEND_URL` and `SANCTUM_STATEFUL_DOMAINS`
3. Clear browser cache and try again

**Issue**: Web app shows blank page

**Solution**:
1. Check Vercel deployment logs: https://vercel.com/dashboard
2. Verify environment variables are set correctly
3. Check browser console for errors

---

## 🎉 Success Checklist

After completing all steps:

- ✅ Supabase database password configured
- ✅ Code pushed to GitHub
- ✅ Web deployed to Vercel
- ✅ Backend CORS configured
- ✅ Homepage loads successfully
- ✅ API connection working

---

## Next Steps

### Backend Deployment (Coolify Server)

You already have the Coolify server (84.247.149.182). Next steps:

1. **SSH to Coolify Server**:
```bash
ssh root@84.247.149.182
```

2. **Clone Repository**:
```bash
cd /var/www
git clone https://github.com/anasbikes1992-ui/PEARLNEWALARAV.git pearlhub-pro
cd pearlhub-pro/backend
```

3. **Install Dependencies**:
```bash
composer install --no-dev --optimize-autoloader
```

4. **Setup Environment**:
```bash
cp .env.example .env
# Edit .env with your Supabase password
nano .env
# Update DB_PASSWORD with your actual Supabase password
```

5. **Generate App Key**:
```bash
php artisan key:generate
```

6. **Run Migrations**:
```bash
php artisan migrate --force
php artisan db:seed --force
```

7. **Set Permissions**:
```bash
chown -R www-data:www-data storage bootstrap/cache
chmod -R 775 storage bootstrap/cache
```

8. **Configure Web Server** (using Coolify or aaPanel):
   - Point domain to `/var/www/pearlhub-pro/backend/public`
   - Configure PHP 8.3
   - Enable SSL (Let's Encrypt)

### Mobile App Deployment

Once backend and web are tested:

1. Update mobile app with production API:
```dart
// lib/core/config/app_config.dart
static const String apiBaseUrl = 'http://84.247.149.182:8000/api/v1';
```

2. Build release APK:
```bash
cd mobile
flutter build apk --release
```

3. Test APK on real device

4. Submit to Play Store (see `docs/MOBILE_APP.md`)

---

## 📞 Support

**Issues?** Check:
- [DEVELOPMENT_GUIDE.md](DEVELOPMENT_GUIDE.md) - Troubleshooting section
- [API_REFERENCE.md](API_REFERENCE.md) - API documentation
- GitHub Issues: https://github.com/anasbikes1992-ui/PEARLNEWALARAV/issues

---

**Last Updated**: April 6, 2026

**Current Status**: ✅ Ready for deployment
