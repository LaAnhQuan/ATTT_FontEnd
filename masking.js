/**
 * Data Masking Service - Frontend
 * Các phương pháp che dấu dữ liệu nhạy cảm
 */

class DataMaskingService {
  // ════════════════════════════════════════════════════════════════════════
  // 1.2.1 CHE MẶT NẠ KÝ TỰ (Character Masking)
  // ════════════════════════════════════════════════════════════════════════
  // Giữ lại vài ký tự đầu/cuối, che phần còn lại bằng *
  // Email: john.doe@example.com → j*******@example.com
  // Phone: 0912345678 → 09******78

  static maskEmail(email) {
    if (!email || !email.includes("@")) return "***@***";

    const [local, domain] = email.split("@");
    if (local.length <= 1) {
      return `${local}***@${domain}`;
    }

    return `${local[0]}${"*".repeat(local.length - 1)}@${domain}`;
  }

  static maskPhone(phone) {
    if (!phone) return "****";

    const cleaned = phone.replace(/[^\d+]/g, "");
    if (cleaned.length < 4) return "****";

    const hasPrefix = cleaned.startsWith("+");
    const prefix = hasPrefix ? "+" : "";
    const digits = hasPrefix ? cleaned.slice(1) : cleaned;

    const visible = Math.min(2, digits.length);
    const first = digits.substring(0, visible);
    const last = digits.length >= 2 ? digits.slice(-2) : "";
    const middle = "*".repeat(Math.max(0, digits.length - visible - 2));

    return `${prefix}${first}${middle}${last}`;
  }

  static maskUsername(username) {
    if (!username) return "***";
    if (username.length <= 1) return username;

    return `${username[0]}${"*".repeat(username.length - 1)}`;
  }

  // ════════════════════════════════════════════════════════════════════════
  // 1.2.2 XÁO TRỘN DỮ LIỆU (Data Shuffling)
  // ════════════════════════════════════════════════════════════════════════
  // Thay đổi vị trí các ký tự để làm mất cấu trúc
  // "123456789" → "134798265"

  static shuffleString(str) {
    if (!str || str.length <= 1) return str;

    const chars = str.split("");
    // Sử dụng seed để reproducible
    const seed = str.split("").reduce((a, b) => {
      a = (a << 5) - a + b.charCodeAt(0);
      return a & a;
    }, 0);

    const random = new SeededRandom(seed);

    // Fisher-Yates shuffle
    for (let i = chars.length - 1; i > 0; i--) {
      const j = Math.floor(random.next() * (i + 1));
      [chars[i], chars[j]] = [chars[j], chars[i]];
    }

    return chars.join("");
  }

  static shuffleEmail(email) {
    if (!email || !email.includes("@")) return "***";

    const [local, domain] = email.split("@");
    const localShuffled = this.shuffleString(local);

    return `${localShuffled}@${domain}`;
  }

  static shufflePhone(phone) {
    if (!phone) return "****";

    const digits = phone.replace(/[^\d]/g, "");
    if (digits.length < 4) return "****";

    const prefix = digits.substring(0, 2);
    const suffix = digits.slice(-3);
    const middle = this.shuffleString(digits.substring(2, digits.length - 3));

    return `${prefix}${middle}${suffix}`;
  }

  // ════════════════════════════════════════════════════════════════════════
  // 1.2.3 THAY THẾ BẰNG DỮ LIỆU GIẢ (Data Substitution)
  // ════════════════════════════════════════════════════════════════════════
  // Thay thế dữ liệu gốc bằng dữ liệu giả có cùng cấu trúc
  // "Nguyễn Quang Tùng" → "John Smith"

  static fakeFirstNames = [
    "John",
    "Jane",
    "Michael",
    "Sarah",
    "David",
    "Emma",
    "Robert",
    "Olivia",
    "James",
    "Sophia",
    "William",
    "Isabella",
    "Richard",
    "Mia",
    "Joseph",
    "Ava",
  ];

  static fakeLastNames = [
    "Smith",
    "Johnson",
    "Williams",
    "Brown",
    "Jones",
    "Garcia",
    "Miller",
    "Davis",
    "Rodriguez",
    "Martinez",
    "Hernandez",
    "Lopez",
    "Gonzalez",
    "Wilson",
    "Anderson",
    "Thomas",
  ];

  static fakeDomains = [
    "gmail.com",
    "yahoo.com",
    "outlook.com",
    "example.com",
    "test.com",
    "domain.com",
    "email.com",
    "mail.com",
    "sample.com",
  ];

  static getSeededRandom(str) {
    const seed = str.split("").reduce((a, b) => {
      a = (a << 5) - a + b.charCodeAt(0);
      return a & a;
    }, 0);

    return new SeededRandom(Math.abs(seed));
  }

