/**
 * AI Assistant Security & Privacy Helper Engine
 */

// In-memory rate limiting map: ipOrUserKey -> timestamps array
const rateLimitMap = new Map<string, number[]>();

const RATE_LIMIT_WINDOW_MS = 60 * 1000; // 1 minute
const MAX_REQUESTS_PER_WINDOW = 12; // max 12 AI messages per minute per key

/**
 * Checks rate limits per key (IP address or user ID)
 */
export function checkAiRateLimit(key: string): { allowed: boolean; remaining: number; retryAfterSec?: number } {
  const now = Date.now();
  const timestamps = rateLimitMap.get(key) || [];
  
  // Filter out timestamps older than window
  const validTimestamps = timestamps.filter((t) => now - t < RATE_LIMIT_WINDOW_MS);

  if (validTimestamps.length >= MAX_REQUESTS_PER_WINDOW) {
    const oldest = validTimestamps[0];
    const retryAfterSec = Math.ceil((oldest + RATE_LIMIT_WINDOW_MS - now) / 1000);
    return { allowed: false, remaining: 0, retryAfterSec };
  }

  validTimestamps.push(now);
  rateLimitMap.set(key, validTimestamps);
  return { allowed: true, remaining: MAX_REQUESTS_PER_WINDOW - validTimestamps.length };
}

/**
 * Sanitizes user input before sending to Gemini API
 * Strips dangerous control characters and excessive length
 */
export function sanitizePrompt(input: string): string {
  if (!input) return '';
  let sanitized = input.trim().replace(/[\x00-\x08\x0B\x0C\x0E-\x1F]/g, '');
  if (sanitized.length > 2000) {
    sanitized = sanitized.substring(0, 2000) + '... [truncated]';
  }
  return sanitized;
}

/**
 * Scrubs sensitive data (passwords, tokens, API keys) from prompts or context
 */
export function scrubSensitiveData(text: string): string {
  if (!text) return '';
  return text
    .replace(/(password|pass|hash|secret|token|apikey|key)=['"][^'"]+['"]/gi, '$1=[REDACTED]')
    .replace(/\b[A-Za-z0-9-_]{32,}\b/g, '[TOKEN_REDACTED]')
    .replace(/Ganesh#\d+/g, '[PASSWORD_REDACTED]');
}
