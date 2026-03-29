# 📌 Masking Endpoints Documentation

## 🎯 Giới Thiệu

**9 Endpoint** cho 4 phương pháp che dấu dữ liệu + 1 endpoint so sánh

- **1.2.1** Che mặt nạ ký tự (Character Masking) - 2 endpoints
- **1.2.2** Xáo trộn dữ liệu (Data Shuffling) - 2 endpoints
- **1.2.3** Thay thế giả dữ liệu (Data Substitution) - 2 endpoints
- **1.2.4** Thêm nhiễu (Noise Addition) - 2 endpoints
- **So sánh tất cả** (Compare All Methods) - 1 endpoint

---

## 🔐 Authentication

Tất cả endpoint yêu cầu **JWT Token** trong header:

```
Authorization: Bearer {JWT_TOKEN}
```

---

## 📋 Danh Sách Endpoint

### **1️⃣ 1.2.1 CHE MẶT NẠ KÝ TỰ (Character Masking)**

#### 1.1 Che mặt nạ Email

**Endpoint:**
```
POST /api/masking/method/masking/email
```

**Headers:**
```json
{
  "Authorization": "Bearer {JWT_TOKEN}",
  "Content-Type": "application/json"
}
```

**Request Body:**
```json
{
  "data": "john.doe@example.com"
}
```

**Response - 200 OK:**
```json
{
  "success": true,
  "data": {
    "original": "john.doe@example.com",
    "masked": "j*******@example.com",
    "method": "Character Masking (1.2.1)",
    "description": "Giữ lại ký tự đầu, che phần còn lại bằng *",
    "noiseLevel": null
  },
  "message": "Che mặt nạ ký tự thành công"
}
```

---

#### 1.2 Che mặt nạ Phone

**Endpoint:**
```
POST /api/masking/method/masking/phone
```

**Headers:**
```json
{
  "Authorization": "Bearer {JWT_TOKEN}",
  "Content-Type": "application/json"
}
```

**Request Body:**
```json
{
  "data": "0912345678"
}
```

**Response - 200 OK:**
```json
{
  "success": true,
  "data": {
    "original": "0912345678",
    "masked": "09****5678",
    "method": "Character Masking (1.2.1)",
    "description": "Giữ lại 2 chữ số đầu + 4 chữ số cuối, che giữa bằng *",
    "noiseLevel": null
  },
  "message": "Che mặt nạ ký tự thành công"
}
```

---

### **2️⃣ 1.2.2 XÁO TRỘN DỮ LIỆU (Data Shuffling)**

#### 2.1 Xáo trộn Email

**Endpoint:**
```
POST /api/masking/method/shuffling/email
```

**Headers:**
```json
{
  "Authorization": "Bearer {JWT_TOKEN}",
  "Content-Type": "application/json"
}
```

**Request Body:**
```json
{
  "data": "john.doe@example.com"
}
```

**Response - 200 OK:**
```json
{
  "success": true,
  "data": {
    "original": "john.doe@example.com",
    "masked": "nho.joed@example.com",
    "method": "Data Shuffling (1.2.2)",
    "description": "Xáo trộn các ký tự trước @, giữ lại domain",
    "noiseLevel": null
  },
  "message": "Xáo trộn dữ liệu thành công"
}
```

---

#### 2.2 Xáo trộn Phone

**Endpoint:**
```
POST /api/masking/method/shuffling/phone
```

**Headers:**
```json
{
  "Authorization": "Bearer {JWT_TOKEN}",
  "Content-Type": "application/json"
}
```

**Request Body:**
```json
{
  "data": "0912345678"
}
```

**Response - 200 OK:**
```json
{
  "success": true,
  "data": {
    "original": "0912345678",
    "masked": "0945382167",
    "method": "Data Shuffling (1.2.2)",
    "description": "Xáo trộn các chữ số, tạo số điện thoại khác",
    "noiseLevel": null
  },
  "message": "Xáo trộn dữ liệu thành công"
}
```

---

### **3️⃣ 1.2.3 THAY THẾ GIẢ DỮ LIỆU (Data Substitution)**

#### 3.1 Thay thế Email Giả

**Endpoint:**
```
POST /api/masking/method/substitution/email
```

**Headers:**
```json
{
  "Authorization": "Bearer {JWT_TOKEN}",
  "Content-Type": "application/json"
}
```

