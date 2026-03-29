/**
 * Dashboard - Quản lý người dùng
 */

let currentPage = 0;
const pageSize = 10;
let allUsers = [];
let isAdmin = false;
let currentUser = null;
let searchTimeout = null; // Debounce search
let maskData = true; // Default to masked data
let currentMaskingMethod = "masking"; // Current masking method (none, masking, shuffling, substitution, noise)

document.addEventListener("DOMContentLoaded", async () => {
  // Check authentication
  if (!AuthStorage.hasToken()) {
    window.location.href = "login.html";
    return;
  }

  // Load current user
  currentUser = AuthStorage.getUser();
  isAdmin = currentUser.role === "Admin";

  console.log("Current User:", currentUser); // Debug: kiểm tra currentUser

  // Update UI
  updateUserInfo();
  setupMenuItems();
  setupProfileMenu();
  setupEventListeners();

  // Show/hide mask selector (only for Admin)
  const maskingMethod = document.getElementById("maskingMethod");
  if (maskingMethod) {
    maskingMethod.style.display = isAdmin ? "block" : "none";
    maskingMethod.addEventListener("change", (e) => {
      currentMaskingMethod = e.target.value;
      displayUsers();
    });
  }

  // Show/hide menu items based on role
  // User: chỉ xem hồ sơ của tôi, không xem danh sách
  const userMenuItems = document.querySelectorAll(".menuItem");
  userMenuItems.forEach((item) => {
    const menu = item.getAttribute("data-menu");
    if (currentUser.role === "User") {
      // User chỉ thấy "Hồ sơ của tôi"
      if (menu === "users" || menu === "add-user") {
        item.classList.add("hidden");
      }
    }
  });

  // Load default view
  if (currentUser.role === "User") {
    // User tự động vào hồ sơ
    console.log("[INIT] User role - showing profile...");
    showMenu("profile");
  } else {
    // Admin & Viewer vào danh sách users
    console.log("[INIT] Admin/Viewer role - loading users...");
    showMenu("users");
    await loadDataByRole();
  }
});

function updateUserInfo() {
  document.getElementById("username").textContent = currentUser.username;
  document.getElementById("userInitial").textContent = UIHelper.getInitials(
    currentUser.username,
  );

  // Show/hide admin features
  if (!isAdmin) {
    document.getElementById("roleDiv").classList.add("hidden");
    document.getElementById("statusDiv").classList.add("hidden");
  }
}

function setupMenuItems() {
  document.querySelectorAll(".menuItem").forEach((item) => {
    item.addEventListener("click", () => {
      const menu = item.getAttribute("data-menu");
      showMenu(menu);
    });
  });
}

function setupProfileMenu() {
  const profileBtn = document.getElementById("profileBtn");
  const profileMenu = document.getElementById("profileMenu");
  const logoutBtn = document.getElementById("logoutBtn");

  profileBtn.addEventListener("click", () => {
    profileMenu.classList.toggle("hidden");
  });

  logoutBtn.addEventListener("click", () => {
    AuthStorage.logout();
  });

  // Close menu when clicking outside
  document.addEventListener("click", (e) => {
    if (!profileBtn.contains(e.target) && !profileMenu.contains(e.target)) {
      profileMenu.classList.add("hidden");
    }
  });
}

function setupEventListeners() {
  // Users section
  document.getElementById("searchInput").addEventListener("input", () => {
    clearTimeout(searchTimeout);
    searchTimeout = setTimeout(() => filterUsers(), 300); // Debounce 300ms
  });

  document.getElementById("filterRole").addEventListener("change", filterUsers);

  // Refresh button - reload users with role check
  const refreshBtn = document.getElementById("refreshBtn");
  if (refreshBtn) {
    refreshBtn.addEventListener("click", async () => {
      console.log("[EVENT] Refresh button clicked");
      const roleData = checkRoleAndSetPermissions();
      if (roleData.permissions.canViewUsers) {
        await loadUsers();
      }
    });
  }

  document.getElementById("prevBtn").addEventListener("click", previousPage);
  document.getElementById("nextBtn").addEventListener("click", nextPage);

  // User form
  document
    .getElementById("userForm")
    .addEventListener("submit", handleUserFormSubmit);
  document
    .getElementById("deleteBtn")
    .addEventListener("click", handleDeleteUser);

  // Profile form
  document
    .getElementById("profileForm")
    .addEventListener("submit", handleProfileSubmit);
}

