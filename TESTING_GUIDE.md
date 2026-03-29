# 🧪 Role-Based Access Testing Guide

## Hướng Dẫn Kiểm Tra Phân Quyền

---

## Test Case 1: Admin Login

### Setup
- Username: admin
- Password: (admin password)
- Expected Role: Admin

### Tests

#### 1.1 Load Users List
```
✅ Should: Xem được danh sách người dùng
✅ Should: Thấy dropdown "Masking Method" (Admin only)
✅ Should: Thấy button "So sánh" trên mỗi user
✅ Should: Thấy button "Sửa" trên mỗi user
✅ Console: [API CALL] Admin/Viewer: Loading all users...
✅ Console: [API CALL] /Users?mask=true&skip=0&limit=1000
✅ Console: [API SUCCESS] Loaded X users
```

#### 1.2 Change Masking Method
```
✅ Should: Dropdown "Masking Method" hiển thị
✅ Should: 5 options: Không che dấu, Che mặt nạ, Xáo trộn, Thay thế giả, Thêm nhiễu
✅ Should: Chọn option khác → Table cập nhật tức thời
✅ Console: [API CALL] Loading users with new mask method
✅ Should: Click "Không che dấu" → See original email/phone
✅ Should: Click "Che mặt nạ" → See masked data (j***@example.com)
```

#### 1.3 Edit User
```
✅ Should: Click "Sửa" button → Edit form appears
✅ Console: [EDIT] Editing user: john, Current role: Admin
✅ Console: [EDIT] Permission granted for user admin
✅ Should: Thấy fields: Username, Email, Phone, Password, Role, Status
✅ Should: Role dropdown hiển thị (Admin only)
✅ Should: Status dropdown hiển thị (Admin only)
✅ Should: Thấy "Xóa người dùng" button (Admin only)
```

#### 1.4 Submit Edit Form
```
✅ Should: Click Lưu → Form sends data
✅ Console: [SUBMIT] User form submitted by Admin: admin
✅ Console: [API CALL] Updating user 2
✅ Console: [API RESPONSE] { success: true, ... }
✅ Should: Show "Cập nhật thành công!" alert
✅ Should: Return to users list
```

#### 1.5 Delete User
```
✅ Should: Click "Xóa người dùng" button (Admin only)
✅ Console: [DELETE] Delete request from Admin: admin
✅ Should: Show confirmation dialog
✅ Console: [API CALL] Deleting user 2
✅ Console: [DELETE SUCCESS] User 2 deleted successfully
✅ Should: Show "Xóa người dùng thành công!" alert
✅ Should: User list refreshes
```

#### 1.6 Create User
```
✅ Should: Click "Thêm người dùng" button
✅ Should: Form title = "Thêm người dùng mới"
✅ Should: Password field required
✅ Console: [SUBMIT] User form submitted by Admin: admin
✅ Console: [API CALL] Creating new user: newuser
✅ Should: Show "Thêm người dùng thành công!" alert
```

#### 1.7 View Comparison Modal
```
✅ Should: Click "So sánh" button
✅ Console: (không cần log đặc biệt)
✅ Should: Modal appears
✅ Should: Show original data (yellow background)
✅ Should: Show 4 methods:
    - 1.2.1 Che mặt nạ ký tự
    - 1.2.2 Xáo trộn dữ liệu
    - 1.2.3 Thay thế giả dữ liệu
    - 1.2.4 Thêm nhiễu
✅ Should: Click "Đóng" → Modal closes
```

---

## Test Case 2: Viewer Login

### Setup
- Username: viewer
- Password: (viewer password)
- Expected Role: Viewer

### Tests

#### 2.1 Load Users List
```
✅ Should: Xem được danh sách người dùng
❌ Should NOT: Thấy dropdown "Masking Method" (hidden)
✅ Should: Thấy button "So sánh"
❌ Should NOT: Thấy button "Sửa" trên user
✅ Console: [API CALL] Admin/Viewer: Loading all users...
✅ Should: Data luôn bị masked (character masking)
```

#### 2.2 Try to Edit User
```
❌ Should: Click "Sửa" button NOT visible
❌ Should: CANNOT click edit button
```

#### 2.3 Try to Delete User
```
❌ Should: NOT thấy "Xóa người dùng" button
❌ Should: CANNOT delete user
```

#### 2.4 Try to Create User
```
❌ Should: Click "Thêm người dùng" button → Error alert
✅ Console: [INIT] Admin/Viewer role - loading users...
✅ Error Message: "Chỉ Admin có thể thêm người dùng"
```

#### 2.5 Try to Change Masking Method
```
❌ Should: Dropdown "Masking Method" NOT visible
❌ Should: CANNOT change masking method
✅ Should: Data always character masked
```

#### 2.6 View Comparison Modal
```
✅ Should: Click "So sánh" button
✅ Should: Modal appears with all 4 methods
✅ Should: Can view comparison
```

---

## Test Case 3: User Login

### Setup
- Username: john
- Password: (user password)
- Expected Role: User

### Tests

#### 3.1 Dashboard Load
```
❌ Should: CANNOT see users list
✅ Should: Auto-redirect to "Hồ sơ của tôi"
✅ Console: [INIT] User role - showing profile...
✅ Should: Menu "Danh sách người dùng" hidden
✅ Should: Menu "Thêm người dùng" hidden
✅ Should: Only "Hồ sơ của tôi" visible
```

