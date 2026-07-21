import { AssistantIntent, QrDraft } from '../../types';
import { detectLanguageStyle } from './language-detection';

/**
 * Recognizes the user's intent from the message content and conversation context
 */
export function recognizeIntent(
  message: string,
  currentDraft: QrDraft | null = null
): { intent: AssistantIntent; confidence: number } {
  if (!message || !message.trim()) {
    return { intent: 'UNKNOWN_INTENT', confidence: 0.1 };
  }

  const raw = message.trim();
  const lower = raw.toLowerCase();

  // 1. CONFIRMATION INTENTS (Yes / Ho / Generate / Sahi chha)
  const confirmRegex =
    /^(yes|ho|sahi|theek|ok|okay|sure|confirm|generate|sahi chha|thik cha|generate qr|banaideu|banaunihos|produce|yup|yeah|correct)$/i;
  if (confirmRegex.test(lower) || lower.includes('yes generate') || lower.includes('detail sahi')) {
    if (currentDraft && currentDraft.status === 'CONFIRMING') {
      return { intent: 'CONFIRM_ACTION', confidence: 0.98 };
    }
  }

  // 2. CANCELLATION / RESET INTENTS
  const cancelRegex =
    /^(cancel|cancel gara|stop|reset|start again|start over|feri suru|nabaanaus|abort|clear)$/i;
  if (
    cancelRegex.test(lower) ||
    lower.includes('cancel gara') ||
    lower.includes('feri suru garam') ||
    lower.includes('start again')
  ) {
    return { intent: 'CANCEL_ACTION', confidence: 0.95 };
  }

  // 3. APPRECIATION / COMPLIMENT INTENTS
  const appreciationRegex =
    /(i\s+(lyk|like)\s+u|i\s+like\s+you|the\s+like\s+you|man\s+parcha|ramro\s+lagyo|you\s+are\s+good|nice\s+bot|great\s+bot|love\s+you|dhanyabad|thank\s+you|thanks)/i;
  if (appreciationRegex.test(lower)) {
    return { intent: 'APPRECIATION', confidence: 0.95 };
  }

  // 4. GREETING INTENTS
  const greetingRegex =
    /^(hi|hello|hey|namaste|namaskar|good\s+morning|good\s+evening|sanchai|k\s+chha|k\s+xa|hola)$/i;
  if (greetingRegex.test(lower)) {
    return { intent: 'GREETING', confidence: 0.95 };
  }

  // 5. BUSINESS QR CREATION INTENTS (with typo tolerance)
  const businessKeywords = [
    'business',
    'busines',
    'buisness',
    'company',
    'organization',
    'store',
    'shop',
    'vyapar',
  ];
  const containsBusiness = businessKeywords.some((kw) => lower.includes(kw));

  if (
    containsBusiness &&
    (lower.includes('qr') ||
      lower.includes('code') ||
      lower.includes('banaideu') ||
      lower.includes('banauna') ||
      lower.includes('chaiyo') ||
      lower.includes('make') ||
      lower.includes('create'))
  ) {
    return { intent: 'CREATE_BUSINESS_QR', confidence: 0.95 };
  }

  // 6. PERSONAL QR CREATION INTENTS (with typo tolerance)
  const personalKeywords = [
    'personal',
    'persnal',
    'contact',
    'vcard',
    'mero qr',
    'my qr',
    'quar code',
    'qr crat',
  ];
  const containsPersonal = personalKeywords.some((kw) => lower.includes(kw));

  if (
    containsPersonal ||
    lower.includes('mero contact ko qr') ||
    lower.includes('qr banaideu') ||
    lower.includes('malai euta qr chaiyo') ||
    lower.includes('qr generate garna sakina') ||
    lower.includes('make qr for me')
  ) {
    return { intent: 'CREATE_PERSONAL_QR', confidence: 0.9 };
  }

  // 7. WEBSITE / LINK QR INTENTS
  if (
    lower.includes('website') ||
    lower.includes('websit') ||
    lower.includes('url') ||
    lower.includes('link')
  ) {
    if (lower.includes('qr') || lower.includes('code') || lower.includes('bana')) {
      return { intent: 'CREATE_WEBSITE_QR', confidence: 0.92 };
    }
  }

  // 8. WIFI QR INTENTS
  if (lower.includes('wifi') || lower.includes('wi-fi') || lower.includes('network')) {
    return { intent: 'CREATE_WIFI_QR', confidence: 0.92 };
  }

  // 9. SOCIAL MEDIA QR INTENTS
  if (
    lower.includes('social') ||
    lower.includes('instagram') ||
    lower.includes('insta') ||
    lower.includes('facebook') ||
    lower.includes('linkedin') ||
    lower.includes('tiktok')
  ) {
    return { intent: 'CREATE_SOCIAL_QR', confidence: 0.9 };
  }

  // 10. EDIT / FIELD UPDATE INTENTS
  if (
    currentDraft &&
    currentDraft.status === 'COLLECTING' &&
    (lower.includes('change') ||
      lower.includes('update') ||
      lower.includes('galat') ||
      lower.includes('wrong') ||
      lower.includes('xaina') ||
      lower.includes('skip') ||
      lower.includes('nahal') ||
      lower.includes('paxi'))
  ) {
    return { intent: 'EDIT_QR', confidence: 0.88 };
  }

  // 11. DOWNLOAD & ANALYTICS HELP
  if (lower.includes('download') || lower.includes('dowload') || lower.includes('vcard')) {
    return { intent: 'DOWNLOAD_QR', confidence: 0.9 };
  }

  if (lower.includes('scan') || lower.includes('analytics') || lower.includes('stats')) {
    return { intent: 'ANALYTICS_HELP', confidence: 0.9 };
  }

  // Default fallback
  return { intent: 'GENERAL_QUESTION', confidence: 0.6 };
}
