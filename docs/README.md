# Shopify Suite

Dashboard & Management für Shopify-Shops — Multi-Tenant SaaS mit Next.js, Prisma, PostgreSQL und Vercel.

## 🚀 Schnellstart

```bash
# Clone
git clone https://github.com/Gigi1984P/shopify-suite.git
cd shopify-suite

# Dependencies
npm install

# Env (kopiere .env.example → .env und fülle aus)
cp .env.example .env

# DB Schema sync
npx prisma db push

# Dev-Server
npm run dev
```

**URL:** http://localhost:3000

---

## 📁 Projektstruktur

```
shopify-suite/
├── app/                    # Next.js App Router
│   ├── api/               # API Routes
│   │   ├── auth/          # Login/Register/Session
│   │   ├── shop/          # Shop CRUD
│   │   └── shopify/       # Shopify OAuth
│   ├── dashboard/         # Geschütztes Dashboard
│   ├── login/               # Login/Register UI
│   └── page.tsx             # Landing Page
├── lib/
│   ├── prisma.ts            # Prisma Client (Singleton)
│   └── auth.ts              # JWT-Auth (jose + bcryptjs)
├── prisma/
│   └── schema.prisma        # DB Schema
├── docs/                    # Dokumentation (dieser Ordner)
├── package.json
└── .env
```

---

## 🏗 Tech Stack

| Layer | Technologie |
|-------|-------------|
| Framework | Next.js 15 (App Router) |
| Language | TypeScript 5.7 |
| Styling | Tailwind CSS 3.4 |
| ORM | Prisma 6.19 |
| Database | PostgreSQL 14+ |
| Auth | Custom JWT (jose + bcryptjs) |
| Hosting | Vercel |

---

## 🔐 Authentifizierung

Eigenes JWT-System (kein NextAuth / Auth.js):

- **Password-Hash:** bcryptjs (12 Rounds)
- **Token:** HS256 JWT via `jose`, 7 Tage TTL
- **Storage:** HTTP-only Cookie `auth-token`
- **Session-Check:** Server-side via `cookies()` (Next.js 15)

### Flow

1. `POST /api/auth/register` → Account erstellen
2. `POST /api/auth/login` → JWT-Cookie setzen
3. `GET /api/auth/me` → Session validieren
4. `DELETE /api/auth/me` → Cookie löschen (Logout)

Siehe [AUTH.md](AUTH.md) für Details.

---

## 🔗 Shopify OAuth

### Flow

1. User gibt Shopify-Domain ein (`/api/shopify/install?shop=xxx.myshopify.com`)
2. Redirect zu Shopify → Berechtigungen bestätigen
3. Callback zu `/api/shopify/callback` → Access Token holen
4. Shop + Token in DB speichern, User zugeordnet

### Scopes

- `read_products`, `write_products`
- `read_orders`
- `read_customers`
- `read_inventory`

### Wichtig: Redirect URL

Im [Shopify Partner Dashboard](https://partners.shopify.com) → App → Einstellungen → **Allowed redirect URL**:

```
https://shopify-suite-kohl.vercel.app/api/shopify/callback
```

Siehe [SHOPIFY_OAUTH.md](SHOPIFY_OAUTH.md) für vollständiges Setup.

---

## 🛢 Datenbank

PostgreSQL via Prisma ORM.

### Models

- **User** — Accounts (Email, Passwort-Hash)
- **Shop** — Verbundene Shopify-Shops (Domain, Access Token, User-Link)
- **Product** — Produkte (Titel, Preis, Inventar, Status)
- **Order** — Bestellungen (Nummer, Total, Status)
- **Webhook** — Shopify Webhooks (Topic, Endpoint)

Siehe [DATABASE.md](DATABASE.md) für vollständiges Schema.

---

## 🌐 API Endpunkte

| Methode | Route | Beschreibung |
|---------|-------|-------------|
| POST | `/api/auth/register` | Account erstellen |
| POST | `/api/auth/login` | Login + JWT-Cookie |
| GET | `/api/auth/me` | Session checken |
| DELETE | `/api/auth/me` | Logout |
| GET | `/api/shopify/install?shop=...` | OAuth Start |
| GET | `/api/shopify/callback` | OAuth Callback |
| GET | `/api/shop` | Alle Shops des Users |

Siehe [API.md](API.md) für Request/Response Schemas.

---

## 🚀 Deployment

### Vercel (empfohlen)

```bash
# CLI (bereits konfiguriert)
npx vercel --prod
```

**Wichtige Env-Variablen auf Vercel:**

| Variable | Quelle |
|----------|--------|
| `DATABASE_URL` | PostgreSQL Connection String |
| `SHOPIFY_API_KEY` | Shopify Partner Dashboard |
| `SHOPIFY_API_SECRET` | Shopify Partner Dashboard |
| `SHOPIFY_APP_URL` | Vercel Production URL |
| `NEXTAUTH_SECRET` | Beliebiger String (min. 32 Zeichen) |
| `NEXTAUTH_URL` | Vercel Production URL |

Siehe [DEPLOY.md](DEPLOY.md) für Schritt-für-Schritt Anleitung.

---

## 📋 Env-Variablen

```bash
# Database
DATABASE_URL="postgresql://USER:PASS@HOST:PORT/DB"

# Shopify
SHOPIFY_API_KEY=""
SHOPIFY_API_SECRET=""
SHOPIFY_APP_URL="https://your-app.vercel.app"

# Auth
NEXTAUTH_SECRET="mindestens-32-zeichen"
NEXTAUTH_URL="https://your-app.vercel.app"
```

Siehe [ENV.md](ENV.md) für vollständige Liste.

---

## 📝 Changelog

| Version | Datum | Änderungen |
|---------|-------|-----------|
| 0.1.0 | 2026-12-20 | Initial: Next.js + Prisma + Tailwind + Shopify OAuth + JWT Auth |

---

## 🔗 Links

- **Production:** https://shopify-suite-kohl.vercel.app
- **GitHub:** https://github.com/Gigi1984P/shopify-suite
- **Shopify Partner:** https://partners.shopify.com

---

## 👤 Maintainer

- **Gianluigi Plantone** — gianluigi.plantone@googlemail.com