function showMenu(menuName) {
  // Hide all sections
  document.getElementById("usersSection").classList.add("hidden");
  document.getElementById("addUserSection").classList.add("hidden");
  document.getElementById("profileSection").classList.add("hidden");

  // Update menu items
  document.querySelectorAll(".menuItem").forEach((item) => {
    item.classList.remove("sidebar-active");
  });

  // Show selected section and highlight menu
  if (menuName === "users") {
    document.getElementById("usersSection").classList.remove("hidden");
    document
      .querySelector('[data-menu="users"]')
      .classList.add("sidebar-active");
  } else if (menuName === "add-user") {
    // Only Admin can add users
    if (!isAdmin) {
      UIHelper.showAlert(
        "alertBox",
        "Chỉ Admin có thể thêm người dùng",
        "error",
      );
      return;
    }

    document.getElementById("addUserSection").classList.remove("hidden");
    document
      .querySelector('[data-menu="add-user"]')
      .classList.add("sidebar-active");
    resetUserForm();
  } else if (menuName === "profile") {
    document.getElementById("profileSection").classList.remove("hidden");
    document
      .querySelector('[data-menu="profile"]')
      .classList.add("sidebar-active");
    loadProfile();
  }
}

/**
 * Kiểm tra role và phân quyền
 * Role: Admin (quản lý tất cả), Viewer (chỉ xem), User (chỉ xem hồ sơ)
 */
function checkRoleAndSetPermissions() {
  console.log(`[ROLE CHECK] Current User: ${currentUser.username}, Role: ${currentUser.role}`);

  // Xác định quyền dựa vào role
  const rolePermissions = {
    Admin: {
      canViewUsers: true,      // Xem danh sách người dùng
      canEditUsers: true,      // Sửa người dùng
      canDeleteUsers: true,    // Xóa người dùng
      canCreateUsers: true,    // Tạo người dùng
      canChangeMaskingMethod: true,  // Thay đổi phương pháp masking
      canViewAllData: true,    // Xem dữ liệu gốc
      maskingDefault: "masking", // Phương pháp masking mặc định
    },
    Viewer: {
      canViewUsers: true,
      canEditUsers: false,
      canDeleteUsers: false,
      canCreateUsers: false,
      canChangeMaskingMethod: false,
      canViewAllData: false,
      maskingDefault: "masking",
    },
    User: {
      canViewUsers: false,     // Người dùng không xem danh sách
      canEditUsers: false,
      canDeleteUsers: false,
      canCreateUsers: false,
      canChangeMaskingMethod: false,
      canViewAllData: false,
      maskingDefault: "masking",
    },
  };

  const permissions = rolePermissions[currentUser.role] || rolePermissions.User;
  
  console.log(`[ROLE CHECK] Permissions:`, permissions);
  
  return {
    role: currentUser.role,
    permissions: permissions,
    userId: currentUser.id,
    username: currentUser.username,
  };
}

/**
 * Load dữ liệu dựa vào role
 */
async function loadDataByRole() {
  const roleData = checkRoleAndSetPermissions();
  console.log(`[API CALL] Loading data for role: ${roleData.role}`);

  // Admin: Load tất cả người dùng (có thể xem dữ liệu gốc hoặc masked)
  if (roleData.permissions.canViewUsers) {
    console.log("[API CALL] Admin/Viewer: Loading all users...");
    await loadUsers();
    return;
  }

  // User: Chỉ load hồ sơ của chính mình
  if (roleData.role === "User") {
    console.log("[API CALL] User: Loading own profile...");
    // Không load danh sách người dùng, chỉ load hồ sơ
    showMenu("profile");
    return;
  }
}

