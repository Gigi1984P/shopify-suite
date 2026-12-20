# DATABASE.md — Datenbankschema

## Übersicht

PostgreSQL-Datenbank via Prisma ORM. Hosted auf n8sg.your-database.de (Hetzner).

---

## Verbindung

```bash
# lokal
psql -d auywfy_db3 -U auywfy_3 -h n8sg.your-database.de

# via Prisma
DATABASE_URL="postgresql://auywfy_3:PASS@n8sg.your-database.de/auywfy_db3"
```

---

## Schema

### User

Authentifizierte Benutzer.

| Feld | Typ | Beschreibung |
|------|-----|-------------|
| `id` | String (CUID) | PK |
| `email` | String | Unique, Index |
| `name` | String? | Optional |
| `password` | String? | bcrypt-Hash |
| `emailVerified` | DateTime? | Für spätere Verifizierung |
| `image` | String? | Avatar-URL |
| `createdAt` | DateTime | Auto |
| `updatedAt` | DateTime | Auto |

**Relations:**
- `shops` → Shop[] (1 User hat viele Shops)
- `accounts` → Account[] (für OAuth)
- `sessions` → Session[] (für OAuth)

### Shop

Verbundene Shopify-Shops.

| Feld | Typ | Beschreibung |
|------|-----|-------------|
| `id` | String (CUID) | PK |
| `shopifyId` | String | Shopify interne ID |
| `domain` | String | z.B. `example.myshopify.com` |
| `name` | String? | Shop-Name |
| `email` | String? | Shop-Owner Email |
| `plan` | String? | Shopify Plan |
| `currency` | String? | ISO-Code |
| `timezone` | String? | IANA Timezone |
| `accessToken` | String? | Shopify OAuth Token |
| `isActive` | Boolean | Default: true |
| `userId` | String? | FK → User |
| `createdAt` | DateTime | Auto |
| `updatedAt` | DateTime | Auto |

**Relations:**
- `user` → User? (optional)
- `products` → Product[]
- `orders` → Order[]
- `webhooks` → Webhook[]

### Product

Produkte aus verbundenen Shops.

| Feld | Typ | Beschreibung |
|------|-----|-------------|
| `id` | String (CUID) | PK |
| `shopId` | String | FK → Shop |
| `shopifyId` | String | Shopify Product ID |
| `title` | String | Produktname |
| `description` | String? | Beschreibung |
| `price` | Decimal | Aktueller Preis |
| `compareAt` | Decimal? | Vergleichspreis |
| `sku` | String? | SKU |
| `barcode` | String? | Barcode |
| `inventory` | Int | Bestand |
| `status` | String | `draft`, `active`, `archived` |
| `createdAt` | DateTime | Auto |
| `updatedAt` | DateTime | Auto |

### Order

Bestellungen aus verbundenen Shops.

| Feld | Typ | Beschreibung |
|------|-----|-------------|
| `id` | String (CUID) | PK |
| `shopId` | String | FK → Shop |
| `shopifyId` | String | Shopify Order ID |
| `orderNumber` | Int | Bestellnummer |
| `email` | String? | Kunden-Email |
| `totalPrice` | Decimal | Gesamtsumme |
| `currency` | String | Währung |
| `status` | String | `pending`, `paid`, `fulfilled` |
| `fulfillment` | String? | Fulfillment-Status |
| `createdAt` | DateTime | Auto |
| `updatedAt` | DateTime | Auto |

### Webhook

Shopify Webhooks (für Echtzeit-Updates).

| Feld | Typ | Beschreibung |
|------|-----|-------------|
| `id` | String (CUID) | PK |
| `shopId` | String | FK → Shop |
| `topic` | String | z.B. `orders/create` |
| `address` | String | Callback URL |
| `isActive` | Boolean | Default: true |
| `createdAt` | DateTime | Auto |

### Account / Session / VerificationToken

Auth.js-Standardmodelle (für zukünftige OAuth-Provider).

---

## Migrationen

### DB Push (Development)

```bash
npx prisma db push --accept-data-loss
```

⚠️ **Achtung:** `--accept-data-loss` nötig, da kein Shadow DB verfügbar (keine CREATE DB Permission auf Shared Hosting).

### Prisma Studio

```bash
npx prisma studio
```

Öffnet Browser-UI für DB-Inspektion.

---

## Prisma Client

### Singleton Pattern (`lib/prisma.ts`)

```typescript
import { PrismaClient } from "@prisma/client";

const globalForPrisma = global as unknown as { prisma: PrismaClient };
export const prisma = globalForPrisma.prisma || new PrismaClient();

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
```

**Warum Singleton?** Verhindert "too many connections" Fehler in Dev-HMR.

---

## Indizes

| Tabelle | Feld(e) | Typ |
|---------|---------|-----|
| User | email | Unique |
| Shop | domain | Unique |
| Shop | shopifyId | Unique |
| Product | shopifyId | Unique |
| Order | shopifyId | Unique |
| Account | provider + providerAccountId | Unique (composite) |
| Session | sessionToken | Unique |

---

## Performance

- **Connection Pool:** Prisma managed (default: 5-10 Connections)
- **Prepared Statements:** Ja (PostgreSQL)
- **Lazy Loading:** Relations via `include` oder separate Queries

---

## Backups

Datenbank liegt auf Hetzner Shared Hosting. Backup-Strategie:

1. **Vercel Postgres Backups** (falls verwendet)
2. **pg_dump** via Cron (TODO):

```bash
pg_dump -h n8sg.your-database.de -U auywfy_3 auywfy_db3 > backup.sql
```

---

## Troubleshooting

### "P3014: could not create shadow database"

**Ursache:** Keine CREATE DB Permission auf Shared Hosting.
**Lösung:** `npx prisma db push --accept-data-loss` statt `migrate dev`.

### "Too many connections"

**Ursache:** Prisma Client nicht als Singleton.
**Lösung:** `lib/prisma.ts` Singleton Pattern verwenden.

### "prisma/user doesn't exist"

**Ursache:** Schema nicht gepusht.
**Lösung:** `npx prisma db push` ausführen.
