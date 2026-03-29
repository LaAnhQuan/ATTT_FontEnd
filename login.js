/**
 * Login Page - Xử lý đăng nhập
 */

document.addEventListener("DOMContentLoaded", () => {
  // Nếu đã đăng nhập, chuyển đến dashboard
  if (AuthStorage.hasToken()) {
    window.location.href = "dashboard.html";
  }

  // Setup form event
  const form = document.getElementById("loginForm");
  form.addEventListener("submit", handleLogin);

  // Khôi phục tên đăng nhập nếu có "Ghi nhớ tôi"
  const rememberMe = document.getElementById("rememberMe");
  const username = document.getElementById("username");

  const savedUsername = localStorage.getItem("rememberUsername");
  if (savedUsername) {
    username.value = savedUsername;
    rememberMe.checked = true;
  }

  rememberMe.addEventListener("change", () => {
    if (rememberMe.checked) {
      localStorage.setItem("rememberUsername", username.value);
    } else {
      localStorage.removeItem("rememberUsername");
    }
  });

  username.addEventListener("change", () => {
    if (rememberMe.checked) {
      localStorage.setItem("rememberUsername", username.value);
    }
  });
});

async function handleLogin(e) {
  e.preventDefault();

  const username = document.getElementById("username").value;
  const password = document.getElementById("password").value;
  const rememberMe = document.getElementById("rememberMe").checked;

  // Basic validation
  if (!username || !password) {
    UIHelper.showAlert(
      "alertBox",
      "Vui lòng nhập tên đăng nhập và mật khẩu",
      "error",
    );
    return;
  }

  // Disable button
  const submitBtn = document.getElementById("submitBtn");
  submitBtn.disabled = true;
  submitBtn.textContent = "Đang đăng nhập...";

  // Call API
  const response = await APIClient.login(username, password);

  submitBtn.disabled = false;
  submitBtn.textContent = "Đăng nhập";

  if (response.success) {
    // Save token and user info
    const data = response.data;
    console.log("Login API Response data:", data); // Debug: check what API returns
    AuthStorage.setToken(data.token);

    // Extract id from JWT token if API doesn't provide it
    const idFromToken = AuthStorage.getUserIdFromToken();
    console.log("User ID from JWT token:", idFromToken); // Debug

    const storedUser = {
      id: data.id || idFromToken, // Try API response first, then JWT decode
      username: data.username,
      email: data.email,
      role: data.role,
    };

    AuthStorage.setUser(storedUser);
    console.log("Stored user:", AuthStorage.getUser()); // Debug: verify stored user

    // Remember username
    if (rememberMe) {
      localStorage.setItem("rememberUsername", username);
    } else {
      localStorage.removeItem("rememberUsername");
    }

    UIHelper.showAlert(
      "alertBox",
      "Đăng nhập thành công! Chuyển hướng đến dashboard...",
      "success",
    );

    // Redirect after 1 second
    setTimeout(() => {
      window.location.href = "dashboard.html";
    }, 1000);
  } else {
    UIHelper.showAlert(
      "alertBox",
      response.message || "Tên đăng nhập hoặc mật khẩu không đúng",
      "error",
    );
  }
}
