/**
 * API Service - Xử lý tất cả các yêu cầu API
 */

const API_BASE_URL = "http://localhost:5000/api";

/**
 * Lưu trữ token JWT
 */
class AuthStorage {
  static setToken(token) {
    localStorage.setItem("authToken", token);
  }

  static getToken() {
    return localStorage.getItem("authToken");
  }

  static removeToken() {
    localStorage.removeItem("authToken");
  }

  static hasToken() {
    return !!this.getToken();
  }

  // Decode JWT token to get user ID
  static getUserIdFromToken() {
    const token = this.getToken();
    if (!token) return null;

    try {
      // JWT format: header.payload.signature
      const parts = token.split(".");
      if (parts.length !== 3) return null;

      // Decode payload (add padding if needed)
      const payload = parts[1];
      const decoded = JSON.parse(
        atob(payload + "==".substring(0, (4 - (payload.length % 4)) % 4)),
      );

      console.log("Decoded JWT payload:", decoded); // Debug
      return decoded.id || decoded.userId || decoded.sub || null;
    } catch (e) {
      console.error("Error decoding JWT:", e);
      return null;
    }
  }

  static setUser(user) {
    localStorage.setItem("user", JSON.stringify(user));
  }

  static getUser() {
    const user = localStorage.getItem("user");
    return user ? JSON.parse(user) : null;
  }

  static removeUser() {
    localStorage.removeItem("user");
  }

  static logout() {
    this.removeToken();
    this.removeUser();
    window.location.href = "login.html";
  }
}

/**
 * API Client
 */
class APIClient {
  static async request(endpoint, options = {}) {
    const headers = {
      "Content-Type": "application/json",
      ...options.headers,
    };

    // Thêm token JWT nếu tồn tại
    const token = AuthStorage.getToken();
    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }

    const url = `${API_BASE_URL}${endpoint}`;
    const config = {
      ...options,
      headers,
    };

    // Debug logging
    if (endpoint.includes("masking")) {
      console.log("🔍 [API DEBUG] URL:", url);
      console.log("🔍 [API DEBUG] Method:", options.method);
      console.log("🔍 [API DEBUG] Headers:", headers);
      console.log("🔍 [API DEBUG] Body:", options.body);
    }

