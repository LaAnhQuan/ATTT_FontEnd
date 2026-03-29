# 🔐 Role-Based Access Control System

## Overview
Hệ thống phân quyền dựa trên role (Admin, Viewer, User) với các permission rõ ràng cho mỗi hành động.

---

## Roles & Permissions

### 1. **ADMIN** 👨‍💼
```javascript
{
  canViewUsers: true,              // Xem danh sách người dùng
  canEditUsers: true,              // Sửa người dùng
  canDeleteUsers: true,            // Xóa người dùng
  canCreateUsers: true,            // Tạo người dùng mới
  canChangeMaskingMethod: true,    // Thay đổi phương pháp masking
  canViewAllData: true,            // Xem dữ liệu gốc (không masked)
  maskingDefault: "masking"        // Default masking method
}
```

**Quyền:**
- ✅ Xem danh sách tất cả người dùng
- ✅ Chỉnh sửa thông tin bất kỳ người dùng nào
- ✅ Xóa người dùng
- ✅ Tạo người dùng mới
- ✅ Chọn phương pháp masking (không che dấu, che mặt nạ, xáo trộn, thay thế giả, thêm nhiễu)
- ✅ Xem dữ liệu gốc (email, phone không bị che dấu)
- ✅ Sửa role và status của người dùng khác

---

### 2. **VIEWER** 👁️
```javascript
{
  canViewUsers: true,              // Xem danh sách người dùng
  canEditUsers: false,             // KHÔNG thể sửa
  canDeleteUsers: false,           // KHÔNG thể xóa
  canCreateUsers: false,           // KHÔNG thể tạo mới
  canChangeMaskingMethod: false,   // KHÔNG thể đổi masking method
  canViewAllData: false,           // KHÔNG thể xem dữ liệu gốc
  maskingDefault: "masking"        // Luôn dùng character masking
}
```

**Quyền:**
- ✅ Xem danh sách người dùng
- ✅ Xem thông tin người dùng (luôn masked)
- ✅ Xem comparison modal (so sánh 4 cách masking)
- ❌ Không thể sửa ai
- ❌ Không thể xóa ai
- ❌ Không thể tạo người dùng mới
- ❌ Không thể chọn masking method (luôn character masking)

---

### 3. **USER** 👤
```javascript
{
  canViewUsers: false,             // KHÔNG xem danh sách
  canEditUsers: false,             // KHÔNG thể sửa người khác
  canDeleteUsers: false,           // KHÔNG thể xóa
  canCreateUsers: false,           // KHÔNG thể tạo mới
  canChangeMaskingMethod: false,   // KHÔNG thể đổi masking method
  canViewAllData: false,           // KHÔNG thể xem dữ liệu gốc
  maskingDefault: "masking"        // Luôn dùng character masking
}
```

**Quyền:**
- ✅ Xem hồ sơ của chính mình
- ✅ Sửa email, phone của chính mình
- ✅ Đổi mật khẩu của chính mình
- ✅ Xem comparison modal
- ❌ Không xem danh sách người dùng
- ❌ Không sửa người dùng khác
- ❌ Không tạo người dùng mới
- ❌ Không xóa ai
- ❌ Không đổi masking method

---

## Code Implementation

### 1. Check Role Function
```javascript
function checkRoleAndSetPermissions() {
  const rolePermissions = {
    Admin: { ... },    // Full permissions
    Viewer: { ... },   // View only
    User: { ... }      // Own profile only
  };
  
  const permissions = rolePermissions[currentUser.role];
  
  return {
    role: currentUser.role,
    permissions: permissions,
    userId: currentUser.id,
    username: currentUser.username
  };
}
```

### 2. Load Data by Role
```javascript
async function loadDataByRole() {
  const roleData = checkRoleAndSetPermissions();
  
  if (roleData.permissions.canViewUsers) {
    // Admin/Viewer: Load all users
    await loadUsers();
  } else if (roleData.role === "User") {
    // User: Show profile page
    showMenu("profile");
  }
}
```

### 3. Permission Checks
```javascript
// Edit User
if (!roleData.permissions.canEditUsers) {
  UIHelper.showAlert("formAlertBox", "Bạn không có quyền sửa", "error");
  return;
}

// Delete User
if (!roleData.permissions.canDeleteUsers) {
  UIHelper.showAlert("formAlertBox", "Bạn không có quyền xóa", "error");
  return;
}

// Create User
if (!roleData.permissions.canCreateUsers) {
  UIHelper.showAlert("formAlertBox", "Bạn không có quyền tạo mới", "error");
  return;
}
```

---

