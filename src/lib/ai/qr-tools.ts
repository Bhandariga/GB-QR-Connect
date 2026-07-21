import { QrDraft, User } from '../../types';
import { generatePersonalVCard, generateBusinessVCard } from '../vcard';
import { generateQrDataUrl } from '../qr';
import { validateChatPhone, validateChatEmail, validateChatWebsite } from '../validation/qr-chat';

export interface QrGenerationToolResult {
  success: boolean;
  error?: string;
  result?: {
    dataUrl: string;
    vcardText?: string;
    title: string;
    subtitle?: string;
    qrType: string;
    contactData?: any;
  };
}

/**
 * Server/Client Tool to execute secure QR Code generation from a conversation draft
 */
export async function executeQrGenerationTool(
  draft: QrDraft,
  currentUser?: User | null
): Promise<QrGenerationToolResult> {
  try {
    const type = draft.type || 'PERSONAL';

    if (type === 'PERSONAL') {
      if (!draft.fullName?.trim()) {
        return { success: false, error: 'Full Name is required for Personal QR.' };
      }

      const phoneVal = validateChatPhone(draft.phone || '');
      if (!phoneVal.isValid) {
        return { success: false, error: phoneVal.error || 'Valid Phone number required.' };
      }

      const emailVal = validateChatEmail(draft.email || '');
      if (!emailVal.isValid) {
        return { success: false, error: emailVal.error || 'Valid Email address required.' };
      }

      let websiteClean = '';
      if (draft.website && draft.website.trim()) {
        const webVal = validateChatWebsite(draft.website);
        if (webVal.isValid) {
          websiteClean = webVal.normalized;
        }
      }

      const personalData = {
        fullName: draft.fullName.trim(),
        phone: phoneVal.normalized,
        email: emailVal.normalized,
        address: draft.address?.trim() || '',
        website: websiteClean,
        description: draft.description?.trim() || '',
      };

      const vcardText = generatePersonalVCard(personalData);
      const dataUrl = await generateQrDataUrl(vcardText, {
        width: 1024,
        margin: 4,
        errorCorrectionLevel: 'M',
        darkColor: '#000000',
        lightColor: '#ffffff',
      });

      return {
        success: true,
        result: {
          dataUrl,
          vcardText,
          title: personalData.fullName,
          subtitle: `${personalData.phone} • ${personalData.email}`,
          qrType: 'PERSONAL',
          contactData: personalData,
        },
      };
    }

    if (type === 'BUSINESS') {
      if (!draft.businessName?.trim()) {
        return { success: false, error: 'Business Name is required.' };
      }

      if (!draft.ownerName?.trim()) {
        return { success: false, error: 'Owner or Contact Person name is required.' };
      }

      if (!draft.category?.trim()) {
        return { success: false, error: 'Business Category is required.' };
      }

      const phoneVal = validateChatPhone(draft.phone || '');
      if (!phoneVal.isValid) {
        return { success: false, error: phoneVal.error || 'Valid Business Phone required.' };
      }

      const emailVal = validateChatEmail(draft.email || '');
      if (!emailVal.isValid) {
        return { success: false, error: emailVal.error || 'Valid Business Email required.' };
      }

      const webVal = validateChatWebsite(draft.website || '');
      if (!webVal.isValid) {
        return {
          success: false,
          error:
            'Business Website URL is mandatory for Business QR codes. Please provide a valid website.',
        };
      }

      const businessData = {
        businessName: draft.businessName.trim(),
        ownerName: draft.ownerName.trim(),
        category: draft.category.trim(),
        phone: phoneVal.normalized,
        email: emailVal.normalized,
        website: webVal.normalized,
        address: draft.address?.trim() || '',
        description: draft.description?.trim() || '',
      };

      const vcardText = generateBusinessVCard(businessData);
      const dataUrl = await generateQrDataUrl(vcardText, {
        width: 1024,
        margin: 4,
        errorCorrectionLevel: 'M',
        darkColor: '#000000',
        lightColor: '#ffffff',
      });

      return {
        success: true,
        result: {
          dataUrl,
          vcardText,
          title: businessData.businessName,
          subtitle: `${businessData.website} • ${businessData.category}`,
          qrType: 'BUSINESS',
          contactData: businessData,
        },
      };
    }

    if (type === 'WEBSITE') {
      const urlVal = validateChatWebsite(draft.url || draft.website || '');
      if (!urlVal.isValid) {
        return { success: false, error: 'Valid website URL is required.' };
      }

      const dataUrl = await generateQrDataUrl(urlVal.normalized);
      return {
        success: true,
        result: {
          dataUrl,
          title: 'Website Link QR',
          subtitle: urlVal.normalized,
          qrType: 'WEBSITE',
          contactData: { website: urlVal.normalized },
        },
      };
    }

    if (type === 'WIFI') {
      if (!draft.ssid?.trim()) {
        return { success: false, error: 'WiFi SSID (Network Name) is required.' };
      }
      const wifiString = `WIFI:T:${draft.encryption || 'WPA'};S:${draft.ssid.trim()};P:${
        draft.password || ''
      };;`;
      const dataUrl = await generateQrDataUrl(wifiString);

      return {
        success: true,
        result: {
          dataUrl,
          title: `WiFi: ${draft.ssid}`,
          subtitle: `Security: ${draft.encryption || 'WPA'}`,
          qrType: 'WIFI',
          contactData: { ssid: draft.ssid },
        },
      };
    }

    return { success: false, error: 'Unsupported QR Type.' };
  } catch (err: any) {
    return { success: false, error: err?.message || 'QR Generation failed.' };
  }
}
