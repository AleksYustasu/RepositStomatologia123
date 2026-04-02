export const Validation = {
  isValidPhone(phone: string): boolean {
    const cleaned = phone.replace(/[\s\-\(\)]/g, '');
    const phoneRegex = /^\+?[1-9]\d{7,14}$/;
    return phoneRegex.test(cleaned);
  },

  isValidEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  },

  isValidOtp(otp: string, length: number = 4): boolean {
    const otpRegex = new RegExp(`^\\d{${length}}$`);
    return otpRegex.test(otp);
  },

  isValidName(name: string): boolean {
    return name.trim().length >= 2 && name.trim().length <= 50;
  },

  isValidPassword(password: string): boolean {
    return password.length >= 8 && /[A-Z]/.test(password) && /[a-z]/.test(password) && /\d/.test(password);
  },

  isValidAmount(amount: number, min: number = 0, max: number = Infinity): boolean {
    return !isNaN(amount) && amount >= min && amount <= max;
  },

  isValidDate(dateString: string): boolean {
    const date = new Date(dateString);
    return !isNaN(date.getTime());
  },

  isFutureDate(dateString: string): boolean {
    const date = new Date(dateString);
    return date.getTime() > Date.now();
  },

  isValidPromoCode(code: string): boolean {
    const promoRegex = /^[A-Z0-9]{4,16}$/;
    return promoRegex.test(code.toUpperCase());
  },

  formatPhone(phone: string): string {
    const cleaned = phone.replace(/\D/g, '');
    if (cleaned.length === 11 && cleaned.startsWith('7')) {
      return `+7 (${cleaned.slice(1, 4)}) ${cleaned.slice(4, 7)}-${cleaned.slice(7, 9)}-${cleaned.slice(9, 11)}`;
    }
    if (cleaned.length === 10) {
      return `+7 (${cleaned.slice(0, 3)}) ${cleaned.slice(3, 6)}-${cleaned.slice(6, 8)}-${cleaned.slice(8, 10)}`;
    }
    return phone;
  },

  cleanPhone(phone: string): string {
    return phone.replace(/[\s\-\(\)]/g, '');
  },

  getPhoneError(phone: string): string | null {
    if (!phone) return 'validation.phoneRequired';
    if (!Validation.isValidPhone(phone)) return 'validation.phoneInvalid';
    return null;
  },

  getEmailError(email: string): string | null {
    if (!email) return null;
    if (!Validation.isValidEmail(email)) return 'validation.emailInvalid';
    return null;
  },

  getNameError(name: string, fieldName: string = 'name'): string | null {
    if (!name || !name.trim()) return `validation.${fieldName}Required`;
    if (!Validation.isValidName(name)) return `validation.${fieldName}Invalid`;
    return null;
  },

  getOtpError(otp: string, length: number = 4): string | null {
    if (!otp) return 'validation.otpRequired';
    if (!Validation.isValidOtp(otp, length)) return 'validation.otpInvalid';
    return null;
  },
};

export default Validation;
