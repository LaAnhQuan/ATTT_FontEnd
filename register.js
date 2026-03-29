/**
 * Register Page - Xử lý đăng ký người dùng mới
 */

document.addEventListener("DOMContentLoaded", () => {
  // Nếu đã đăng nhập, chuyển đến dashboard
  if (AuthStorage.hasToken()) {
    window.location.href = "dashboard.html";
  }

  // Setup form event
  const form = document.getElementById("registerForm");
  form.addEventListener("submit", handleRegister);

  // Real-time validation
  const confirmPassword = document.getElementById("confirmPassword");
  const password = document.getElementById("password");

  password.addEventListener("change", validatePasswordMatch);
  confirmPassword.addEventListener("change", validatePasswordMatch);
});

function validatePasswordMatch() {
  const password = document.getElementById("password");
  const confirmPassword = document.getElementById("confirmPassword");

  if (confirmPassword.value && password.value !== confirmPassword.value) {
    confirmPassword.setCustomValidity("Mật khẩu không trùng khớp");
  } else {
    confirmPassword.setCustomValidity("");
  }
}

async function handleRegister(e) {
  e.preventDefault();

  // Validate form
  const username = document.getElementById("username").value;
  const email = document.getElementById("email").value;
  const phone = document.getElementById("phone").value;
  const password = document.getElementById("password").value;
  const confirmPassword = document.getElementById("confirmPassword").value;

  // Client-side validation
  if (!UIHelper.isValidUsername(username)) {
    UIHelper.showAlert(
      "alertBox",
      "Tên đăng nhập không hợp lệ. Chỉ chứa chữ, số và dấu gạch dưới (3-50 ký tự)",
      "error",
    );
    return;
  }

  if (!UIHelper.isValidEmail(email)) {
    UIHelper.showAlert("alertBox", "Email không hợp lệ", "error");
    return;
  }

  if (!UIHelper.isValidPhone(phone)) {
    UIHelper.showAlert(
      "alertBox",
      "Số điện thoại không hợp lệ. Phải có 10-15 chữ số",
      "error",
    );
    return;
  }

  if (password.length < 6 || password.length > 100) {
    UIHelper.showAlert("alertBox", "Mật khẩu phải từ 6-100 ký tự", "error");
    return;
  }

  if (password !== confirmPassword) {
    UIHelper.showAlert(
      "alertBox",
      "Mật khẩu xác nhận không trùng khớp",
      "error",
    );
    return;
  }

  // Disable button
  const submitBtn = document.getElementById("submitBtn");
  submitBtn.disabled = true;
  submitBtn.textContent = "Đang đăng ký...";

  // Call API
  const response = await APIClient.register(username, email, phone, password);

  submitBtn.disabled = false;
  submitBtn.textContent = "Đăng ký";

  if (response.success) {
    UIHelper.showAlert(
      "alertBox",
      "Đăng ký thành công! Chuyển hướng đến trang đăng nhập...",
      "success",
    );

    // Clear form
    document.getElementById("registerForm").reset();

    // Redirect after 2 seconds
    setTimeout(() => {
      window.location.href = "login.html";
    }, 2000);
  } else {
    UIHelper.showAlert(
      "alertBox",
      response.message || "Đăng ký thất bại. Vui lòng thử lại.",
      "error",
    );
  }
}
