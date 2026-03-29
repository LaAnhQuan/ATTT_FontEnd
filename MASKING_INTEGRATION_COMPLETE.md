# ✅ Masking API Integration - Complete Implementation

## 🎯 Overview

Successfully integrated all 9 masking API endpoints into the frontend dashboard. The system now calls backend API endpoints for data masking instead of using local client-side masking.

---

## 📋 What Was Changed

### 1. **api.js** - Added 9 New API Methods

Added the following masking API endpoint wrappers to the `APIClient` class:

#### **1.2.1 Character Masking (2 methods)**
```javascript
static async maskEmail(email)      // POST /masking/method/masking/email
static async maskPhone(phone)      // POST /masking/method/masking/phone
```

#### **1.2.2 Data Shuffling (2 methods)**
```javascript
static async shuffleEmail(email)   // POST /masking/method/shuffling/email
static async shufflePhone(phone)   // POST /masking/method/shuffling/phone
```

#### **1.2.3 Data Substitution (2 methods)**
```javascript
static async substituteEmail(email)   // POST /masking/method/substitution/email
static async substitutePhone(phone)   // POST /masking/method/substitution/phone
```

#### **1.2.4 Noise Addition (2 methods)**
```javascript
static async addNoiseEmail(email, noiseLevel = 2)    // POST /masking/method/noise/email
static async addNoisePhone(phone, noiseLevel = 2)    // POST /masking/method/noise/phone
```

#### **Compare All Methods (1 method)**
```javascript
static async compareAllMethods(email, phone)         // POST /masking/compare-all
```

**Features of API Methods:**
- ✅ All methods use JWT authentication token
- ✅ All methods return `{ success: true, data: { masked: "..." } }`
- ✅ All methods have fallback handling (return original data on error)
- ✅ Comprehensive error logging with `[API ERROR]` prefix

---

### 2. **dashboard.js** - Updated Masking Functions

#### **applyDataMasking()** - Now Async (Using API)

```javascript
async function applyDataMasking(data, type)
```

**Key Changes:**
- ✅ Now async function (was synchronous)
- ✅ Calls API endpoints instead of `DataMaskingService`
- ✅ Different masking methods based on `currentMaskingMethod`:
  - **"none"**: Returns original data
  - **"masking"**: Calls `maskEmail()` or `maskPhone()`
  - **"shuffling"**: Calls `shuffleEmail()` or `shufflePhone()`
  - **"substitution"**: Calls `substituteEmail()` or `substitutePhone()`
  - **"noise"**: Calls `addNoiseEmail()` or `addNoisePhone()` with level 2
- ✅ Non-admin users always get character masking
- ✅ Includes detailed logging with `[MASKING]` prefix

#### **displayUsers()** - Now Async

```javascript
async function displayUsers(users = allUsers)
```

**Key Changes:**
- ✅ Now async function (to handle async masking)
- ✅ Uses `for...of` loop instead of `.map()` to properly await masking
- ✅ Each user row awaits email and phone masking results
- ✅ Maintains all role-based UI logic (Viewer/Admin/User permissions)

#### **showMaskingComparison()** - Now Uses API

```javascript
async function showMaskingComparison(userId)
```

**Key Changes:**
- ✅ Calls `APIClient.compareAllMethods()` to get all 4 methods at once
- ✅ Shows loading state ("Đang tải...") while fetching from API
- ✅ Displays comparison results from API for email and phone
- ✅ Uses local masking service for username (no API endpoint)
- ✅ Proper error handling with user-friendly messages
- ✅ Detailed logging with `[COMPARISON]` prefix

---

## 🔄 Data Flow

### Loading Users List

```
1. loadUsers() calls APIClient.getUsers()
2. displayUsers() is called with user data
3. For each user:
   a. await applyDataMasking(email, "email")
      → Calls appropriate API endpoint
      → Returns masked email from backend
   b. await applyDataMasking(phone, "phone")
      → Calls appropriate API endpoint
      → Returns masked phone from backend
4. Table renders with masked data
```

### Showing Comparison Modal

```
1. User clicks "So sánh" button
2. showMaskingComparison(userId) is called
3. Calls APIClient.compareAllMethods(email, phone)
   → Single API call gets all 4 methods
4. API returns:
   {
     methods: {
       masking: { email: "...", phone: "..." },
       shuffling: { email: "...", phone: "..." },
       substitution: { email: "...", phone: "..." },
       noise: { email: "...", phone: "..." }
     }
   }
5. Modal displays all 4 comparison results
```

---

## 🔐 Role-Based Behavior

| Role | Behavior | Masking |
|------|----------|---------|
| **Admin** | Can select masking method from dropdown | Uses selected method (none/masking/shuffling/substitution/noise) |
| **Viewer** | Cannot change masking method, read-only | Always gets character masking |
| **User** | Cannot access user list | Always gets character masking (if viewing profile) |

---

## 📊 API Endpoints Called

### When Loading User List
```
For each user:
  POST /api/masking/method/{method}/{type}
  
Examples:
  POST /api/masking/method/masking/email
  POST /api/masking/method/shuffling/phone
  POST /api/masking/method/substitution/email
  POST /api/masking/method/noise/phone
```

### When Showing Comparison
```
Single API call for all 4 methods:
  POST /api/masking/compare-all
  Body: { email: "...", phone: "..." }
```

---

## 🧪 Testing the Integration

