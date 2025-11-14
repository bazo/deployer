# HMAC Signature Quick Reference

Quick reference for HMAC signature authentication between Go server and TypeScript/Node.js clients.

---

## Algorithm Overview

```
1. Generate timestamp (Unix seconds)
2. Generate nonce (16 bytes = 32 hex chars)
3. Hash request body (SHA256)
4. Build canonical string:
   METHOD\n
   PATH\n
   TIMESTAMP\n
   NONCE\n
   BODY_HASH
5. Sign canonical string (HMAC-SHA256 with secret)
6. Send request with headers:
   - Authorization: Bearer <key_id>
   - X-Signature: <signature>
   - X-Timestamp: <timestamp>
   - X-Nonce: <nonce>
```

---

## TypeScript/Node.js Implementation

### Using the DeployerClient (Recommended)

```typescript
import { DeployerClient } from './src/lib/deployer-client';

const client = new DeployerClient({
    apiKeyId: 'ak_1234567890abcdef1234567890abcdef',  // 35 chars: "ak_" + 32 hex
    apiSecret: '64_character_hex_secret...',           // 64 hex chars
    baseUrl: 'https://deployer.example.com'
});

// Make authenticated requests (signature handled automatically)
const apps = await client.getApps();
const deployment = await client.createDeployment({...});
```

### Manual Implementation (If Not Using Client)

```typescript
import { createHmac, createHash, randomBytes } from 'crypto';

// Generate timestamp and nonce
const timestamp = Math.floor(Date.now() / 1000);  // Unix seconds, not milliseconds!
const nonce = randomBytes(16).toString('hex');    // 32 hex chars

// Hash the body
const body = JSON.stringify({ app_id: 'test' });
const bodyHash = createHash('sha256').update(body).digest('hex');

// Build canonical string
const canonicalString = [
    'POST',              // Method (UPPERCASE)
    '/api/deployments',  // Path
    timestamp.toString(),
    nonce,
    bodyHash
].join('\n');  // Join with newline

// Generate signature
const signature = createHmac('sha256', apiSecret)
    .update(canonicalString)
    .digest('hex');

// Send request with headers
const headers = {
    'Authorization': `Bearer ${apiKeyId}`,
    'X-Signature': signature,
    'X-Timestamp': timestamp.toString(),
    'X-Nonce': nonce,
    'Content-Type': 'application/json'
};
```

---

## Go Implementation

### Server-Side Validation

The server automatically validates signatures in the `AuthMiddleware`:

```go
import "deployer/internal/auth"

// In your handler
func (s *Server) setupRoutes() {
    r := chi.NewRouter()

    // Protected routes use AuthMiddleware
    r.Group(func(r chi.Router) {
        r.Use(s.AuthMiddleware)  // Validates HMAC signature

        r.Post("/api/deployments", s.handleCreateDeployment)
        r.Get("/api/apps", s.handleGetApps)
    })
}
```

### Manual Signature Generation (For Testing)

```go
import (
    "deployer/internal/auth"
    "time"
)

// Generate signature for testing
method := "POST"
path := "/api/deployments"
body := []byte(`{"app_id":"test"}`)
timestamp := time.Now().Unix()
nonce, _ := auth.GenerateNonce()

signature := auth.GenerateSignature(
    secret,
    method,
    path,
    body,
    timestamp,
    nonce,
)

// Validate signature
isValid := auth.ValidateSignature(
    secret,
    signature,
    method,
    path,
    body,
    timestamp,
    nonce,
)
```

---

## Critical Details

### ⚠️ Common Mistakes

1. **Timestamp in milliseconds instead of seconds**
   ```typescript
   // ❌ WRONG
   const timestamp = Date.now();  // milliseconds!

   // ✅ CORRECT
   const timestamp = Math.floor(Date.now() / 1000);  // seconds
   ```

2. **Nonce too short**
   ```typescript
   // ❌ WRONG
   const nonce = randomBytes(8).toString('hex');  // Only 16 chars

   // ✅ CORRECT
   const nonce = randomBytes(16).toString('hex');  // 32 chars
   ```

3. **Body hash of object instead of string**
   ```typescript
   // ❌ WRONG
   const bodyHash = createHash('sha256').update(bodyObject).digest('hex');

   // ✅ CORRECT
   const bodyString = JSON.stringify(bodyObject);
   const bodyHash = createHash('sha256').update(bodyString).digest('hex');
   ```

4. **Method not uppercase**
   ```typescript
   // ❌ WRONG
   const canonicalString = ['post', path, ...].join('\n');

   // ✅ CORRECT
   const canonicalString = ['POST', path, ...].join('\n');
   ```

5. **Using different body for hash vs request**
   ```typescript
   // ❌ WRONG (body serialized twice, might differ)
   const bodyHash = hashBody(JSON.stringify(data));
   fetch(url, { body: JSON.stringify(data) });  // Might differ!

   // ✅ CORRECT (same serialized body)
   const bodyString = JSON.stringify(data);
   const bodyHash = hashBody(bodyString);
   fetch(url, { body: bodyString });
   ```

### ✅ Canonical String Format

Must be **EXACTLY** this format (newline-separated):

```
<METHOD>\n
<PATH>\n
<TIMESTAMP>\n
<NONCE>\n
<BODY_HASH>
```