  static substituteEmail(email) {
    if (!email) return "user@example.com";

    const random = this.getSeededRandom(email);
    const firstName =
      this.fakeFirstNames[
        Math.floor(random.next() * this.fakeFirstNames.length)
      ].toLowerCase();
    const lastName =
      this.fakeLastNames[
        Math.floor(random.next() * this.fakeLastNames.length)
      ].toLowerCase();
    const domain =
      this.fakeDomains[Math.floor(random.next() * this.fakeDomains.length)];
    const number = Math.floor(random.next() * 900) + 100;

    return `${firstName}.${lastName}${number}@${domain}`;
  }

  static substitutePhone(phone) {
    if (!phone) return "555-1234567";

    const random = this.getSeededRandom(phone);
    const isIntl = phone.startsWith("+");

    if (isIntl) {
      const countryCode = Math.floor(random.next() * 998) + 1;
      const areaCode = Math.floor(random.next() * 899) + 100;
      const exchange = Math.floor(random.next() * 899) + 100;
      const subscriber = Math.floor(random.next() * 9000) + 1000;

      return `+${countryCode} ${areaCode} ${exchange} ${subscriber}`;
    } else {
      const areaCode = Math.floor(random.next() * 799) + 200;
      const exchange = Math.floor(random.next() * 799) + 200;
      const subscriber = Math.floor(random.next() * 9000) + 1000;

      return `(${areaCode}) ${exchange}-${subscriber}`;
    }
  }

  static substituteUsername(username) {
    if (!username) return "user123";

    const random = this.getSeededRandom(username);
    const firstName =
      this.fakeFirstNames[
        Math.floor(random.next() * this.fakeFirstNames.length)
      ].toLowerCase();
    const number = Math.floor(random.next() * 9000) + 1000;

    return `${firstName}${number}`;
  }

  // ════════════════════════════════════════════════════════════════════════
  // 1.2.4 THÊM NHIỄU VÀO DỮ LIỆU (Data Perturbation)
  // ════════════════════════════════════════════════════════════════════════
  // Thêm các ký tự ngẫu nhiên vào dữ liệu
  // "ABC" → "A#B!C12@3X"

  static noiseCharacters = "!@#$%^&*_-+=[]{}()~";

  static addNoise(data, noiseLevel = 3) {
    if (!data || data.length <= 1) return data;

    const random = this.getSeededRandom(data);
    let result = "";
    const noiseChars = this.noiseCharacters.split("");

    for (let char of data) {
      result += char;

      // Thêm noise với xác suất dựa trên noiseLevel
      if (Math.floor(random.next() * 10) < noiseLevel) {
        const noiseChar =
          noiseChars[Math.floor(random.next() * noiseChars.length)];
        const noiseCount = Math.floor(random.next() * 2) + 1;
        result += noiseChar.repeat(noiseCount);
      }
    }

    return result;
  }

  static addNoiseToEmail(email, noiseLevel = 2) {
    if (!email || !email.includes("@")) return email;

    const [local, domain] = email.split("@");
    const noisyLocal = this.addNoise(local, noiseLevel);

    return `${noisyLocal}@${domain}`;
  }

  static addNoiseToPhone(phone, noiseLevel = 2) {
    if (!phone) return phone;

    const random = this.getSeededRandom(phone);
    const digits = phone.replace(/[^\d+\-\s]/g, "");

    if (digits.length < 4) return phone;

    const prefix = digits.substring(0, Math.min(2, digits.length));
    const suffix = digits.length >= 4 ? digits.slice(-3) : "";
    const middle = digits.substring(
      Math.min(2, digits.length),
      Math.max(0, digits.length - Math.min(2, digits.length) - 3),
    );

    const noisyMiddle = this.addNoise(middle, noiseLevel);

    return `${prefix}${noisyMiddle}${suffix}`;
  }

  // ════════════════════════════════════════════════════════════════════════
  // Phương pháp tiện ích
  // ════════════════════════════════════════════════════════════════════════

  static applyMaskingMethod(data, method, type = "email") {
    switch (method) {
      case "masking":
        return type === "email"
          ? this.maskEmail(data)
          : type === "phone"
            ? this.maskPhone(data)
            : type === "username"
              ? this.maskUsername(data)
              : data;

      case "shuffling":
        return type === "email"
          ? this.shuffleEmail(data)
          : type === "phone"
            ? this.shufflePhone(data)
            : type === "username"
              ? this.shuffleString(data)
              : data;

      case "substitution":
        return type === "email"
          ? this.substituteEmail(data)
          : type === "phone"
            ? this.substitutePhone(data)
            : type === "username"
              ? this.substituteUsername(data)
              : data;

      case "noise":
        return type === "email"
          ? this.addNoiseToEmail(data)
          : type === "phone"
            ? this.addNoiseToPhone(data)
            : type === "username"
              ? this.addNoise(data)
              : data;

      default:
        return data;
    }
  }
}

/**
 * Seeded Random Number Generator
 * Để tạo số ngẫu nhiên nhưng reproducible
 */
class SeededRandom {
  constructor(seed) {
    this.seed = seed;
  }

  next() {
    this.seed = (this.seed * 9301 + 49297) % 233280;
    return this.seed / 233280;
  }
}
