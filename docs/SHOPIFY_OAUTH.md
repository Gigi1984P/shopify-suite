# SHOPIFY_OAUTH.md — Shopify OAuth Integration

## Übersicht

Die App nutzt Shopify OAuth 2.0, um sich mit Shopify-Shops zu verbinden und API-Zugriff zu erhalten.

---

## Voraussetzungen

1. [Shopify Partner Account](https://partners.shopify.com)
2. App im Partner Dashboard erstellt
3. API Key + API Secret verfügbar
4. Redirect URL in App-Einstellungen eingetragen

---

## OAuth-Flow

### Step 1: Install-Request

User gibt Shopify-Domain ein. Frontend schickt GET an `/api/shopify/install`.

```
GET /api/shopify/install?shop=example.myshopify.com
```

Backend generiert:
- `state` (UUID) → Cookie `shopify_oauth_state`
- Redirect URL zu Shopify:

```
https://example.myshopify.com/admin/oauth/authorize?
  client_id=SHOPIFY_API_KEY
  &scope=read_products,write_products,read_orders,read_customers,read_inventory
  &redirect_uri=https://shopify-suite-kohl.vercel.app/api/shopify/callback
  &state=RANDOM_UUID
```

### Step 2: Shopify Bestätigung

Shopify zeigt Berechtigungs-Dialog. User bestätigt.

### Step 3: Callback

Shopify redirectet zu:

```
GET /api/shopify/callback?code=AUTH_CODE&state=RANDOM_UUID&shop=example.myshopify.com
```

Backend:
1. Verifiziert `state` Cookie
2. Tauscht `code` gegen Access Token ein:

```bash
curl -X POST "https://example.myshopify.com/admin/oauth/access_token" \
  -H "Content-Type: application/json" \
  -d '{
    "client_id": "SHOPIFY_API_KEY",
    "client_secret": "SHOPIFY_API_SECRET",
    "code": "AUTH_CODE"
  }'
```

3. Lädt Shop-Info:

```bash
curl "https://example.myshopify.com/admin/api/2024-01/shop.json" \
  -H "X-Shopify-Access-Token: ACCESS_TOKEN"
```

4. Speichert in DB (`shops` Tabelle):
   - `domain`, `name`, `email`, `plan`, `currency`, `timezone`
   - `accessToken` (für spätere API-Calls)
   - `userId` (Link zum eingeloggten User)

---

## App-Konfiguration (Shopify Partner Dashboard)

### 1. App erstellen

1. [partners.shopify.com](https://partners.shopify.com) → Apps → App erstellen
2. Name: `Shopify Suite` (oder dein Name)

### 2. API Credentials

- **Client-ID** → `SHOPIFY_API_KEY` (in .env / Vercel)
- **Client-Secret** → `SHOPIFY_API_SECRET` (in .env / Vercel)

### 3. Allowed Redirect URL

In App-Einstellungen → URL-Einstellungen:

```
https://shopify-suite-kohl.vercel.app/api/shopify/callback
```

**WICHTIG:** Auch für Preview-Deployments:

```
https://shopify-suite-*.vercel.app/api/shopify/callback
```

### 4. Scopes festlegen

App-Einstellungen → Berechtigungen:

- Produkte: `read_products`, `write_products`
- Bestellungen: `read_orders`
- Kunden: `read_customers`
- Inventar: `read_inventory`

---

## API Endpunkte

### `GET /api/shopify/install`

Startet OAuth-Flow.

| Query Param | Typ | Beschreibung |
|-------------|-----|-------------|
| `shop` | string | Shopify-Domain (z.B. `example.myshopify.com`) |

**Response:** Redirect zu Shopify OAuth

### `GET /api/shopify/callback`

OAuth Callback. Verarbeitet Token.

| Query Param | Typ | Beschreibung |
|-------------|-----|-------------|
| `code` | string | Authorization Code |
| `state` | string | CSRF-State |
| `shop` | string | Shopify-Domain |

**Response:** Redirect zu `/dashboard`

---

## Datenbank-Schema

```prisma
model Shop {
  id          String   @id @default(cuid())
  shopifyId   String   @unique
  domain      String   @unique
  name        String?
  email       String?
  plan        String?
  currency    String?
  timezone    String?
  accessToken String?  // Shopify Access Token
  isActive    Boolean  @default(true)
  userId      String?  // Verknüpfung mit User
  user        User?    @relation(fields: [userId], references: [id])
  
  products    Product[]
  orders      Order[]
  webhooks    Webhook[]
}
```

---

## Fehlerbehebung

### "Invalid state"

- State-Cookie nicht gesetzt oder abgelaufen (10 Min TTL)
- Cookies blockiert?

### "Token exchange failed"

- Shopify API Secret falsch?
- App nicht korrekt konfiguriert?
- Redirect URL stimmt nicht?

### "Oauth error application_cannot_be_found"

- Shopify App wurde deinstalliert oder neu erstellt
- Client-ID hat sich geändert
- **Lösung:** API Credentials in 1Password aktualisieren

---

## Sicherheit

- State-Parameter verhindert CSRF
- Access Token nie im Frontend speichern
- HTTPS enforced (Vercel default)
- Cookies: httpOnly, secure, sameSite=lax

---

## Weiterentwicklung

- [ ] HMAC-Verifizierung bei Callback
- [ ] Webhook-Endpunkte für Echtzeit-Updates
- [ ] Automatische Token-Refresh (bei Ablauf)
- [ ] Shopify GraphQL API statt REST