async function loadUsers() {
  const roleData = checkRoleAndSetPermissions();

  // Kiểm tra quyền
  if (!roleData.permissions.canViewUsers) {
    console.warn(`[API CALL] Role ${roleData.role} không có quyền xem danh sách người dùng`);
    UIHelper.showAlert(
      "alertBox",
      `${roleData.role} không có quyền xem danh sách người dùng`,
      "error",
    );
    return;
  }

  console.time("loadUsers");
  console.log(`[API CALL] Calling getUsers API with mask=${currentMaskingMethod}`);

  // Xác định mask value dựa vào role
  const maskValue = roleData.permissions.canViewAllData
    ? currentMaskingMethod === "none"
      ? false
      : true
    : true; // Non-Admin luôn mask

  // Gọi API để lấy danh sách người dùng
  console.log(`[API CALL] /Users?mask=${maskValue}&skip=0&limit=1000`);
  const response = await APIClient.getUsers(maskValue, 0, 1000);
  console.log("[API RESPONSE]:", response);

  if (response.success) {
    console.time("parseData");
    allUsers = response.data.items || response.data.users || [];
    console.log(`[API SUCCESS] Loaded ${allUsers.length} users`);
    console.timeEnd("parseData");

    currentPage = 0;

    // Reset filter/search
    document.getElementById("searchInput").value = "";
    document.getElementById("filterRole").value = "";

    console.time("displayUsers");
    displayUsers(allUsers);
    console.timeEnd("displayUsers");
    console.timeEnd("loadUsers");
  } else {
    console.timeEnd("loadUsers");
    console.error("[API ERROR]:", response.message);
    UIHelper.showAlert(
      "alertBox",
      response.message || "Không thể tải danh sách người dùng",
      "error",
    );
  }
}

function filterUsers() {
  console.time("filterUsers");

  const searchTerm = document.getElementById("searchInput").value.toLowerCase();
  const roleFilter = document.getElementById("filterRole").value;

  const filtered = allUsers.filter((user) => {
    const matchSearch =
      !searchTerm || user.username.toLowerCase().includes(searchTerm);
    const matchRole = !roleFilter || user.role === roleFilter;
    return matchSearch && matchRole;
  });

  console.log(`Filtered to ${filtered.length} users`);

  console.time("displayFiltered");
  displayUsers(filtered);
  console.timeEnd("displayFiltered");
  console.timeEnd("filterUsers");
}

async function displayUsers(users = allUsers) {
  const usersList = document.getElementById("usersList");
  const start = currentPage * pageSize;
  const end = start + pageSize;
  const paginatedUsers = users.slice(start, end);

  if (paginatedUsers.length === 0) {
    usersList.innerHTML =
      '<tr><td colspan="7" class="text-center py-8 text-gray-500">Không có người dùng</td></tr>';
    document.getElementById("pageInfo").textContent = "Không có dữ liệu";
    document.getElementById("prevBtn").disabled = true;
    document.getElementById("nextBtn").disabled = true;
    return;
  }

  // Process each user and await masking results
  const userRows = [];
  for (const user of paginatedUsers) {
    // Apply masking based on currentMaskingMethod and admin status
    const displayEmail = await applyDataMasking(user.email, "email");
    const displayPhone = await applyDataMasking(user.phone, "phone");

    // Xác định quyền truy cập theo role
    const isCurrentUser = currentUser.id === user.id;
    const canEdit = isAdmin || (isCurrentUser && currentUser.role === "User");
    const isViewer = currentUser.role === "Viewer";

    // Viewer không thấy nút nào
    if (isViewer) {
      userRows.push(`
        <tr class="hover:bg-gray-50">
            <td class="px-6 py-4 text-sm text-gray-900">${user.id}</td>
            <td class="px-6 py-4 text-sm font-medium text-gray-900">${user.username}</td>
            <td class="px-6 py-4 text-sm text-gray-600">${displayEmail}</td>
            <td class="px-6 py-4 text-sm text-gray-600">${displayPhone}</td>
            <td class="px-6 py-4 text-sm">
                <span class="px-3 py-1 rounded-full text-xs font-semibold 
                    ${
                      user.role === "Admin"
                        ? "bg-red-100 text-red-800"
                        : user.role === "Viewer"
                          ? "bg-blue-100 text-blue-800"
                          : "bg-gray-100 text-gray-800"
                    }">
                    ${user.role}
                </span>
            </td>
            <td class="px-6 py-4 text-sm">
                <span class="px-3 py-1 rounded-full text-xs font-semibold 
                    ${user.isActive ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}">
                    ${user.isActive ? "Hoạt động" : "Vô hiệu hóa"}
                </span>
            </td>
            <td class="px-6 py-4 text-sm space-x-2">
                <span class="text-gray-500 text-xs">Chỉ xem</span>
            </td>
        </tr>
      `);
    } else {
      // Admin và User thấy nút hành động
      userRows.push(`
        <tr class="hover:bg-gray-50">
            <td class="px-6 py-4 text-sm text-gray-900">${user.id}</td>
            <td class="px-6 py-4 text-sm font-medium text-gray-900">${user.username}</td>
            <td class="px-6 py-4 text-sm text-gray-600">${displayEmail}</td>
            <td class="px-6 py-4 text-sm text-gray-600">${displayPhone}</td>
            <td class="px-6 py-4 text-sm">
                <span class="px-3 py-1 rounded-full text-xs font-semibold 
                    ${
                      user.role === "Admin"
                        ? "bg-red-100 text-red-800"
                        : user.role === "Viewer"
                          ? "bg-blue-100 text-blue-800"
                          : "bg-gray-100 text-gray-800"
                    }">
                    ${user.role}
                </span>
            </td>
            <td class="px-6 py-4 text-sm">
                <span class="px-3 py-1 rounded-full text-xs font-semibold 
                    ${user.isActive ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}">
                    ${user.isActive ? "Hoạt động" : "Vô hiệu hóa"}
                </span>
            </td>
            <td class="px-6 py-4 text-sm space-x-2">
                ${canEdit ? `<button onclick="editUser(${user.id})" class="text-green-600 hover:text-green-800">Sửa</button>` : ""}
                <button onclick="showMaskingComparison(${user.id})" class="text-purple-600 hover:text-purple-800">So sánh</button>
            </td>
        </tr>
      `);
    }
  }

  usersList.innerHTML = userRows.join("");

  // Update pagination
  const total = users.length;
  const totalPages = Math.ceil(total / pageSize);

  document.getElementById("pageInfo").textContent =
    `Trang ${currentPage + 1}/${totalPages} (${total} người dùng)`;
  document.getElementById("prevBtn").disabled = currentPage === 0;
  document.getElementById("nextBtn").disabled = currentPage >= totalPages - 1;
}

