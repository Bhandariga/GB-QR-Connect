import { PersonalFormData, BusinessFormData, ValidationErrors } from '../types';

/**
 * Normalizes a URL string by prepending https:// if protocol is missing
 */
export function normalizeUrl(url: string): string {
  const trimmed = url.trim();
  if (!trimmed) return '';

  // If missing protocol, prepend https://
  if (!/^https?:\/\//i.test(trimmed)) {
    return `https://${trimmed}`;
  }

  return trimmed;
}

/**
 * Validates whether a string is a well-formed HTTP/HTTPS URL
 */
export function isValidWebUrl(url: string): boolean {
  if (!url) return false;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

/**
 * Validates email format using standard regex
 */
export function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email.trim());
}

/**
 * Validates phone number format (must contain digits, reasonable length 7-20)
 */
export function isValidPhone(phone: string): boolean {
  const cleaned = phone.trim().replace(/[\s\-\(\)\+]/g, '');
  return cleaned.length >= 7 && cleaned.length <= 20 && /^\d+$/.test(cleaned);
}

/**
 * Personal QR Form Validation
 */
export function validatePersonalForm(data: PersonalFormData): {
  isValid: boolean;
  errors: ValidationErrors;
  normalizedData: PersonalFormData;
} {
  const errors: ValidationErrors = {};
  const normalizedData: PersonalFormData = { ...data };

  // 1. Full Name
  if (!data.fullName.trim()) {
    errors.fullName = 'Full Name is required.';
  } else if (data.fullName.trim().length < 2) {
    errors.fullName = 'Full Name must be at least 2 characters long.';
  }

  // 2. Phone Number
  if (!data.phone.trim()) {
    errors.phone = 'Phone number is required.';
  } else if (!isValidPhone(data.phone)) {
    errors.phone = 'Please enter a valid phone number (e.g., +1 555 123 4567).';
  }

  // 3. Email Address
  if (!data.email.trim()) {
    errors.email = 'Email address is required.';
  } else if (!isValidEmail(data.email)) {
    errors.email = 'Please enter a valid email address (e.g., alex@domain.com).';
  }

  // 4. Website (Optional)
  if (data.website.trim()) {
    const normalized = normalizeUrl(data.website);
    if (!isValidWebUrl(normalized)) {
      errors.website = 'Please enter a valid website URL (e.g., website.com or https://website.com).';
    } else {
      normalizedData.website = normalized;
    }
  } else {
    normalizedData.website = '';
  }

  // 5. Description (Optional)
  if (data.description && data.description.length > 500) {
    errors.description = 'Description must not exceed 500 characters.';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    normalizedData,
  };
}

/**
 * Business QR Form Validation
 */
export function validateBusinessForm(data: BusinessFormData): {
  isValid: boolean;
  errors: ValidationErrors;
  normalizedData: BusinessFormData;
} {
  const errors: ValidationErrors = {};
  const normalizedData: BusinessFormData = { ...data };

  // 1. Business Name
  if (!data.businessName.trim()) {
    errors.businessName = 'Business name is required.';
  } else if (data.businessName.trim().length < 2) {
    errors.businessName = 'Business name must be at least 2 characters long.';
  }

  // 2. Owner or Contact Person
  if (!data.ownerName.trim()) {
    errors.ownerName = 'Owner or primary contact name is required.';
  }

  // 3. Category
  if (!data.category.trim()) {
    errors.category = 'Please select a business category.';
  }

  // 4. Phone
  if (!data.phone.trim()) {
    errors.phone = 'Business phone number is required.';
  } else if (!isValidPhone(data.phone)) {
    errors.phone = 'Please enter a valid phone number (e.g., +1 800 555 0199).';
  }

  // 5. Email
  if (!data.email.trim()) {
    errors.email = 'Business email address is required.';
  } else if (!isValidEmail(data.email)) {
    errors.email = 'Please enter a valid email address (e.g., info@company.com).';
  }

  // 6. Website (MANDATORY for Business)
  if (!data.website.trim()) {
    errors.website = 'Business website is mandatory for Business QR codes.';
  } else {
    const normalized = normalizeUrl(data.website);
    if (!isValidWebUrl(normalized)) {
      errors.website = 'Please enter a valid business URL with http or https protocol (e.g., company.com).';
    } else {
      normalizedData.website = normalized;
    }
  }

  // 7. Business Address
  if (!data.address.trim()) {
    errors.address = 'Business address is required.';
  }

  // 8. Description (Optional)
  if (data.description && data.description.length > 500) {
    errors.description = 'Description must not exceed 500 characters.';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    normalizedData,
  };
}