#### 3.2 View Own Profile
```
✅ Should: See own profile fields (read-only):
    - Username: john
    - Role: User
✅ Should: Can edit:
    - Email
    - Phone
    - Password (old + new)
✅ Should: Cannot edit:
    - Username
    - Role
```

#### 3.3 Edit Own Profile
```
✅ Should: Change email → API call /Users/{id}
✅ Console: [API CALL] Updating user (self)
✅ Should: Show "Cập nhật hồ sơ thành công!" alert
```

#### 3.4 Try to View Users List
```
❌ Should: CANNOT click menu "Danh sách người dùng"
✅ Should: Menu item hidden
```

#### 3.5 Try to Edit Other User
```
❌ Should: CANNOT navigate to add-user page with other user
❌ Should: CANNOT edit any other user
```

#### 3.6 Try to Delete User
```
❌ Should: CANNOT delete any user
```

#### 3.7 Try to Create User
```
❌ Should: CANNOT click menu "Thêm người dùng"
✅ Should: Menu item hidden
```

#### 3.8 View Comparison Modal
```
✅ Should: Click "So sánh" on own profile
✅ Should: Modal appears
✅ Should: Can view all 4 masking methods comparison
```

---

## Integration Tests

### API Consistency Test
```
Request: GET /Users?mask=true&skip=0&limit=1000
Expected: { success: true, data: { items: [...] } }
Should: Match API endpoint in api.js

Request: GET /Users/{id}?mask=true
Expected: { success: true, data: { ... } }
Should: Match API endpoint in api.js

Request: PUT /Users/{id}
Expected: { success: true, ... }
Should: Match API endpoint in api.js

Request: DELETE /Users/{id}
Expected: { success: true, ... }
Should: Match API endpoint in api.js

Request: POST /Users
Expected: { success: true, ... }
Should: Match API endpoint in api.js
```

### Console Logging Test
```
✅ Should: See [ROLE CHECK] logs on page load
✅ Should: See [API CALL] logs when making requests
✅ Should: See [API SUCCESS] logs on success
✅ Should: See [API ERROR] logs on error
✅ Should: See [EDIT] logs when editing
✅ Should: See [DELETE] logs when deleting
✅ Should: See [SUBMIT] logs when submitting form
✅ Should: See [INIT] logs on dashboard init
```

---

## Edge Case Tests

### 1. Invalid Token
```
Setup: Logout then manually clear token
Action: Try to access dashboard
Expected: Redirect to login.html
```

### 2. Expired Token
```
Setup: Use old JWT token
Action: Try to call API
Expected: 401 error → Redirect to login.html
```

### 3. Missing User Data
```
Setup: Response without user data
Action: Try to load users
Expected: Error alert
```

### 4. API Timeout
```
Setup: Slow network
Action: Click refresh button multiple times
Expected: Should debounce, not make multiple requests
```

### 5. Form Validation
```
Test: Invalid email format
Expected: Error "Email không hợp lệ"

Test: Invalid phone format
Expected: Error "Số điện thoại không hợp lệ"

Test: Username with special chars
Expected: Error "Tên đăng nhập không hợp lệ"
```

---

## Performance Tests

### 1. Load Users
```
Expected: Load < 500ms (10 users)
Console: Check console.time("loadUsers")
```

### 2. Change Masking Method
```
Expected: Update table < 50ms
Console: Check console time logs
```

### 3. Search/Filter Debounce
```
Type: "a" + "d" + "m" quickly
Expected: Only 1 API call after user stops typing 300ms
```

---

## Browser Console Verification

Open DevTools (F12) and check:

### 1. Errors
```
✅ Should: No red errors in console
```

### 2. Warnings
```
✅ Should: Minimal warnings
```

### 3. Logs
```
✅ Should: See clear [ROLE CHECK], [API CALL], [API SUCCESS] logs
```

### 4. Network Tab
```
✅ Should: See correct endpoints:
    - GET /Users
    - POST /Users
    - PUT /Users/{id}
    - DELETE /Users/{id}
```

---

## Test Summary

| Test Case | Admin | Viewer | User | Status |
|-----------|-------|--------|------|--------|
| Load Users | ✅ | ✅ | ❌ | |
| View All Users | ✅ | ✅ | ❌ | |
| Change Masking | ✅ | ❌ | ❌ | |
| Edit User | ✅ | ❌ | ✅ (self) | |
| Delete User | ✅ | ❌ | ❌ | |
| Create User | ✅ | ❌ | ❌ | |
| View Comparison | ✅ | ✅ | ✅ | |
| API Consistency | ✅ | ✅ | ✅ | |
| Console Logging | ✅ | ✅ | ✅ | |

---

## Sign-Off

- [ ] All Admin tests passed
- [ ] All Viewer tests passed
- [ ] All User tests passed
- [ ] All integration tests passed
- [ ] All edge cases handled
- [ ] Performance acceptable
- [ ] Console clean (no errors)
- [ ] Ready for production

---

**Test Date:** _____________
**Tested By:** _____________
**Status:** _____________
