# 🔍 How to Check API Request/Response Error

## Step 1: Open DevTools

Nhấn **F12** để mở Developer Tools

---

## Step 2: Go to Console Tab

- Click "Console" tab
- Nếu có errors, chúng sẽ hiển thị ở đây

---

## Step 3: Trigger API Call

1. Mở Dashboard
2. Đi đến "Danh sách người dùng"
3. Chọn một masking method từ dropdown (nếu admin)
4. Hoặc click "So sánh" button

---

## Step 4: Check Console Output

Tìm logs có dạng:

```
📤 [MASK EMAIL] Sending data: {data: "john.doe@example.com"}
🔍 [API DEBUG] URL: http://localhost:5000/api/masking/method/masking/email
🔍 [API DEBUG] Method: POST
🔍 [API DEBUG] Headers: {Authorization: "Bearer ...", Content-Type: "application/json"}
🔍 [API DEBUG] Body: {"data":"john.doe@example.com"}
📊 [API DEBUG] Response Status: 200
📥 [MASK EMAIL] Response: {success: true, data: {...}}
```

---

## Step 5: If Error, Look For Red Messages

Có thể thấy:
```
[API ERROR] Mask email failed: {...}
```

Copy đoạn error message này.

---

## Step 6: Check Network Tab

1. Click "Network" tab
2. Reload page (Ctrl+R)
3. Trigger API call again
4. Tìm request `/masking/...`
5. Click vào request
6. Xem các tab:
   - **Headers** - Headers được gửi
   - **Payload** - Request body
   - **Response** - Response từ server
   - **Preview** - JSON formatted response

---

## Example: Check Response in Network Tab

### Headers Tab
```
POST /api/masking/method/masking/email HTTP/1.1
Host: localhost:5000
Authorization: Bearer eyJhbGciOiJIUzI1NiIs...
Content-Type: application/json
```

### Payload Tab
```json
{
  "data": "john.doe@example.com"
}
```

### Response Tab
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
  "message": "Che mặt nạ ký tự thành công"
}
```

---

## Common Error Scenarios

### Scenario 1: 404 Not Found
**Problem:** Endpoint path không đúng

**Check:**
- URL should be: `http://localhost:5000/api/masking/method/masking/email`
- Not: `http://localhost:5000/masking/method/masking/email`

**Solution:** Kiểm tra API_BASE_URL trong api.js

---

### Scenario 2: 401 Unauthorized
**Problem:** JWT token missing or invalid

**Check Network Response:**
```json
{
  "success": false,
  "message": "Unauthorized",
  "statusCode": 401
}
```

**Solution:**
- Đảm bảo đã login
- Token có thể hết hạn → login lại

---

### Scenario 3: 400 Bad Request
**Problem:** Request body không đúng

**Check Network Response:**
```json
{
  "success": false,
  "message": "Field 'data' is required",
  "statusCode": 400
}
```

**Solution:**
- Kiểm tra request body format
- Ensure field name is exactly `"data"`

---

### Scenario 4: 500 Internal Server Error
**Problem:** Backend error

**Check Network Response:**
```json
{
  "success": false,
  "message": "Invalid email format",
  "statusCode": 500
}
```

**Solution:**
- Kiểm tra backend logs
- Có thể backend không implement endpoint
- Hoặc backend có bug

---

## How to Copy & Share Error

### Copy from Console
1. Right-click trên error message
2. Click "Copy message"
3. Paste vào chat

### Copy from Network
1. Click vào request
2. Click "Response" tab
3. Ctrl+A để select all
4. Ctrl+C để copy
5. Paste vào chat

---

## Example: Share Error With Me

```
🔍 Frontend Debug:
URL: http://localhost:5000/api/masking/method/masking/email
Method: POST
Body: {"data":"john.doe@example.com"}
Status: 400

📨 Backend Response:
{
  "success": false,
  "message": "Field 'email' is required, not 'data'",
  "statusCode": 400
}
```

Từ đó tôi có thể:
1. Fix request body (change `data` to `email`)
2. Or guide backend developer to fix API

---

## Quick Summary

| Step | What to Check |
|------|---------------|
| 1 | Open DevTools (F12) → Console |
| 2 | Trigger API call (change masking method) |
| 3 | Look for `📤 [MASK EMAIL]` logs |
| 4 | Check for `[API ERROR]` red messages |
| 5 | Go to Network tab |
| 6 | Find request with `/masking/` |
| 7 | Check Headers, Payload, Response |
| 8 | Copy error message & share |