function previousPage() {
  if (currentPage > 0) {
    currentPage--;
    displayUsers();
    window.scrollTo(0, 0);
  }
}

function nextPage() {
  const total = allUsers.length;
  const totalPages = Math.ceil(total / pageSize);

  if (currentPage < totalPages - 1) {
    currentPage++;
    displayUsers();
    window.scrollTo(0, 0);
  }
}

async function checkDataMask(userId) {
  // Fetch fresh data from API with full details
  // GET /api/users/{id}?mask=false (id as path param, mask as query param)
  const response = await APIClient.getUserById(userId, false); // mask=false to get original data

  if (!response.success) {
    UIHelper.showAlert(
      "alertBox",
      "Không thể tải thông tin người dùng",
      "error",
    );
    return;
  }

  const user = response.data;

  // Check if email and phone are masked (contain *)
  const emailIsMasked = (user.email || "").includes("*");
  const phoneIsMasked = (user.phone || "").includes("*");

  const maskStatus = `
    <div class="space-y-4">
      <div>
        <p class="font-semibold">Tên đăng nhập: <span class="text-gray-600">${user.username}</span></p>
      </div>
      <div>
        <p class="font-semibold">Email:</p>
        <p class="text-gray-600 font-mono">${user.email || ""}</p>
        <p class="text-sm ${emailIsMasked ? "text-orange-600" : "text-green-600"}">
          ${emailIsMasked ? "⚠ Đã masked (ẩn dữ liệu)" : "✓ Dữ liệu gốc (không ẩn)"}
        </p>
      </div>
      <div>
        <p class="font-semibold">Phone:</p>
        <p class="text-gray-600 font-mono">${user.phone || ""}</p>
        <p class="text-sm ${phoneIsMasked ? "text-orange-600" : "text-green-600"}">
          ${phoneIsMasked ? "⚠ Đã masked (ẩn dữ liệu)" : "✓ Dữ liệu gốc (không ẩn)"}
        </p>
      </div>
      <div class="border-t pt-4 mt-4">
        <p class="font-semibold">Trạng thái:</p>
        <p class="text-sm mt-2 ${emailIsMasked || phoneIsMasked ? "text-orange-600" : "text-green-600"}">
          ${
            emailIsMasked && phoneIsMasked
              ? "⚠ Cả email & phone đều được ẩn"
              : emailIsMasked
                ? "⚠ Email được ẩn, phone không ẩn"
                : phoneIsMasked
                  ? "⚠ Phone được ẩn, email không ẩn"
                  : "✓ Email & phone không bị ẩn"
          }
        </p>
      </div>
    </div>
  `;

  const modalContent = document.getElementById("modalContent");
  modalContent.innerHTML = maskStatus;
  document.getElementById("viewModal").classList.remove("hidden");
}

