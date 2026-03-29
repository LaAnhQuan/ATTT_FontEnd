# 🧪 API Request Body Debugging

## Kiểm tra Request Body Được Gửi

Hãy thêm logging vào api.js để xem exact request body:

```javascript
// Thêm vào trong request() method sau khi tạo config
console.log('🔍 [API DEBUG] URL:', url);
console.log('🔍 [API DEBUG] Config:', config);
console.log('🔍 [API DEBUG] Body:', config.body);
```

Hoặc kiểm tra Network tab trong DevTools:
1. Mở DevTools (F12)
2. Chọn tab "Network"
3. Reload trang
4. Scroll qua masking method dropdown (trigger API call)
5. Tìm request `/masking/method/masking/email`
6. Click vào request
7. Xem "Request" tab → "Payload" section

---

## Backend Expected Format

Theo documentation, backend mong đợi:

**Endpoint:** `POST /api/masking/method/masking/email`

**Request Body:**
```json
{
  "data": "john.doe@example.com"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "original": "john.doe@example.com",
    "masked": "j*******@example.com",
    "method": "Character Masking (1.2.1)",
    "description": "...",
    "noiseLevel": null
  },
  "message": "..."
}
```

---

## Possible Issues

### 1. Endpoint Path Mismatch
**Frontend:** `/api/masking/method/masking/email`
**Backend:** Expecting `/masking/method/masking/email` (without `/api`)?

**Check:**
- Frontend code uses: `${API_BASE_URL}/masking/method/masking/email`
- API_BASE_URL = `http://localhost:5000/api`
- Full URL = `http://localhost:5000/api/masking/method/masking/email` ✅

---

### 2. Request Body Field Name
**Frontend sends:** `{ "data": "..." }`
**Backend expects:** `{ "email": "..." }` or `{ "value": "..." }`?

**To fix:**
Check backend error message - it should tell what field is missing

---

### 3. Missing Headers
**Check in Network tab:**
- `Authorization: Bearer {token}`? ✅
- `Content-Type: application/json`? ✅

---

### 4. POST vs GET
All masking endpoints should be **POST**, not GET

---

## How to Debug

### Option 1: Check Browser Console
```javascript
// Open DevTools → Console
// When error occurs, look for:
[API ERROR] Mask email failed: {...}

// Copy the full error message
```

### Option 2: Check Network Tab
```
1. DevTools → Network
2. Filter by "masking"
3. Click on request
4. Look at:
   - Request Headers
   - Request Payload
   - Response (check error message)
```

### Option 3: Add Debugging to api.js
```javascript
static async maskEmail(email) {
  try {
    console.log('📤 [MASK EMAIL] Sending:', { data: email });
    const result = await this.request(`/masking/method/masking/email`, {
      method: "POST",
      body: JSON.stringify({ data: email }),
    });
    console.log('📥 [MASK EMAIL] Response:', result);
    return result;
  } catch (error) {
    console.error("[API ERROR] Mask email failed:", error);
    return { success: false, data: { masked: email } };
  }
}
```

---

## Common Backend Error Messages

### "Field 'data' is required"
- Backend expects `data` field ✓ (already correct)

### "Invalid email format"
- Your test email might be invalid
- Use: `test@example.com`

### "Unauthorized"
- JWT token missing or expired
- Check `Authorization` header has valid token

### "Not Found (404)"
- Endpoint path is wrong
- Check exact URL path

### "Method not allowed (405)"
- Using GET instead of POST
- Or endpoint doesn't exist

---

## Request Body Examples (From Frontend Code)

```javascript
// maskEmail sends:
{ "data": "john.doe@example.com" }

// maskPhone sends:
{ "data": "0912345678" }

// shuffleEmail sends:
{ "data": "john.doe@example.com" }

// addNoiseEmail sends:
{ "data": "john.doe@example.com", "noiseLevel": 2 }

// compareAllMethods sends:
{ "email": "john.doe@example.com", "phone": "0912345678" }
```

**This all looks correct!**

---

## Next Step

Share the exact error message from:
1. Browser console (DevTools F12)
2. Network tab response
3. Backend server logs

Then I can identify the exact issue.