### Test 1: Admin User - Load Users List
```
1. Login as Admin
2. Go to Dashboard → Danh sách người dùng
3. Click "Thay đổi phương pháp che dấu" dropdown
4. Select different methods: Không che dấu, Che mặt nạ, Xáo trộn, Thay thế, Thêm nhiễu
5. Observe table updates with different masked data from API
6. Check console for [MASKING] logs
```

Expected:
- ✅ Table updates with different masked values
- ✅ API calls visible in Network tab
- ✅ Console shows `[MASKING] Admin applying {method} to {type}`

### Test 2: Viewer User - Load Users List
```
1. Login as Viewer
2. Go to Dashboard → Danh sách người dùng
3. Observe masking method dropdown is hidden
4. Check that data is always character masked
5. Check console for [MASKING] logs
```

Expected:
- ✅ Dropdown hidden
- ✅ Data always shows character masking
- ✅ Console shows `[MASKING] Non-admin user, applying character masking`

### Test 3: View Comparison Modal
```
1. Login as any role
2. View user list
3. Click "So sánh" button on any user
4. Wait for loading ("Đang tải...")
5. View all 4 methods side by side
```

Expected:
- ✅ Loading state shown
- ✅ All 4 masking methods display in modal
- ✅ Data matches API response
- ✅ Console shows `[COMPARISON]` logs

### Test 4: Check API Error Handling
```
1. Simulate network error (turn off WiFi/backend)
2. Load users list
3. Observe fallback behavior
4. Check console for [API ERROR] logs
```

Expected:
- ✅ Original unmasked data displayed as fallback
- ✅ Console shows `[API ERROR] {method} network error`
- ✅ Application doesn't crash

---

## 🔧 Configuration

### API Base URL
```javascript
const API_BASE_URL = "http://localhost:5000/api";
```

All masking endpoints are called with this base URL:
- `http://localhost:5000/api/masking/method/masking/email`
- `http://localhost:5000/api/masking/method/shuffling/phone`
- etc.

### JWT Authentication
All API calls include JWT token in header:
```javascript
headers: {
  "Authorization": `Bearer ${token}`,
  "Content-Type": "application/json"
}
```

Token is obtained from:
```javascript
AuthStorage.getToken()  // Gets token from localStorage
```

---

## 📝 Console Logging

The integration includes detailed logging for debugging:

### Masking Logs
```
[MASKING] Non-admin user, applying character masking to email
[MASKING] Admin applying shuffling to phone
[MASKING ERROR] Failed to mask email: Network error
```

### Comparison Logs
```
[COMPARISON] Starting comparison for user admin
[COMPARISON] Received data for admin: { methods: {...} }
[COMPARISON] Using local masking for username
[COMPARISON] Displaying email results
[COMPARISON] Displaying phone results
[COMPARISON] ✅ Comparison completed for admin
[COMPARISON ERROR] Failed to load comparison data: TypeError
```

### API Logs
```
[API ERROR] Mask email failed: Invalid token
[API ERROR] Add noise to phone network error: Failed to fetch
[API ERROR] Compare all methods network error: Timeout
```

---

## 📈 Performance Notes

**Before Integration (Local Masking):**
- Masking happened synchronously
- No network latency
- Data immediately displayed

**After Integration (API Masking):**
- Each user's email/phone requires separate API call
- Network latency added (typically 50-200ms per call)
- Multiple users = multiple parallel API calls
- Recommendation: Consider batch endpoints for large user lists

**Optimization Suggestions:**
```javascript
// Current: N API calls for N users
for each user:
  await maskEmail(user.email)
  await maskPhone(user.phone)
// = 2N API calls

// Future: Batch API endpoint
await batchMask([
  { email: "...", phone: "..." },
  { email: "...", phone: "..." },
  ...
])
// = 1 API call
```

---

## ✅ Verification Checklist

- [x] All 9 API methods added to api.js
- [x] applyDataMasking() updated to use API
- [x] displayUsers() converted to async
- [x] showMaskingComparison() uses API
- [x] JWT authentication included
- [x] Error handling with fallbacks
- [x] Console logging added
- [x] Role-based behavior maintained
- [x] Admin can change masking method
- [x] Non-admin users always character masked
- [x] Viewer comparison modal works
- [x] Network error handling works

---

## 🚀 Deployment

1. **Backend Requirements:**
   - Ensure backend is running on `http://localhost:5000`
   - Ensure masking API endpoints are implemented
   - Ensure JWT authentication is active

2. **Frontend Deployment:**
   - Deploy updated api.js
   - Deploy updated dashboard.js
   - Keep masking.js for username masking in comparison

3. **Testing:**
   - Test with admin/viewer/user roles
   - Test masking methods dropdown
   - Test comparison modal
   - Test network error scenarios
   - Monitor Network tab in DevTools

---

## 📞 Support

### Common Issues

**Issue: "Network error" when loading users**
- Check backend is running on http://localhost:5000
- Check JWT token is valid in localStorage
- Check CORS is enabled on backend

**Issue: Masking returns original data**
- Check backend API endpoints are correct
- Check request body format matches API docs
- Check console logs for `[API ERROR]` messages

**Issue: Comparison modal stuck on "Đang tải..."**
- Check network tab for failed requests
- Check console for errors
- Verify backend `/masking/compare-all` endpoint exists

---

## 📚 Related Documents

- **MASKING_API_ENDPOINTS.md** - Full API endpoint documentation
- **TESTING_GUIDE.md** - Complete testing guide for all roles
- **ROLE_BASED_ACCESS_CONTROL.md** - Role permission details
