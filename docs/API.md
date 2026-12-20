# API.md — API Dokumentation

## Basis-URL

| Umgebung | URL |
|----------|-----|
| Production | `https://shopify-suite-kohl.vercel.app` |
| Development | `http://localhost:3000` |

---

## Auth

Alle API-Calls können das `auth-token` Cookie enthalten (HTTP-only).

---

## Endpunkte

### POST `/api/auth/register`

Neuen Account erstellen.

**Request:**
```json
{
  "email": "user@example.com",
  "password": "securePassword123",
  "name": "Max Mustermann"
}
```

**Response (201):**
```json
{
  "user": {
    "id": "cmxwgub4p0000l707h7v6qxnf",
    "email": "user@example.com",
    "name": "Max Mustermann"
  }
}
```

**Response (409):**
```json
{ "error": "Email bereits registriert" }
```

---

### POST `/api/auth/login`

Einloggen und JWT-Cookie setzen.

**Request:**
```json
{
  "email": "user@example.com",
  "password": "securePassword123"
}
```

**Response (200):**
```json
{
  "user": {
    "id": "cmxwgub4p0000l707h7v6qxnf",
    "email": "user@example.com",
    "name": "Max Mustermann"
  }
}
```

**Cookie:** `auth-token` (JWT, HTTP-only, 7 Tage)

**Response (401):**
```json
{ "error": "Ungültige Anmeldedaten" }
```

---

### GET `/api/auth/me`

Aktuelle Session prüfen.

**Request:** Cookie `auth-token`

**Response (200):**
```json
{
  "user": {
    "id": "cmxwgub4p0000l707h7v6qxnf",
    "email": "user@example.com",
    "name": "Max Mustermann"
  }
}
```

**Response (401):**
```json
{ "error": "Nicht authentifiziert" }
```

---

### DELETE `/api/auth/me`

Logout. Löscht `auth-token` Cookie.

**Response (200):**
```json
{ "message": "Abgemeldet" }
```

---

### GET `/api/shopify/install`

Shopify OAuth-Flow starten.

**Query:**
- `shop` (required): Shopify-Domain, z.B. `example.myshopify.com`

**Response:** Redirect zu Shopify OAuth

**Beispiel:**
```bash
curl "https://shopify-suite-kohl.vercel.app/api/shopify/install?shop=example.myshopify.com"
```

---

### GET `/api/shopify/callback`

Shopify OAuth Callback.

**Query:**
- `code` (required): Authorization Code
- `state` (required): CSRF-State
- `shop` (required): Shopify-Domain

**Response:** Redirect zu `/dashboard`

---

### GET `/api/shop`

Alle Shops des eingeloggten Users.

**Auth:** Cookie `auth-token`

**Response (200):**
```json
{
  "shops": [
    {
      "id": "cmxw...",
      "domain": "example.myshopify.com",
      "name": "Example Store",
      "plan": "basic",
      "currency": "EUR",
      "isActive": true,
      "createdAt": "2026-12-20T20:00:00Z"
    }
  ]
}
```

**Response (401):**
```json
{ "error": "Nicht authentifiziert" }
```

---

## HTTP Status Codes

| Code | Bedeutung |
|------|-----------|
| 200 | OK |
| 201 | Created |
| 400 | Bad Request |
| 401 | Unauthorized |
| 403 | Forbidden |
| 404 | Not Found |
| 409 | Conflict |
| 500 | Internal Server Error |

---

## Fehlerformat

```json
{
  "error": "Beschreibender Fehlertext"
}
```

---

## Rate Limits (geplant)

| Endpunkt | Limit |
|----------|-------|
| `/api/auth/*` | 10 Requests / Minute |
| `/api/shopify/*` | 60 Requests / Minute |
| `/api/shop` | 100 Requests / Minute |
