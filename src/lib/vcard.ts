import { PersonalFormData, BusinessFormData } from '../types';

/**
 * Escapes reserved characters for vCard syntax
 */
function escapeVCardValue(value: string): string {
  if (!value) return '';
  return value
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .replace(/\n/g, '\\n');
}

/**
 * Generates a clean vCard 3.0 string for Personal QR
 */
export function generatePersonalVCard(data: PersonalFormData): string {
  const lines: string[] = ['BEGIN:VCARD', 'VERSION:3.0'];

  if (data.fullName.trim()) {
    lines.push(`FN:${escapeVCardValue(data.fullName.trim())}`);
    lines.push(`N:${escapeVCardValue(data.fullName.trim())};;;;`);
  }

  if (data.phone.trim()) {
    lines.push(`TEL;TYPE=CELL:${escapeVCardValue(data.phone.trim())}`);
  }

  if (data.email.trim()) {
    lines.push(`EMAIL;TYPE=INTERNET:${escapeVCardValue(data.email.trim())}`);
  }

  if (data.address.trim()) {
    lines.push(`ADR;TYPE=HOME:;;${escapeVCardValue(data.address.trim())};;;;`);
  }

  if (data.website.trim()) {
    lines.push(`URL:${data.website.trim()}`);
  }

  if (data.description.trim()) {
    lines.push(`NOTE:${escapeVCardValue(data.description.trim())}`);
  }

  lines.push('END:VCARD');
  return lines.join('\r\n');
}

/**
 * Generates a clean vCard 3.0 string for Business QR
 */
export function generateBusinessVCard(data: BusinessFormData): string {
  const lines: string[] = ['BEGIN:VCARD', 'VERSION:3.0'];

  if (data.businessName.trim()) {
    lines.push(`ORG:${escapeVCardValue(data.businessName.trim())}`);
  }

  if (data.ownerName.trim()) {
    lines.push(`FN:${escapeVCardValue(data.ownerName.trim())}`);
    lines.push(`N:${escapeVCardValue(data.ownerName.trim())};;;;`);
  } else if (data.businessName.trim()) {
    lines.push(`FN:${escapeVCardValue(data.businessName.trim())}`);
  }

  if (data.category.trim()) {
    lines.push(`TITLE:${escapeVCardValue(data.category.trim())}`);
  }

  if (data.phone.trim()) {
    lines.push(`TEL;TYPE=WORK,VOICE:${escapeVCardValue(data.phone.trim())}`);
  }

  if (data.email.trim()) {
    lines.push(`EMAIL;TYPE=WORK,INTERNET:${escapeVCardValue(data.email.trim())}`);
  }

  if (data.website.trim()) {
    lines.push(`URL:${data.website.trim()}`);
  }

  if (data.address.trim()) {
    lines.push(`ADR;TYPE=WORK:;;${escapeVCardValue(data.address.trim())};;;;`);
  }

  if (data.description.trim()) {
    lines.push(`NOTE:${escapeVCardValue(data.description.trim())}`);
  }

  lines.push('END:VCARD');
  return lines.join('\r\n');
}
