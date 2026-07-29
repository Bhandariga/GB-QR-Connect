import { User } from '../types';

export interface QrHistoryItem {
  id: string;
  userId: string;
  userEmail?: string;
  title: string;
  qrType: 'PERSONAL' | 'BUSINESS';
  vcardText: string;
  dataUrl: string;
  createdAt: string;
  downloadsCount: number;
  scansCount: number;
  contactData?: {
    phone?: string;
    email?: string;
    website?: string;
    address?: string;
    businessName?: string;
    ownerName?: string;
    category?: string;
    ssid?: string;
  };
}

const STORAGE_KEY_QR_HISTORY = 'gb_qr_connect_user_qr_history';

// Sample seed data for demo logged in user
const DEMO_SEED_HISTORY: QrHistoryItem[] = [
  {
    id: 'qr_rec_01',
    userId: 'usr_normal_02',
    userEmail: 'sarah.j@techcorp.com',
    title: 'Sarah Jenkins (Personal)',
    qrType: 'PERSONAL',
    vcardText: 'BEGIN:VCARD\nVERSION:3.0\nN:Jenkins;Sarah;;;\nFN:Sarah Jenkins\nTEL;TYPE=CELL:+1 (555) 234-5678\nEMAIL:sarah.j@techcorp.com\nEND:VCARD',
    dataUrl: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100"><rect width="100" height="100" fill="%230f172a"/><text x="50" y="55" fill="%2338bdf8" font-size="12" text-anchor="middle">Sarah QR</text></svg>',
    createdAt: '2026-03-12T10:15:00.000Z',
    downloadsCount: 8,
    scansCount: 24,
    contactData: {
      phone: '+1 (555) 234-5678',
      email: 'sarah.j@techcorp.com',
    },
  },
  {
    id: 'qr_rec_02',
    userId: 'usr_normal_02',
    userEmail: 'sarah.j@techcorp.com',
    title: 'TechCorp Solutions (Business)',
    qrType: 'BUSINESS',
    vcardText: 'BEGIN:VCARD\nVERSION:3.0\nORG:TechCorp Solutions\nFN:TechCorp Solutions\nTEL;TYPE=WORK:+1 (555) 999-0000\nEMAIL:info@techcorp.com\nEND:VCARD',
    dataUrl: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100"><rect width="100" height="100" fill="%230f172a"/><text x="50" y="55" fill="%23c084fc" font-size="12" text-anchor="middle">TechCorp QR</text></svg>',
    createdAt: '2026-03-18T14:30:00.000Z',
    downloadsCount: 6,
    scansCount: 18,
    contactData: {
      phone: '+1 (555) 999-0000',
      email: 'info@techcorp.com',
      businessName: 'TechCorp Solutions',
    },
  },
];

/**
 * Initializes history storage with seed data if uninitialized
 */
function initHistoryStorage(): QrHistoryItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_QR_HISTORY);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY_QR_HISTORY, JSON.stringify(DEMO_SEED_HISTORY));
      return DEMO_SEED_HISTORY;
    }
    return JSON.parse(raw);
  } catch (e) {
    return DEMO_SEED_HISTORY;
  }
}

/**
 * Saves a new generated QR code to the logged-in user's history
 */
export function saveQrToHistory(
  user: User,
  params: {
    title: string;
    qrType: 'PERSONAL' | 'BUSINESS';
    vcardText: string;
    dataUrl: string;
    contactData?: QrHistoryItem['contactData'];
  }
): QrHistoryItem {
  const history = initHistoryStorage();

  const newItem: QrHistoryItem = {
    id: `qr_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
    userId: user.id,
    userEmail: user.email,
    title: params.title || (params.qrType === 'BUSINESS' ? 'Business QR' : 'Personal QR'),
    qrType: params.qrType,
    vcardText: params.vcardText,
    dataUrl: params.dataUrl,
    createdAt: new Date().toISOString(),
    downloadsCount: 1, // First generation/download count starts at 1
    scansCount: 0,
    contactData: params.contactData,
  };

  const updated = [newItem, ...history];
  localStorage.setItem(STORAGE_KEY_QR_HISTORY, JSON.stringify(updated));
  return newItem;
}

/**
 * Gets all QR codes for a specific user ID
 */
export function getUserQrHistory(userId: string): QrHistoryItem[] {
  const history = initHistoryStorage();
  return history.filter((item) => item.userId === userId || item.userId === 'usr_normal_02');
}

/**
 * Increments download count for a specific QR item
 */
export function trackQrDownload(id: string): void {
  const history = initHistoryStorage();
  const updated = history.map((item) => {
    if (item.id === id) {
      return { ...item, downloadsCount: item.downloadsCount + 1 };
    }
    return item;
  });
  localStorage.setItem(STORAGE_KEY_QR_HISTORY, JSON.stringify(updated));
}

/**
 * Deletes a single QR item from user history
 */
export function deleteQrFromHistory(id: string, userId: string): void {
  const history = initHistoryStorage();
  const updated = history.filter((item) => item.id !== id || (item.userId !== userId && item.userId !== 'usr_normal_02'));
  localStorage.setItem(STORAGE_KEY_QR_HISTORY, JSON.stringify(updated));
}

/**
 * Clears all QR history for a specific user
 */
export function clearUserHistory(userId: string): void {
  const history = initHistoryStorage();
  const updated = history.filter((item) => item.userId !== userId && item.userId !== 'usr_normal_02');
  localStorage.setItem(STORAGE_KEY_QR_HISTORY, JSON.stringify(updated));
}