Example with visible separators:
```
POST            ← Line 1: Method (uppercase)
/api/apps       ← Line 2: Path (as-is)
1731456789      ← Line 3: Unix timestamp (seconds)
a1b2c3...34ab   ← Line 4: Nonce (32 hex chars)
d90716...d3e11  ← Line 5: Body hash (64 hex chars)
```

### 🔢 Format Requirements

| Component | Format | Example |
|-----------|--------|---------|
| Method | UPPERCASE | `POST`, `GET`, `PUT`, `DELETE` |
| Path | Exact path | `/api/deployments` (no query params) |
| Timestamp | Unix seconds | `1731456789` (integer, not float) |
| Nonce | 32 hex chars | `a1b2c3d4e5f6789012345678901234ab` |
| Body Hash | 64 hex chars | `d90716f227cee6f6177744b9412afee51d790d257242b9f99ef8a5dc35fd3e11` |
| Secret | 64 hex chars | `0123456789abcdef...` (never transmitted) |

---

## Testing

### Test Files

**TypeScript**:
```bash
cd /Users/bazo/apps/presta-9
bun run test-hmac-signature.ts
```

**Go**:
```bash
cd /Users/bazo/apps/swarm-deployer
go test ./internal/auth -v -run TestHMACSignatureCompatibility
```

### Quick Verification

Generate a signature with known inputs and compare:

**Inputs**:
- Method: `POST`
- Path: `/api/deployments`
- Body: `{"app_id":"test-123","deployment":{"stack_name":"myapp"}}`
- Timestamp: `1731456789`
- Nonce: `a1b2c3d4e5f6789012345678901234ab`
- Secret: `0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef`

**Expected Signature**:
```
6c7f38fde635c2c78082eea46583ec03c77a150fc608ef56b02fce5b8310768f
```

If your implementation produces this signature, it's correct!

---

## Security Best Practices

### ✅ Do

- Generate fresh nonce for every request
- Use cryptographically secure random (crypto.randomBytes / crypto/rand)
- Validate timestamp is within 5-minute window (server-side)
- Check nonce hasn't been used before (server-side)
- Use HTTPS in production
- Store secrets securely (environment variables, secrets management)

### ❌ Don't

- Reuse nonces
- Use predictable nonces (sequential, timestamp-based)
- Accept expired timestamps (> 5 minutes old)
- Log or expose secrets
- Send secrets in requests (only key ID is transmitted)
- Use plain text authentication in production

---

## Debugging

### Check Canonical String

If signatures don't match, compare canonical strings:

**TypeScript**:
```typescript
console.log('Canonical String:');
console.log(JSON.stringify(canonicalString));  // See exact string with \n
```

**Go**:
```go
canonical := buildCanonicalString(method, path, body, timestamp, nonce)
fmt.Printf("Canonical String: %q\n", canonical)  // %q shows \n
```

### Verify Each Component

Print each component separately:

```typescript
console.log('Method:', method.toUpperCase());
console.log('Path:', path);
console.log('Timestamp:', timestamp.toString());
console.log('Nonce:', nonce);
console.log('Body Hash:', bodyHash);
console.log('Signature:', signature);
```

### Common Issues

1. **"Invalid signature"** → Canonical string mismatch
   - Check all components match exactly
   - Verify newline separators
   - Check method is uppercase

2. **"Timestamp out of range"** → Clock skew or stale timestamp
   - Verify timestamp is in seconds, not milliseconds
   - Check server and client clocks are synchronized

3. **"Nonce has already been used"** → Nonce reuse or replay attack
   - Generate fresh nonce for each request
   - Check nonce store is working correctly

4. **"Invalid nonce format"** → Nonce too short or not hex
   - Verify 16 bytes = 32 hex characters
   - Check using hex encoding, not base64

---

## API Key Management

### Generating Keys

**Go** (server-side):
```go
import "deployer/internal/auth"

keyID, secret, err := auth.GenerateAPIKeyPair()
// keyID:  "ak_1234567890abcdef1234567890abcdef" (35 chars)
// secret: "64_character_hex_secret..." (64 chars)
```

### Key Storage

**Server** (Go):
- Store `keyID` (plaintext)
- Store `HashSecret(secret)` (SHA256 hash of secret)
- Never store plaintext secret

**Client** (TypeScript):
- Store `keyID` and `secret` securely
- Use environment variables or secrets manager
- Never commit to version control

### Key Format

```
Key ID:  ak_<32_hex_chars>
         └─┬┘ └────┬─────┘
           │       └─ 16 bytes as hex
           └─ Prefix for identification

Secret:  <64_hex_chars>
         └────┬─────┘
              └─ 32 bytes as hex
```

---

## Migration from Plain Key Authentication

### Supporting Both (Transition Period)

The system supports both HMAC and plain key authentication:

**HMAC** (recommended):
```typescript
const client = new DeployerClient({
    apiKeyId: 'ak_...',
    apiSecret: '...',
    useLegacyAuth: false  // default
});
```

**Legacy Plain Key**:
```typescript
const client = new DeployerClient({
    apiKeyId: 'plain_key',
    apiSecret: '',  // not used
    useLegacyAuth: true
});
```

### Migration Steps

1. Generate new HMAC keys for all clients
2. Update clients to use HMAC authentication
3. Test thoroughly (use verification tests)
4. Deprecate plain key authentication
5. Remove plain key support after transition period

---

**Quick Reference Version**: 1.0
**Last Updated**: 2025-11-13
**Compatibility**: Go 1.21+, Node.js 18+, Bun 1.0+