    try {
      const response = await fetch(url, config);

      // Debug response
      if (endpoint.includes("masking")) {
        console.log("📊 [API DEBUG] Response Status:", response.status);
      }

      // Nếu 401, token hết hạn
      if (response.status === 401) {
        AuthStorage.logout();
        return { success: false, message: "Phiên đăng nhập hết hạn" };
      }

      const data = await response.json();

      if (!response.ok) {
        return {
          success: false,
          message: data.message || "Lỗi máy chủ",
          errors: data.errors || [],
        };
      }

      return data;
    } catch (error) {
      console.error("API Error:", error);
      return {
        success: false,
        message: "Lỗi kết nối. Vui lòng kiểm tra server.",
      };
    }
  }

  // ── Auth Endpoints ──────────────────────────────────────────────────

  static async register(username, email, phone, password) {
    return this.request("/auth/register", {
      method: "POST",
      body: JSON.stringify({ username, email, phone, password }),
    });
  }

  static async login(username, password) {
    return this.request("/auth/login", {
      method: "POST",
      body: JSON.stringify({ username, password }),
    });
  }

  // ── User Endpoints ─────────────────────────────────────────────────

  static async getUsers(mask = true, skip = 0, limit = 10) {
    return this.request(`/Users?mask=${mask}&skip=${skip}&limit=${limit}`, {
      method: "GET",
    });
  }

  static async getUserById(id, mask = true) {
    // GET /api/Users/{id}?mask={mask} (path param id, query param mask)
    return this.request(`/Users/${id}?mask=${mask}`, { method: "GET" });
  }

  static async createUser(username, email, phone, password) {
    return this.request("/Users", {
      method: "POST",
      body: JSON.stringify({ username, email, phone, password }),
    });
  }

  static async updateUser(id, username, email, phone, password) {
    const body = { id, username, email, phone };
    if (password) body.password = password;

    // PUT /api/Users/{id} (path param id, body contains user data)
    return this.request(`/Users/${id}`, {
      method: "PUT",
      body: JSON.stringify(body),
    });
  }

  static async deleteUser(id) {
    // DELETE /api/Users/{id} (path param id)
    return this.request(`/Users/${id}`, {
      method: "DELETE",
    });
  }

  static async updateUserStatus(id, isActive) {
    return this.request(`/Users/${id}/status`, {
      method: "PATCH",
      body: JSON.stringify({ isActive }),
    });
  }

  static async updateUserRole(id, roleId) {
    return this.request(`/Users/${id}/role`, {
      method: "PATCH",
      body: JSON.stringify({ roleId }),
    });
  }

  // ========================
  // MASKING API ENDPOINTS
  // ========================

  // 1.2.1 Character Masking - Email
  static async maskEmail(email) {
    try {
      console.log("📤 [MASK EMAIL] Sending data:", { data: email });
      const result = await this.request(`/masking/method/masking/email`, {
        method: "POST",
        body: JSON.stringify({ data: email }),
      });
      console.log("📥 [MASK EMAIL] Response:", result);
      return result;
    } catch (error) {
      console.error("[API ERROR] Mask email failed:", error);
      return { success: false, data: { masked: email } };
    }
  }

  // 1.2.1 Character Masking - Phone
  static async maskPhone(phone) {
    try {
      return await this.request(`/masking/method/masking/phone`, {
        method: "POST",
        body: JSON.stringify({ data: phone }),
      });
    } catch (error) {
      console.error("[API ERROR] Mask phone failed:", error);
      return { success: false, data: { masked: phone } };
    }
  }

  // 1.2.2 Data Shuffling - Email
  static async shuffleEmail(email) {
    try {
      return await this.request(`/masking/method/shuffling/email`, {
        method: "POST",
        body: JSON.stringify({ data: email }),
      });
    } catch (error) {
      console.error("[API ERROR] Shuffle email failed:", error);
      return { success: false, data: { masked: email } };
    }
  }

  // 1.2.2 Data Shuffling - Phone
  static async shufflePhone(phone) {
    try {
      return await this.request(`/masking/method/shuffling/phone`, {
        method: "POST",
        body: JSON.stringify({ data: phone }),
      });
    } catch (error) {
      console.error("[API ERROR] Shuffle phone failed:", error);
      return { success: false, data: { masked: phone } };
    }
  }

  // 1.2.3 Data Substitution - Email
  static async substituteEmail(email) {
    try {
      return await this.request(`/masking/method/substitution/email`, {
        method: "POST",
        body: JSON.stringify({ data: email }),
      });
    } catch (error) {
      console.error("[API ERROR] Substitute email failed:", error);
      return { success: false, data: { masked: email } };
    }
  }

  // 1.2.3 Data Substitution - Phone
  static async substitutePhone(phone) {
    try {
      return await this.request(`/masking/method/substitution/phone`, {
        method: "POST",
        body: JSON.stringify({ data: phone }),
      });
    } catch (error) {
      console.error("[API ERROR] Substitute phone failed:", error);
      return { success: false, data: { masked: phone } };
    }
  }

  // 1.2.4 Noise Addition - Email
  static async addNoiseEmail(email, noiseLevel = 2) {
    try {
      return await this.request(`/masking/method/noise/email`, {
        method: "POST",
        body: JSON.stringify({ data: email, noiseLevel }),
      });
    } catch (error) {
      console.error("[API ERROR] Add noise to email failed:", error);
      return { success: false, data: { masked: email } };
    }
  }

  // 1.2.4 Noise Addition - Phone
  static async addNoisePhone(phone, noiseLevel = 2) {
    try {
      return await this.request(`/masking/method/noise/phone`, {
        method: "POST",
        body: JSON.stringify({ data: phone, noiseLevel }),
      });
    } catch (error) {
      console.error("[API ERROR] Add noise to phone failed:", error);
      return { success: false, data: { masked: phone } };
    }
  }

  // 5. Compare All - Email + Phone
  static async compareAllMethods(email, phone) {
    try {
      return await this.request(`/masking/compare-all`, {
        method: "POST",
        body: JSON.stringify({ email, phone }),
      });
    } catch (error) {
      console.error("[API ERROR] Compare all methods failed:", error);
      return { success: false, data: null };
    }
  }
}

/**
 * UI Helper - Hiển thị thông báo
 */
class UIHelper {
  static showAlert(elementId, message, type = "error") {
    const alertBox = document.getElementById(elementId);
    if (!alertBox) return;

    alertBox.className = "p-4 rounded-lg";

    if (type === "success") {
      alertBox.className +=
        " bg-green-100 text-green-800 border border-green-300";
    } else if (type === "error") {
      alertBox.className += " bg-red-100 text-red-800 border border-red-300";
    } else if (type === "warning") {
      alertBox.className +=
        " bg-yellow-100 text-yellow-800 border border-yellow-300";
    } else if (type === "info") {
      alertBox.className += " bg-blue-100 text-blue-800 border border-blue-300";
    }

    alertBox.innerHTML = `<p>${message}</p>`;
    alertBox.classList.remove("hidden");

    // Tự động ẩn sau 5 giây
    setTimeout(() => {
      alertBox.classList.add("hidden");
    }, 5000);
  }

  static hideAlert(elementId) {
    const alertBox = document.getElementById(elementId);
    if (alertBox) {
      alertBox.classList.add("hidden");
    }
  }

  static isValidEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
  }

  static isValidPhone(phone) {
    const re = /^[\+]?[0-9]{10,15}$/;
    return re.test(phone);
  }

  static isValidUsername(username) {
    const re = /^[a-zA-Z0-9_]{3,50}$/;
    return re.test(username);
  }

  static formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString("vi-VN", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  static maskEmail(email) {
    if (!email) return "***";
    const [name, domain] = email.split("@");
    return name.charAt(0) + "*".repeat(name.length - 1) + "@" + domain;
  }

  static maskPhone(phone) {
    if (!phone) return "***";
    if (phone.length < 6) return phone; // Return as-is if too short
    return (
      phone.substring(0, 3) +
      "*".repeat(phone.length - 6) +
      phone.substring(phone.length - 3)
    );
  }

  static getInitials(username) {
    return username
      .split("_")
      .map((part) => part.charAt(0).toUpperCase())
      .join("")
      .substring(0, 2);
  }
}