**Request Body:**
```json
{
  "data": "john.doe@example.com"
}
```

**Response - 200 OK:**
```json
{
  "success": true,
  "data": {
    "original": "john.doe@example.com",
    "masked": "sarah.wilson789@outlook.com",
    "method": "Data Substitution (1.2.3)",
    "description": "Thay thế bằng email giả có cùng cấu trúc",
    "noiseLevel": null
  },
  "message": "Thay thế dữ liệu giả thành công"
}
```

---

#### 3.2 Thay thế Phone Giả

**Endpoint:**
```
POST /api/masking/method/substitution/phone
```

**Headers:**
```json
{
  "Authorization": "Bearer {JWT_TOKEN}",
  "Content-Type": "application/json"
}
```

**Request Body:**
```json
{
  "data": "0912345678"
}
```

**Response - 200 OK:**
```json
{
  "success": true,
  "data": {
    "original": "0912345678",
    "masked": "0987654321",
    "method": "Data Substitution (1.2.3)",
    "description": "Thay thế bằng số điện thoại giả có cùng format",
    "noiseLevel": null
  },
  "message": "Thay thế dữ liệu giả thành công"
}
```

---

### **4️⃣ 1.2.4 THÊM NHIỄU (Noise Addition)**

#### 4.1 Thêm Nhiễu Email

**Endpoint:**
```
POST /api/masking/method/noise/email
```

**Headers:**
```json
{
  "Authorization": "Bearer {JWT_TOKEN}",
  "Content-Type": "application/json"
}
```

**Request Body:**
```json
{
  "data": "john.doe@example.com",
  "noiseLevel": 2
}
```

**Parameters:**

| Parameter | Type | Default | Mô tả |
|-----------|------|---------|-------|
| data | string | - | Email cần thêm nhiễu |
| noiseLevel | integer | 2 | Mức độ nhiễu (0-10, mặc định 2) |

**Response - 200 OK:**
```json
{
  "success": true,
  "data": {
    "original": "john.doe@example.com",
    "masked": "j0#hn.d@e@example.com",
    "method": "Noise Addition (1.2.4)",
    "description": "Thêm nhiễu với mức độ: 2",
    "noiseLevel": 2
  },
  "message": "Thêm nhiễu vào dữ liệu thành công"
}
```

---

#### 4.2 Thêm Nhiễu Phone

**Endpoint:**
```
POST /api/masking/method/noise/phone
```

**Headers:**
```json
{
  "Authorization": "Bearer {JWT_TOKEN}",
  "Content-Type": "application/json"
}
```

**Request Body:**
```json
{
  "data": "0912345678",
  "noiseLevel": 2
}
```

**Parameters:**

| Parameter | Type | Default | Mô tả |
|-----------|------|---------|-------|
| data | string | - | Phone cần thêm nhiễu |
| noiseLevel | integer | 2 | Mức độ nhiễu (0-10, mặc định 2) |

**Response - 200 OK:**
```json
{
  "success": true,
  "data": {
    "original": "0912345678",
    "masked": "09#2@4!6#8@0",
    "method": "Noise Addition (1.2.4)",
    "description": "Thêm nhiễu với mức độ: 2",
    "noiseLevel": 2
  },
  "message": "Thêm nhiễu vào dữ liệu thành công"
}
```

---

### **5️⃣ SO SÁNH TẤT CẢ 4 PHƯƠNG PHÁP**

#### 5.1 So sánh Email + Phone

**Endpoint:**
```
POST /api/masking/compare-all
```

**Headers:**
```json
{
  "Authorization": "Bearer {JWT_TOKEN}",
  "Content-Type": "application/json"
}
```

**Request Body:**
```json
{
  "email": "john.doe@example.com",
  "phone": "0912345678"
}
```

**Response - 200 OK:**
```json
{
  "success": true,
  "data": {
    "original": {
      "email": "john.doe@example.com",
      "phone": "0912345678"
    },
    "methods": {
      "masking": {
        "email": "j*******@example.com",
        "phone": "09****5678",
        "description": "1.2.1 Che mặt nạ ký tự"
      },
      "shuffling": {
        "email": "nho.joed@example.com",
        "phone": "0945382167",
        "description": "1.2.2 Xáo trộn dữ liệu"
      },
      "substitution": {
        "email": "sarah.wilson789@outlook.com",
        "phone": "0987654321",
        "description": "1.2.3 Thay thế giả dữ liệu"
      },
      "noise": {
        "email": "j0#hn.d@e@example.com",
        "phone": "09#2@4!6#8@0",
        "description": "1.2.4 Thêm nhiễu"
      }
    }
  },
  "message": "So sánh 4 phương pháp thành công"
}
```