## Flow Diagram

### Login & Load Dashboard
```
User Login
    ↓
Get Role from JWT Token
    ↓
checkRoleAndSetPermissions()
    ↓
┌─────────────────────────────────────────┐
│ Role?                                   │
├─────────────────────────────────────────┤
│ Admin/Viewer → loadDataByRole()          │
│               → Load all users           │
│               → Show users list          │
├─────────────────────────────────────────┤
│ User        → loadDataByRole()           │
│               → Show own profile         │
└─────────────────────────────────────────┘
```

### User Interaction
```
User clicks "Edit"
    ↓
editUser(userId)
    ↓
checkRoleAndSetPermissions()
    ↓
canEditUsers?
    ↓
Yes: Show edit form
No:  Show error alert
```

### API Call
```
User submits form
    ↓
handleUserFormSubmit()
    ↓
checkRoleAndSetPermissions()
    ↓
canEditUsers || canCreateUsers?
    ↓
Yes: Call API
No:  Show error alert
```

---

## API Endpoints Used

| Action | Admin | Viewer | User |
|--------|-------|--------|------|
| GET /Users | ✅ | ✅ | ❌ |
| POST /Users | ✅ | ❌ | ❌ |
| PUT /Users/{id} | ✅ | ❌ | ✅ (own) |
| DELETE /Users/{id} | ✅ | ❌ | ❌ |
| GET /Users/{id} | ✅ | ✅ | ✅ |

---

## Console Logging

Hệ thống ghi log chi tiết cho mỗi hành động:

```javascript
[ROLE CHECK] Current User: admin, Role: Admin
[ROLE CHECK] Permissions: { canViewUsers: true, ... }
[API CALL] Admin/Viewer: Loading all users...
[API CALL] /Users?mask=true&skip=0&limit=1000
[API RESPONSE] { success: true, data: { items: [...] } }
[API SUCCESS] Loaded 5 users

[EDIT] Editing user: john, Current role: Admin
[EDIT] Permission granted for user admin
[EDIT] Admin mode - showing role and status options

[SUBMIT] User form submitted by Admin: admin
[SUBMIT] Role Admin không có quyền thực hiện hành động này
[API CALL] Updating user 2
[API SUCCESS] User updated successfully

[DELETE] Delete request from Admin: admin
[DELETE] Delete cancelled
[DELETE ERROR] User not found
[DELETE SUCCESS] User 2 deleted successfully
```

---

## Error Messages

| Scenario | Message |
|----------|---------|
| User xem danh sách | "User không có quyền xem danh sách người dùng" |
| Viewer sửa user | "Viewer không có quyền sửa thông tin người dùng" |
| User sửa người khác | "Bạn chỉ có thể sửa thông tin của chính mình" |
| Non-Admin add user | "Chỉ Admin có thể thêm người dùng" |
| Viewer delete user | "Viewer không có quyền xóa người dùng" |

---

## Testing Checklist

### As Admin
- [ ] Xem được danh sách người dùng
- [ ] Thấy dropdown "Masking Method"
- [ ] Có thể sửa người dùng
- [ ] Có thể xóa người dùng
- [ ] Có thể tạo người dùng mới
- [ ] Có thể chọn xem dữ liệu gốc
- [ ] Có thể chọn role/status của người dùng khác

### As Viewer
- [ ] Xem được danh sách người dùng
- [ ] KHÔNG thấy dropdown "Masking Method"
- [ ] KHÔNG thể sửa người dùng (button bị disable)
- [ ] KHÔNG thể xóa người dùng
- [ ] KHÔNG thể tạo người dùng mới
- [ ] Data luôn bị masked

### As User
- [ ] KHÔNG xem được danh sách người dùng
- [ ] Tự động vào trang "Hồ sơ của tôi"
- [ ] Có thể sửa email/phone của mình
- [ ] Có thể đổi mật khẩu
- [ ] KHÔNG thể sửa role/status
- [ ] KHÔNG thấy nút sửa người dùng khác

---

## Summary

| Feature | Admin | Viewer | User |
|---------|-------|--------|------|
| View Users | ✅ | ✅ | ❌ |
| Edit Any User | ✅ | ❌ | ❌ |
| Edit Own User | ✅ | ❌ | ✅ |
| Delete User | ✅ | ❌ | ❌ |
| Create User | ✅ | ❌ | ❌ |
| View All Data | ✅ | ❌ | ❌ |
| Masking Control | ✅ | ❌ | ❌ |
| View Comparison | ✅ | ✅ | ✅ |

---

**Status: ✅ FULLY IMPLEMENTED**
