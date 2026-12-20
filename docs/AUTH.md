# AUTH.md — Authentifizierung

## Architektur

Eigenes JWT-System (keine externe Auth-Bibliothek wie NextAuth). Begründung:
- **Kontrolle:** Vollständige Kontrolle über Token-Lifecycle
- **Edge-Compatible:** Keine Abhängigkeiten von server-seitigen Sessions
- **Minimal:** Nur `jose` (JWT) + `bcryptjs` (Hashing)

---

## Token-Lifecycle

### 1. Registrierung

**Endpoint:** `POST /api/auth/register`

```bash
curl -X POST https://shopify-suite-kohl.vercel.app/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "securePassword123",
    "name": "Max Mustermann"
  }'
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

### 2. Login

**Endpoint:** `POST /api/auth/login`

```bash
curl -X POST https://shopify-suite-kohl.vercel.app/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "securePassword123"
  }'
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

**Cookie:**
- Name: `auth-token`
- HttpOnly: true
- Secure: true (production)
- SameSite: lax
- Max-Age: 604800s (7 Tage)
- Path: /

### 3. Session-Validierung

**Endpoint:** `GET /api/auth/me`

Liest `auth-token` Cookie, verifiziert JWT, gibt User zurück.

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

### 4. Logout

**Endpoint:** `DELETE /api/auth/me`

Löscht `auth-token` Cookie.

**Response (200):**
```json
{ "message": "Abgemeldet" }
```

---

## Implementierung

### `lib/auth.ts`

```typescript
import { SignJWT, jwtVerify } from "jose";
import bcrypt from "bcryptjs";

const SECRET = new TextEncoder().encode(
  process.env.NEXTAUTH_SECRET || "fallback"
);

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 12);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export async function createToken(payload: { userId: string; email: string }): Promise<string> {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(SECRET);
}

export async function verifyToken(token: string) {
  try {
    const { payload } = await jwtVerify(token, SECRET, {
      clockTolerance: 60,
    });
    return payload as { userId: string; email: string };
  } catch {
    return null;
  }
}

export async function getUserFromRequest(request: Request) {
  const cookieHeader = request.headers.get("cookie") || "";
  const tokenMatch = cookieHeader.match(/auth-token=([^;]+)/);
  if (!tokenMatch) return null;

  const payload = await verifyToken(decodeURIComponent(tokenMatch[1]));
  if (!payload) return null;

  const user = await prisma.user.findUnique({
    where: { id: payload.userId },
    select: { id: true, email: true, name: true },
  });

  return user;
}
```

---

## Dashboard-Guard

In `app/dashboard/layout.tsx`:

```typescript
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { verifyToken } from "@/lib/auth";

export default async function DashboardLayout({ children }) {
  const cookieStore = await cookies();
  const token = cookieStore.get("auth-token")?.value;
  
  if (!token) redirect("/login");
  
  const payload = await verifyToken(token);
  if (!payload) redirect("/login");

  return <div>{children}</div>;
}
```

**Wichtig:** `cookies()` in Next.js 15 ist asynchron (`await cookies()`).

---

## Sicherheit

| Maßnahme | Status |
|----------|--------|
| Password-Hashing (bcrypt, 12 Rounds) | ✅ |
| HTTP-only Cookie | ✅ |
| Secure Flag (Production) | ✅ |
| SameSite=lax | ✅ |
| Token-Expiration (7 Tage) | ✅ |
| Clock Tolerance (60s) | ✅ |
| Rate Limiting (TODO) | ⚠️ |
| CSRF Protection (TODO) | ⚠️ |

---

## Troubleshooting

### "Property 'get' does not exist on type 'Promise...'"

**Lösung:** `cookies()` in Next.js 15 ist asynchron.

```typescript
// ❌ Next.js 14
const cookieStore = cookies();

// ✅ Next.js 15
const cookieStore = await cookies();
```

### "Cannot find module '@/lib/auth'"

**Lösung:** `baseUrl` und `paths` in `tsconfig.json` prüfen:

```json
{
  "compilerOptions": {
    "baseUrl": ".",
    "paths": {
      "@/*": ["./*"]
    }
  }
}
```

---

## Weiterentwicklung

- [ ] Rate Limiting (z.B. Redis)
- [ ] CSRF Tokens
- [ ] Passwort-Reset via E-Mail
- [ ] OAuth-Provider (Google, GitHub)
- [ ] Multi-Factor Authentication (MFA)