---

## 🧪 CURL Examples

### Test 1.2.1 - Che mặt nạ Email

```bash
curl -X POST http://localhost:5000/api/masking/method/masking/email \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "data": "john.doe@example.com"
  }'
```

### Test 1.2.1 - Che mặt nạ Phone

```bash
curl -X POST http://localhost:5000/api/masking/method/masking/phone \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "data": "0912345678"
  }'
```

### Test 1.2.2 - Xáo trộn Email

```bash
curl -X POST http://localhost:5000/api/masking/method/shuffling/email \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "data": "john.doe@example.com"
  }'
```

### Test 1.2.2 - Xáo trộn Phone

```bash
curl -X POST http://localhost:5000/api/masking/method/shuffling/phone \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "data": "0912345678"
  }'
```

### Test 1.2.3 - Thay thế Email Giả

```bash
curl -X POST http://localhost:5000/api/masking/method/substitution/email \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "data": "john.doe@example.com"
  }'
```

### Test 1.2.3 - Thay thế Phone Giả

```bash
curl -X POST http://localhost:5000/api/masking/method/substitution/phone \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "data": "0912345678"
  }'
```

### Test 1.2.4 - Thêm Nhiễu Email (Mức độ 3)

```bash
curl -X POST http://localhost:5000/api/masking/method/noise/email \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "data": "john.doe@example.com",
    "noiseLevel": 3
  }'
```

### Test 1.2.4 - Thêm Nhiễu Phone (Mức độ 5)

```bash
curl -X POST http://localhost:5000/api/masking/method/noise/phone \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "data": "0912345678",
    "noiseLevel": 5
  }'
```

### Test So Sánh Tất Cả 4 Phương Pháp

```bash
curl -X POST http://localhost:5000/api/masking/compare-all \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john.doe@example.com",
    "phone": "0912345678"
  }'
```

---

## 📊 JavaScript/Fetch Examples

### Helper Function - Get JWT Token

```javascript
// Lấy JWT token từ localStorage
const getToken = () => {
  const auth = localStorage.getItem('auth');
  if (auth) {
    const authObj = JSON.parse(auth);
    return authObj.token;
  }
  return null;
};

// Hoặc sử dụng AuthStorage nếu có
const token = AuthStorage.getToken();
```

---

### Test 1.2.1 - Che mặt nạ

```javascript
async function testMasking() {
  const token = getToken();
  
  if (!token) {
    console.error('❌ Token không tồn tại');
    return;
  }

  try {
    const response = await fetch('http://localhost:5000/api/masking/method/masking/email', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        data: 'john.doe@example.com'
      })
    });

    const result = await response.json();
    
    if (result.success) {
      console.log('✅ Masked:', result.data.masked);
      console.log('📄 Method:', result.data.method);
      console.log('📝 Description:', result.data.description);
    } else {
      console.error('❌ Error:', result.message);
    }
  } catch (error) {
    console.error('❌ Network Error:', error);
  }
}

testMasking();
```

---

### Test 1.2.2 - Xáo trộn

```javascript
async function testShuffling() {
  const token = getToken();

  try {
    const response = await fetch('http://localhost:5000/api/masking/method/shuffling/phone', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        data: '0912345678'
      })
    });

    const result = await response.json();
    
    if (result.success) {
      console.log('✅ Shuffled:', result.data.masked);
    } else {
      console.error('❌ Error:', result.message);
    }
  } catch (error) {
    console.error('❌ Network Error:', error);
  }
}

testShuffling();
```

---

### Test 1.2.3 - Thay thế giả dữ liệu