async function viewUser(userId) {
  // GET /api/users/{id}?mask=false (id as path param)
  const response = await APIClient.getUserById(userId, false);

  if (response.success) {
    const user = response.data;
    const modalContent = document.getElementById("modalContent");

    modalContent.innerHTML = `
      <div>
        <p class="font-semibold">Tên đăng nhập:</p>
        <p class="text-gray-600">${user.username}</p>
      </div>
      <div>
        <p class="font-semibold">Email:</p>
        <p class="text-gray-600">${user.email}</p>
      </div>
      <div>
        <p class="font-semibold">Số điện thoại:</p>
        <p class="text-gray-600">${user.phone}</p>
      </div>
      <div>
        <p class="font-semibold">Vai trò:</p>
        <p class="text-gray-600">${user.role}</p>
      </div>
      <div>
        <p class="font-semibold">Trạng thái:</p>
        <p class="text-gray-600">${user.isActive ? "Hoạt động" : "Vô hiệu hóa"}</p>
      </div>
      <div>
        <p class="font-semibold">Tạo lúc:</p>
        <p class="text-gray-600">${UIHelper.formatDate(user.createdAt)}</p>
      </div>
    `;

    document.getElementById("viewModal").classList.remove("hidden");
  } else {
    UIHelper.showAlert(
      "alertBox",
      "Không thể tải thông tin người dùng",
      "error",
    );
  }
}

function editUser(userId) {
  const roleData = checkRoleAndSetPermissions();
  const user = allUsers.find((u) => u.id === userId);
  
  if (!user) {
    console.error(`[EDIT] User with ID ${userId} not found`);
    return;
  }

  console.log(`[EDIT] Editing user: ${user.username}, Current role: ${roleData.role}`);

  // Check permissions based on role
  if (!roleData.permissions.canEditUsers) {
    console.warn(`[EDIT] Role ${roleData.role} không có quyền sửa người dùng`);
    UIHelper.showAlert(
      "alertBox",
      `${roleData.role} không có quyền sửa thông tin người dùng`,
      "error",
    );
    return;
  }

  // User can only edit themselves
  if (roleData.role === "User" && roleData.userId !== user.id) {
    console.warn(`[EDIT] User ${roleData.userId} trying to edit other user ${user.id}`);
    UIHelper.showAlert(
      "alertBox",
      "Bạn chỉ có thể sửa thông tin của chính mình",
      "error",
    );
    return;
  }

  console.log(`[EDIT] Permission granted for user ${roleData.username}`);
  
  document.getElementById("formTitle").textContent =
    `Chỉnh sửa người dùng: ${user.username}`;
  document.getElementById("userId").value = user.id;
  document.getElementById("formUsername").value = user.username;
  document.getElementById("formEmail").value = user.email;
  document.getElementById("formPhone").value = user.phone;
  document.getElementById("formPassword").value = "";

  // Chỉ Admin mới có quyền sửa Role và Status
  if (roleData.permissions.canEditUsers && roleData.role === "Admin") {
    document.getElementById("roleDiv").classList.remove("hidden");
    document.getElementById("statusDiv").classList.remove("hidden");
    document.getElementById("formRole").value = user.role;
    document.getElementById("formStatus").value = user.isActive;
    document.getElementById("deleteBtn").classList.remove("hidden");
    console.log("[EDIT] Admin mode - showing role and status options");
  } else {
    // User chỉ có thể sửa email, phone (không sửa role, status)
    document.getElementById("roleDiv").classList.add("hidden");
    document.getElementById("statusDiv").classList.add("hidden");
    document.getElementById("deleteBtn").classList.add("hidden");
    console.log("[EDIT] User mode - hiding role and status options");
  }

  showMenu("add-user");
}

function resetUserForm() {
  document.getElementById("formTitle").textContent = "Thêm người dùng mới";
  document.getElementById("userId").value = "";
  document.getElementById("userForm").reset();
  document.getElementById("deleteBtn").classList.add("hidden");
  UIHelper.hideAlert("formAlertBox");
}

