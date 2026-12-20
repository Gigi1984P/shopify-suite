# ENV.md — Umgebungsvariablen

## Übersicht

Alle für das Projekt benötigten Umgebungsvariablen.

---

## Pflichtvariablen

### DATABASE_URL

PostgreSQL Connection String.

```
postgresql://USER:PASSWORD@HOST:PORT/DATABASE
```

Beispiel:
```
postgresql://auywfy_3:o8.Lejt~;2ei@n8sg.your-database.de:5432/auywfy_db3
```

**Quelle:** PostgreSQL Provider (Hetzner, Vercel Postgres, Neon, etc.)

---

### SHOPIFY_API_KEY

Shopify App Client ID.

**Quelle:** Shopify Partner Dashboard → App → Einstellungen

---

### SHOPIFY_API_SECRET

Shopify App Client Secret.

**Quelle:** Shopify Partner Dashboard → App → Einstellungen

⚠️ **Niemals öffentlich teilen!**

---

### SHOPIFY_APP_URL

Production URL der App.

```
https://shopify-suite-kohl.vercel.app
```

**Quelle:** Vercel Production Deploy URL

---

### NEXTAUTH_SECRET

Geheimschlüssel für JWT-Signatur.

Generieren:
```bash
openssl rand -base64 32
```

Beispiel:
```
shopify-suite-secret-key-2026
```

**Wichtig:** Mindestens 32 Zeichen. Niemals öffentlich teilen.

---

### NEXTAUTH_URL

Production URL (gleich wie SHOPIFY_APP_URL).

```
https://shopify-suite-kohl.vercel.app
```

---

## Optionale Variablen

### PORT

Lokaler Dev-Server Port.

Default: `3000`

---

### NODE_ENV

Umgebungstyp.

Werte: `development`, `production`, `test`

---

## Vercel-spezifisch

Vercel setzt automatisch:

| Variable | Beschreibung |
|----------|-------------|
| `VERCEL_URL` | Preview URL |
| `VERCEL_ENV` | `production`, `preview`, `development` |
| `VERCEL_REGION` | Edge Region |

---

## 1Password Integration

Alle Secrets liegen in 1Password Vault `hermes_01`:

| Item | Feld | Env Var |
|------|------|---------|
| Shopify-Suite Postgres | DATABASE_URL | DATABASE_URL |
| shopify App Finanzdashboard | Client-ID | SHOPIFY_API_KEY |
| shopify App Finanzdashboard | Client-Schlüssel | SHOPIFY_API_SECRET |
| vercel apikey | Passwort | Vercel CLI Token |
| Finanzdashboard Github | Token | GitHub PAT |

---

## .env.example

```bash
# Database
DATABASE_URL="postgresql://USER:PASSWORD@HOST:PORT/DB"

# Shopify
SHOPIFY_API_KEY=""
SHOPIFY_API_SECRET=""
SHOPIFY_APP_URL="https://your-app.vercel.app"

# Auth
NEXTAUTH_SECRET=""
NEXTAUTH_URL="https://your-app.vercel.app"
```

---

## Sicherheit

- `.env` NIEMALS commiten (bereits in `.gitignore`)
- Secrets in 1Password speichern
- Bei Leak: Sofort rotieren!
- Keine Fallback-Werte in Code