```javascript
async function testSubstitution() {
  const token = getToken();

  try {
    const response = await fetch('http://localhost:5000/api/masking/method/substitution/email', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        data: 'john.doe@example.com'
      })
    });

    const result = await response.json();
    
    if (result.success) {
      console.log('✅ Fake Email:', result.data.masked);
      console.log('Bảo mật: ⭐⭐⭐⭐⭐');
    } else {
      console.error('❌ Error:', result.message);
    }
  } catch (error) {
    console.error('❌ Network Error:', error);
  }
}

testSubstitution();
```

---

### Test 1.2.4 - Thêm nhiễu (với mức độ)

```javascript
async function testNoise(noiseLevel = 2) {
  const token = getToken();

  try {
    const response = await fetch('http://localhost:5000/api/masking/method/noise/phone', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        data: '0912345678',
        noiseLevel: noiseLevel
      })
    });

    const result = await response.json();
    
    if (result.success) {
      console.log('✅ With Noise:', result.data.masked);
      console.log('📊 Noise Level:', result.data.noiseLevel);
    } else {
      console.error('❌ Error:', result.message);
    }
  } catch (error) {
    console.error('❌ Network Error:', error);
  }
}

// Test với mức độ 3
testNoise(3);
```

---

### Test So Sánh Tất Cả 4 Cách

```javascript
async function compareAll() {
  const token = getToken();

  try {
    const response = await fetch('http://localhost:5000/api/masking/compare-all', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        email: 'john.doe@example.com',
        phone: '0912345678'
      })
    });

    const result = await response.json();
    
    if (result.success) {
      const data = result.data;
      console.log('📌 Original Email:', data.original.email);
      console.log('📌 Original Phone:', data.original.phone);
      console.log('\n--- MASKING ---');
      console.log('Email:', data.methods.masking.email);
      console.log('Phone:', data.methods.masking.phone);
      console.log('\n--- SHUFFLING ---');
      console.log('Email:', data.methods.shuffling.email);
      console.log('Phone:', data.methods.shuffling.phone);
      console.log('\n--- SUBSTITUTION ---');
      console.log('Email:', data.methods.substitution.email);
      console.log('Phone:', data.methods.substitution.phone);
      console.log('\n--- NOISE ---');
      console.log('Email:', data.methods.noise.email);
      console.log('Phone:', data.methods.noise.phone);
    } else {
      console.error('❌ Error:', result.message);
    }
  } catch (error) {
    console.error('❌ Network Error:', error);
  }
}

compareAll();
```

---

### Generic Masking Function (For Dashboard)

```javascript
async function maskData(method, type, data, noiseLevel = 2) {
  const token = getToken();
  
  if (!token) {
    console.error('❌ Chưa đăng nhập');
    return null;
  }

  const endpoints = {
    masking: {
      email: '/api/masking/method/masking/email',
      phone: '/api/masking/method/masking/phone'
    },
    shuffling: {
      email: '/api/masking/method/shuffling/email',
      phone: '/api/masking/method/shuffling/phone'
    },
    substitution: {
      email: '/api/masking/method/substitution/email',
      phone: '/api/masking/method/substitution/phone'
    },
    noise: {
      email: '/api/masking/method/noise/email',
      phone: '/api/masking/method/noise/phone'
    }
  };

  const endpoint = endpoints[method]?.[type];
  
  if (!endpoint) {
    console.error('❌ Invalid method or type');
    return null;
  }

  try {
    const body = { data };
    if (method === 'noise') {
      body.noiseLevel = noiseLevel;
    }

    const response = await fetch(`http://localhost:5000${endpoint}`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(body)
    });

    const result = await response.json();
    
    if (result.success) {
      return result.data.masked;
    } else {
      console.error('❌ API Error:', result.message);
      return null;
    }
  } catch (error) {
    console.error('❌ Network Error:', error);
    return null;
  }
}