async function handleUserFormSubmit(e) {
  e.preventDefault();

  const roleData = checkRoleAndSetPermissions();
  console.log(`[SUBMIT] User form submitted by ${roleData.role}: ${roleData.username}`);

  // Check edit permission
  if (!roleData.permissions.canEditUsers && !roleData.permissions.canCreateUsers) {
    console.warn(`[SUBMIT] Role ${roleData.role} không có quyền thực hiện hành động này`);
    UIHelper.showAlert(
      "formAlertBox",
      "Bạn không có quyền thực hiện hành động này",
      "error",
    );
    return;
  }

  const userId = document.getElementById("userId").value;
  const username = document.getElementById("formUsername").value;
  const email = document.getElementById("formEmail").value;
  const phone = document.getElementById("formPhone").value;
  const password = document.getElementById("formPassword").value;

  // Validation
  if (!UIHelper.isValidUsername(username)) {
    UIHelper.showAlert("formAlertBox", "Tên đăng nhập không hợp lệ", "error");
    return;
  }

  if (!UIHelper.isValidEmail(email)) {
    UIHelper.showAlert("formAlertBox", "Email không hợp lệ", "error");
    return;
  }

  if (!UIHelper.isValidPhone(phone)) {
    UIHelper.showAlert("formAlertBox", "Số điện thoại không hợp lệ", "error");
    return;
  }

  const submitBtn = document.getElementById("submitFormBtn");
  submitBtn.disabled = true;
  submitBtn.textContent = "Đang lưu...";

  let response;

  if (userId) {
    // UPDATE
    console.log(`[API CALL] Updating user ${userId}`);
    response = await APIClient.updateUser(
      userId,
      username,
      email,
      phone,
      password,
    );
  } else {
    // CREATE
    if (!password) {
      UIHelper.showAlert(
        "formAlertBox",
        "Vui lòng nhập mật khẩu cho người dùng mới",
        "error",
      );
      submitBtn.disabled = false;
      submitBtn.textContent = "Lưu";
      return;
    }

    console.log(`[API CALL] Creating new user: ${username}`);
    response = await APIClient.createUser(username, email, phone, password);
  }

  submitBtn.disabled = false;
  submitBtn.textContent = "Lưu";

  if (response.success) {
    UIHelper.showAlert(
      "formAlertBox",
      userId ? "Cập nhật thành công!" : "Thêm người dùng thành công!",
      "success",
    );

    setTimeout(() => {
      loadUsers();
      showMenu("users");
    }, 1500);
  } else {
    UIHelper.showAlert(
      "formAlertBox",
      response.message || "Lỗi khi lưu",
      "error",
    );
  }
}

async function handleDeleteUser() {
  const roleData = checkRoleAndSetPermissions();
  console.log(`[DELETE] Delete request from ${roleData.role}: ${roleData.username}`);

  // Check delete permission
  if (!roleData.permissions.canDeleteUsers) {
    console.warn(`[DELETE] Role ${roleData.role} không có quyền xóa người dùng`);
    UIHelper.showAlert(
      "formAlertBox",
      `${roleData.role} không có quyền xóa người dùng`,
      "error",
    );
    return;
  }

  const userId = document.getElementById("userId").value;
  const username = document.getElementById("formUsername").value;

  if (!confirm(`Bạn có chắc chắn muốn xóa người dùng "${username}"?`)) {
    console.log(`[DELETE] Delete cancelled`);
    return;
  }

  console.log(`[API CALL] Deleting user ${userId}: ${username}`);
  const response = await APIClient.deleteUser(userId);

  if (response.success) {
    console.log(`[DELETE SUCCESS] User ${userId} deleted successfully`);
    UIHelper.showAlert("formAlertBox", "Xóa người dùng thành công!", "success");

    setTimeout(() => {
      loadDataByRole();
      showMenu("users");
    }, 1500);
  } else {
    console.error(`[DELETE ERROR]`, response.message);
    UIHelper.showAlert(
      "formAlertBox",
      response.message || "Lỗi khi xóa",
      "error",
    );
  }
}

