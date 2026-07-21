/**
 * Validation & Normalization for Chat-based QR creation
 */

export interface ValidationResult<T = string> {
  isValid: boolean;
  normalized: T;
  error?: string;
  suggestion?: string;
}

const COMMON_EMAIL_TYPOS: Record<string, string> = {
  'gmial.com': 'gmail.com',
  'gamil.com': 'gmail.com',
  'gmai.com': 'gmail.com',
  'gmeil.com': 'gmail.com',
  'gnail.com': 'gmail.com',
  'gmaill.com': 'gmail.com',
  'yaho.com': 'yahoo.com',
  'yahoocom': 'yahoo.com',
  'yahooo.com': 'yahoo.com',
  'hotmial.com': 'hotmail.com',
  'hotmai.com': 'hotmail.com',
  'outlok.com': 'outlook.com',
  'icoud.com': 'icloud.com',
};

/**
 * Validates and normalizes phone numbers
 */
export function validateChatPhone(phone: string): ValidationResult {
  if (!phone || !phone.trim()) {
    return { isValid: false, normalized: '', error: 'Phone number is required.' };
  }

  const raw = phone.trim();
  // Strip spaces, dashes, parentheses, dots
  const cleaned = raw.replace(/[^\d+]/g, '');
  const digitsOnly = cleaned.replace(/\D/g, '');

  if (digitsOnly.length < 7) {
    return {
      isValid: false,
      normalized: raw,
      error: 'Phone number must contain at least 7 digits.',
    };
  }

  return {
    isValid: true,
    normalized: cleaned,
  };
}

/**
 * Validates and normalizes email addresses, detecting domain typos
 */
export function validateChatEmail(email: string): ValidationResult {
  if (!email || !email.trim()) {
    return { isValid: false, normalized: '', error: 'Email address is required.' };
  }

  const raw = email.trim().toLowerCase();
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!emailRegex.test(raw)) {
    return {
      isValid: false,
      normalized: raw,
      error: 'Invalid email address format.',
    };
  }

  // Check domain typos
  const parts = raw.split('@');
  if (parts.length === 2) {
    const domain = parts[1];
    if (COMMON_EMAIL_TYPOS[domain]) {
      const suggestedDomain = COMMON_EMAIL_TYPOS[domain];
      const suggestedEmail = `${parts[0]}@${suggestedDomain}`;
      return {
        isValid: true,
        normalized: raw,
        suggestion: suggestedEmail,
      };
    }
  }

  return {
    isValid: true,
    normalized: raw,
  };
}

/**
 * Validates and normalizes website URL
 */
export function validateChatWebsite(url: string): ValidationResult {
  if (!url || !url.trim()) {
    return { isValid: false, normalized: '', error: 'Website URL is required.' };
  }

  let cleaned = url.trim().toLowerCase();

  // If user says "none", "no", "xaina", "skip", handle as empty
  if (['none', 'no', 'xaina', 'chaina', 'skip', 'n/a'].includes(cleaned)) {
    return { isValid: false, normalized: '', error: 'No website provided' };
  }

  if (!cleaned.startsWith('http://') && !cleaned.startsWith('https://')) {
    cleaned = `https://${cleaned}`;
  }

  try {
    const parsed = new URL(cleaned);
    if (!parsed.hostname || !parsed.hostname.includes('.')) {
      return {
        isValid: false,
        normalized: url,
        error: 'Website URL must contain a valid domain name (e.g. example.com).',
      };
    }
    return {
      isValid: true,
      normalized: cleaned,
    };
  } catch {
    return {
      isValid: false,
      normalized: url,
      error: 'Invalid website URL syntax.',
    };
  }
}