// Sử dụng
const maskedEmail = await maskData('masking', 'email', 'john.doe@example.com');
const shuffledPhone = await maskData('shuffling', 'phone', '0912345678');
const noisyData = await maskData('noise', 'email', 'john.doe@example.com', 3);
```

---

## ❌ Error Responses

### 401 Unauthorized (Token hết hạn hoặc không có)

```json
{
  "success": false,
  "message": "Phiên đăng nhập hết hạn, vui lòng đăng nhập lại",
  "statusCode": 401
}
```

### 400 Bad Request (Dữ liệu rỗng)

```json
{
  "success": false,
  "message": "Dữ liệu không được để trống",
  "statusCode": 400
}
```

### 400 Bad Request (Noise level không hợp lệ)

```json
{
  "success": false,
  "message": "Noise level phải từ 0-10",
  "statusCode": 400
}
```

### 500 Internal Server Error

```json
{
  "success": false,
  "message": "Lỗi server, vui lòng thử lại sau",
  "statusCode": 500
}
```

---

## 📊 Bảng So Sánh

### Performance

| Endpoint | Tốc độ | Kích Thước | Đặc Điểm |
|----------|--------|-----------|---------|
| Masking | ⚡ Rất nhanh (<10ms) | Không đổi | Đơn giản, dễ nhận diện |
| Shuffling | ⚡ Rất nhanh (<10ms) | Không đổi | Khó nhận diện hơn |
| Substitution | ⚡ Nhanh (<50ms) | Gần bằng | Hoàn toàn giả, bảo mật cao |
| Noise | ⚡ Nhanh (<30ms) | +20-40% | Linh hoạt (0-10 level) |
| Compare-All | ⚡ Nhanh (<100ms) | Tổng hợp | Xem tất cả 4 cách |

---

### Security & Reversibility

| Phương Pháp | Bảo Mật | Khôi Phục | Nhận Diện |
|-------------|---------|----------|----------|
| 1.2.1 Masking | ⭐⭐⭐ | ❌ Không | ✅ Dễ |
| 1.2.2 Shuffling | ⭐⭐⭐⭐ | ❌ Không | ✅ Khó |
| 1.2.3 Substitution | ⭐⭐⭐⭐⭐ | ❌ Không | ❌ Không |
| 1.2.4 Noise | ⭐⭐⭐⭐ | ❌ Không | ✅ Khó |

---

## 🎯 Tóm Tắt

| # | Endpoint | URL | Method | Yêu Cầu |
|---|----------|-----|--------|---------|
| 1.1 | Che mặt nạ Email | `/masking/method/masking/email` | POST | data |
| 1.2 | Che mặt nạ Phone | `/masking/method/masking/phone` | POST | data |
| 2.1 | Xáo trộn Email | `/masking/method/shuffling/email` | POST | data |
| 2.2 | Xáo trộn Phone | `/masking/method/shuffling/phone` | POST | data |
| 3.1 | Thay thế Email | `/masking/method/substitution/email` | POST | data |
| 3.2 | Thay thế Phone | `/masking/method/substitution/phone` | POST | data |
| 4.1 | Thêm nhiễu Email | `/masking/method/noise/email` | POST | data, noiseLevel |
| 4.2 | Thêm nhiễu Phone | `/masking/method/noise/phone` | POST | data, noiseLevel |
| 5.1 | So sánh tất cả | `/masking/compare-all` | POST | email, phone |

**Tất cả endpoint đều:**
- ✅ Require JWT Token (`Authorization: Bearer {token}`)
- ✅ Return JSON Response
- ✅ Có Input Validation
- ✅ Xử lý Error chuyên nghiệp
- ✅ Support CORS

---

## 🔍 Quick Reference

### When to Use Each Method?

**1.2.1 Masking** - Đơn giản, nhanh
- ✅ Hiển thị dữ liệu trong dashboard
- ✅ Bảo vệ thông tin cơ bản
- ✅ Cân bằng hiển thị + bảo mật

**1.2.2 Shuffling** - Bảo mật trung bình
- ✅ Xáo trộn dữ liệu nhạy cảm
- ✅ Khó nhận diện hơn masking
- ✅ Giữ độ dài dữ liệu

**1.2.3 Substitution** - Bảo mật cao
- ✅ Dữ liệu hoàn toàn giả
- ✅ Không thể khôi phục
- ✅ Dùng cho testing/demo

**1.2.4 Noise** - Linh hoạt
- ✅ Thêm ký tự ngẫu nhiên
- ✅ Có thể điều chỉnh mức độ (0-10)
- ✅ Phù hợp khi cần cân bằng

---

## 📝 Notes

- Tất cả response có `success` (boolean) và `message` (string)
- Token JWT được lưu trong `localStorage` sau login
- Các endpoint có rate limiting (tùy backend)
- `noiseLevel` chỉ dùng cho endpoint `/masking/method/noise/*`
- Sử dụng `compare-all` để xem tất cả 4 phương pháp cùng lúc

