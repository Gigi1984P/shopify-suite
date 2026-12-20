# DEPLOY.md — Deployment Guide

## Voraussetzungen

- GitHub Account mit Push-Access
- Vercel Account (CLI oder Web)
- Shopify Partner Account
- PostgreSQL Datenbank

---

## 1. Lokale Entwicklung

```bash
# Clone
git clone https://github.com/Gigi1984P/shopify-suite.git
cd shopify-suite

# Env
npm install
cp .env.example .env
# .env ausfüllen (siehe ENV.md)

# DB
npx prisma db push

# Dev
npm run dev
```

---

## 2. Vercel Deployment

### Via CLI

```bash
# Login (einmalig)
npx vercel login

# Link Projekt (einmalig)
npx vercel

# Production Deploy
npx vercel --prod
```

### Via GitHub Integration

1. [vercel.com](https://vercel.com) → New Project
2. GitHub Repo importieren
3. Framework: Next.js
4. Env-Variablen eintragen
5. Deploy

---

## 3. Env-Variablen auf Vercel

```bash
# Via CLI
npx vercel env add DATABASE_URL production
npx vercel env add SHOPIFY_API_KEY production
npx vercel env add SHOPIFY_API_SECRET production
npx vercel env add SHOPIFY_APP_URL production
npx vercel env add NEXTAUTH_SECRET production
npx vercel env add NEXTAUTH_URL production
```

### Oder im Dashboard

Vercel Dashboard → Project → Settings → Environment Variables

---

## 4. Datenbank-Setup

### Option A: Vercel Postgres (empfohlen)

Vercel Dashboard → Storage → Create Database → Postgres

### Option B: Externer Provider

z.B. Hetzner, Neon, Railway

### DB Schema sync

```bash
# Lokal
npx prisma db push

# Oder: Migration erstellen (nur bei Vercel Postgres mit Shadow DB)
npx prisma migrate dev --name init
```

---

## 5. Shopify App-Setup

Siehe [SHOPIFY_OAUTH.md](SHOPIFY_OAUTH.md).

Kurz:
1. [partners.shopify.com](https://partners.shopify.com)
2. App erstellen
3. API Credentials kopieren → Vercel Env
4. Redirect URL eintragen

---

## 6. GitHub-Integration

### Push-Deploy

```bash
git add -A
git commit -m "feat: ..."
git push origin main
```

Vercel deployed automatisch bei jedem Push.

---

## 7. Rollback

### Via Vercel CLI

```bash
# Letzten Deploy ansehen
npx vercel ls

# Auf vorherigen Deploy umstellen
npx vercel --rollback
```

### Via Dashboard

Vercel Dashboard → Project → Deployments → ... → Promote to Production

---

## 8. Monitoring

### Logs

```bash
# Live-Logs
npx vercel logs shopify-suite --json

# Letzten Deploy
npx vercel inspect shopify-suite
```

### Status

- [status.vercel.com](https://status.vercel.com)
- Vercel Dashboard → Analytics

---

## 9. Troubleshooting

### Build-Fehler

```bash
# Lokal testen
npm run build

# Verbose deploy
npx vercel --prod --debug
```

### DB-Verbindungsfehler

- `DATABASE_URL` prüfen
- Firewall / IP Whitelist
- Connection Limit

### "Environment variable not found"

- Env-Variable auf Vercel prüfen
- Deployment neu triggern (leere Commit)

---

## URLs

| Umgebung | URL |
|----------|-----|
| Production | https://shopify-suite-kohl.vercel.app |
| Preview | https://shopify-suite-*.vercel.app |
| GitHub | https://github.com/Gigi1984P/shopify-suite |

---

## Checkliste

- [ ] `.env` Datei erstellt und ausgefüllt
- [ ] Datenbank erreichbar
- [ ] `npx prisma db push` erfolgreich
- [ ] Shopify App erstellt
- [ ] Shopify Redirect URL eingetragen
- [ ] Vercel Env-Variablen gesetzt
- [ ] Erster Deploy erfolgreich
- [ ] Registrierung/Login getestet
- [ ] Shopify OAuth getestet