async function loadProfile() {
  // GET /api/users/{id}?mask=false (id as path param)
  const userId = currentUser.id;
  console.log("Loading profile for user ID:", userId); // Debug

  const response = await APIClient.getUserById(userId, false);

  if (response.success) {
    const user = response.data;
    document.getElementById("profileUsername").value = user.username;
    document.getElementById("profileRole").value = user.role;
    document.getElementById("profileEmail").value = user.email;
    document.getElementById("profilePhone").value = user.phone;
    document.getElementById("oldPassword").value = "";
    document.getElementById("newPassword").value = "";
    UIHelper.hideAlert("profileAlertBox");
  } else {
    UIHelper.showAlert("profileAlertBox", "Không thể tải hồ sơ", "error");
  }
}

async function handleProfileSubmit(e) {
  e.preventDefault();

  const email = document.getElementById("profileEmail").value;
  const phone = document.getElementById("profilePhone").value;
  const oldPassword = document.getElementById("oldPassword").value;
  const newPassword = document.getElementById("newPassword").value;

  // Validation
  if (!UIHelper.isValidEmail(email)) {
    UIHelper.showAlert("profileAlertBox", "Email không hợp lệ", "error");
    return;
  }

  if (!UIHelper.isValidPhone(phone)) {
    UIHelper.showAlert(
      "profileAlertBox",
      "Số điện thoại không hợp lệ",
      "error",
    );
    return;
  }

  if ((oldPassword && !newPassword) || (!oldPassword && newPassword)) {
    UIHelper.showAlert(
      "profileAlertBox",
      "Cần nhập cả mật khẩu hiện tại và mật khẩu mới",
      "error",
    );
    return;
  }

  // For now, we'll update basic info
  // In real app, you'd need a separate endpoint for password change
  // PUT /api/users/{id} (id as path param)
  const response = await APIClient.updateUser(
    currentUser.id,
    currentUser.username,
    email,
    phone,
    newPassword || undefined,
  );

  if (response.success) {
    UIHelper.showAlert(
      "profileAlertBox",
      "Cập nhật hồ sơ thành công!",
      "success",
    );

    // Update local user data
    currentUser.email = email;
    AuthStorage.setUser(currentUser);

    setTimeout(() => {
      loadProfile();
    }, 1500);
  } else {
    UIHelper.showAlert(
      "profileAlertBox",
      response.message || "Lỗi khi cập nhật",
      "error",
    );
  }
}

function closeModal() {
  document.getElementById("viewModal").classList.add("hidden");
}

/**
 * Apply data masking based on current masking method and user role
 * @param {string} data - The original data to mask
 * @param {string} type - Type of data (email, phone, username)
 * @returns {string} - Masked or original data
 */
/**
 * Apply data masking based on current method and user role (using API)
 * @param {string} data - The data to mask
 * @param {string} type - Type of data (email or phone)
 * @returns {Promise<string>} - Masked data or original if error
 */
async function applyDataMasking(data, type) {
  if (!data) return data;

  // Viewer and User (non-admin) always use character masking
  if (!isAdmin) {
    console.log(`[MASKING] Non-admin user, applying character masking to ${type}`);
    if (type === "email") {
      const result = await APIClient.maskEmail(data);
      return result.success ? result.data.masked : data;
    } else if (type === "phone") {
      const result = await APIClient.maskPhone(data);
      return result.success ? result.data.masked : data;
    }
    return data;
  }

  // Admin can choose masking method
  if (currentMaskingMethod === "none") {
    console.log(`[MASKING] Admin chose no masking for ${type}`);
    return data;
  }

  console.log(`[MASKING] Admin applying ${currentMaskingMethod} to ${type}`);

  // Call appropriate API based on masking method and type
  try {
    let result;
    if (currentMaskingMethod === "masking") {
      result = type === "email" 
        ? await APIClient.maskEmail(data)
        : await APIClient.maskPhone(data);
    } else if (currentMaskingMethod === "shuffling") {
      result = type === "email"
        ? await APIClient.shuffleEmail(data)
        : await APIClient.shufflePhone(data);
    } else if (currentMaskingMethod === "substitution") {
      result = type === "email"
        ? await APIClient.substituteEmail(data)
        : await APIClient.substitutePhone(data);
    } else if (currentMaskingMethod === "noise") {
      result = type === "email"
        ? await APIClient.addNoiseEmail(data, 2)
        : await APIClient.addNoisePhone(data, 2);
    }
    
    return result && result.success ? result.data.masked : data;
  } catch (error) {
    console.error(`[MASKING ERROR] Failed to mask ${type}:`, error);
  }

  return data; // Fallback to original data
}

/**
 * Show comparison of all 4 masking methods for a user's email and phone (using API)
 * @param {number} userId - The ID of the user
 */
async function showMaskingComparison(userId) {
  const user = allUsers.find((u) => u.id === userId);
  if (!user) {
    UIHelper.showAlert("alertBox", "Không tìm thấy người dùng", "error");
    return;
  }

  console.log(`[COMPARISON] Starting comparison for user ${user.username}`);

  // Populate the comparison modal with original data
  document.getElementById("compUsername").textContent = user.username || "";
  document.getElementById("compEmail").textContent = user.email || "";
  document.getElementById("compPhone").textContent = user.phone || "";

  // Show loading state
  const loadingText = "Đang tải...";
  document.getElementById("compUsernameMasking").textContent = loadingText;
  document.getElementById("compUsernameShuffling").textContent = loadingText;
  document.getElementById("compUsernameSubstitution").textContent = loadingText;
  document.getElementById("compUsernameNoise").textContent = loadingText;
  document.getElementById("compEmailMasking").textContent = loadingText;
  document.getElementById("compEmailShuffling").textContent = loadingText;
  document.getElementById("compEmailSubstitution").textContent = loadingText;
  document.getElementById("compEmailNoise").textContent = loadingText;
  document.getElementById("compPhoneMasking").textContent = loadingText;
  document.getElementById("compPhoneShuffling").textContent = loadingText;
  document.getElementById("compPhoneSubstitution").textContent = loadingText;
  document.getElementById("compPhoneNoise").textContent = loadingText;

  // Show the modal
  document.getElementById("comparisonModal").classList.remove("hidden");

  try {
    // Call API to compare all methods for email and phone
    const apiResult = await APIClient.compareAllMethods(user.email, user.phone);

    if (!apiResult || !apiResult.success) {
      throw new Error("No comparison data returned from API");
    }

    const comparisonData = apiResult.data;
    console.log(`[COMPARISON] Received data for ${user.username}:`, comparisonData);

    // For username, use local masking service (no API endpoint for username)
    console.log(`[COMPARISON] Using local masking for username`);
    document.getElementById("compUsernameMasking").textContent =
      DataMaskingService.maskUsername(user.username) || "N/A";
    document.getElementById("compUsernameShuffling").textContent =
      DataMaskingService.shuffleString(user.username) || "N/A";
    document.getElementById("compUsernameSubstitution").textContent =
      DataMaskingService.substituteUsername(user.username) || "N/A";
    document.getElementById("compUsernameNoise").textContent =
      DataMaskingService.addNoise(user.username, 2) || "N/A";

    // Display email results from API
    console.log(`[COMPARISON] Displaying email results`);
    document.getElementById("compEmailMasking").textContent =
      comparisonData.methods?.masking?.email || "N/A";
    document.getElementById("compEmailShuffling").textContent =
      comparisonData.methods?.shuffling?.email || "N/A";
    document.getElementById("compEmailSubstitution").textContent =
      comparisonData.methods?.substitution?.email || "N/A";
    document.getElementById("compEmailNoise").textContent =
      comparisonData.methods?.noise?.email || "N/A";

    // Display phone results from API
    console.log(`[COMPARISON] Displaying phone results`);
    document.getElementById("compPhoneMasking").textContent =
      comparisonData.methods?.masking?.phone || "N/A";
    document.getElementById("compPhoneShuffling").textContent =
      comparisonData.methods?.shuffling?.phone || "N/A";
    document.getElementById("compPhoneSubstitution").textContent =
      comparisonData.methods?.substitution?.phone || "N/A";
    document.getElementById("compPhoneNoise").textContent =
      comparisonData.methods?.noise?.phone || "N/A";

    console.log(`[COMPARISON] ✅ Comparison completed for ${user.username}`);
  } catch (error) {
    console.error(`[COMPARISON ERROR] Failed to load comparison data:`, error);
    UIHelper.showAlert("alertBox", "Lỗi tải dữ liệu so sánh", "error");
    document.getElementById("comparisonModal").classList.add("hidden");
  }
}

/**
 * Close the masking comparison modal
 */
function closeComparisonModal() {
  document.getElementById("comparisonModal").classList.add("hidden");
}

