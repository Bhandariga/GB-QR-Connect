import { User, FormSubmissionRecord, QrCodeRecord } from '../types';
import { getAllRegisteredUsers } from './auth';

const STORAGE_KEY_FORM_SUBMISSIONS = 'gb_qr_connect_form_submissions';
const STORAGE_KEY_QR_RECORDS = 'gb_qr_connect_qr_records';

// Initial seed form submissions for realistic dashboard telemetry
const SEED_FORM_SUBMISSIONS: FormSubmissionRecord[] = [
  {
    id: 'sub_101',
    userId: 'usr_normal_02',
    userName: 'Sarah Jenkins',
    userEmail: 'sarah.j@techcorp.com',
    userPhone: '+1 (555) 234-5678',
    location: 'San Francisco, USA',
    formType: 'Personal Contact Card',
    formData: {
      fullName: 'Sarah Jenkins',
      phone: '+1 (555) 234-5678',
      email: 'sarah.j@techcorp.com',
      address: '742 Market St, San Francisco, CA',
      website: 'https://sarahjenkins.dev',
      description: 'Lead Solutions Architect & Cloud Strategist',
    },
    submittedAt: '2026-03-12T10:14:22.000Z',
    status: 'COMPLETED',
    ipAddress: '192.168.1.45',
    deviceInfo: 'Chrome 122.0 / macOS Sonoma',
  },
  {
    id: 'sub_102',
    userId: 'usr_normal_02',
    userName: 'Sarah Jenkins',
    userEmail: 'sarah.j@techcorp.com',
    userPhone: '+1 (555) 999-0000',
    location: 'San Francisco, USA',
    formType: 'Business Connect Card',
    formData: {
      businessName: 'TechCorp Solutions',
      ownerName: 'Sarah Jenkins',
      category: 'Technology & Cloud',
      phone: '+1 (555) 999-0000',
      email: 'info@techcorp.com',
      website: 'https://techcorp.com',
      address: '100 Technology Way, San Francisco, CA',
      description: 'Enterprise AI & Cloud Infrastructure Services',
    },
    submittedAt: '2026-03-18T14:29:10.000Z',
    status: 'COMPLETED',
    ipAddress: '192.168.1.45',
    deviceInfo: 'Chrome 122.0 / macOS Sonoma',
  },
  {
    id: 'sub_103',
    userId: 'usr_normal_03',
    userName: 'Marcus Vance',
    userEmail: 'marcus@vancecreative.design',
    userPhone: '+1 (555) 876-5432',
    location: 'London, UK',
    formType: 'Personal Contact Card',
    formData: {
      fullName: 'Marcus Vance',
      phone: '+1 (555) 876-5432',
      email: 'marcus@vancecreative.design',
      address: '12 Design Quarter, Soho, London',
      website: 'https://vancecreative.design',
      description: 'Creative Director & Brand Designer',
    },
    submittedAt: '2026-04-05T09:30:15.000Z',
    status: 'COMPLETED',
    ipAddress: '86.14.92.11',
    deviceInfo: 'Safari 17.2 / macOS Sonoma',
  },
  {
    id: 'sub_104',
    userId: 'usr_normal_04',
    userName: 'Elena Rostova',
    userEmail: 'elena@apexdynamics.io',
    userPhone: '+1 (800) 555-0199',
    location: 'Berlin, Germany',
    formType: 'Business Connect Card',
    formData: {
      businessName: 'Apex Dynamics Global',
      ownerName: 'Elena Rostova',
      category: 'Consulting & Growth',
      phone: '+1 (800) 555-0199',
      email: 'contact@apexdynamics.io',
      website: 'https://apexdynamics.io',
      address: 'Friedrichstraße 45, Berlin',
      description: 'Strategic Growth Operations & Venture Building',
    },
    submittedAt: '2026-05-10T15:28:44.000Z',
    status: 'COMPLETED',
    ipAddress: '185.220.101.5',
    deviceInfo: 'Firefox 123.0 / Windows 11',
  },
];

// Initial seed QR codes for telemetry
const SEED_QR_RECORDS: QrCodeRecord[] = [
  {
    id: 'qr_rec_101',
    slug: 'gb-personal-sarah-jenkins',
    type: 'PERSONAL',
    userId: 'usr_normal_02',
    userName: 'Sarah Jenkins',
    userEmail: 'sarah.j@techcorp.com',
    fullName: 'Sarah Jenkins',
    phone: '+1 (555) 234-5678',
    contactEmail: 'sarah.j@techcorp.com',
    address: '742 Market St, San Francisco, CA',
    website: 'https://sarahjenkins.dev',
    description: 'Lead Solutions Architect & Cloud Strategist',
    qrContent: 'BEGIN:VCARD\nVERSION:3.0\nN:Jenkins;Sarah;;;\nFN:Sarah Jenkins\nTEL;TYPE=CELL:+1 (555) 234-5678\nEMAIL:sarah.j@techcorp.com\nEND:VCARD',
    isActive: true,
    downloadCount: 12,
    createdAt: '2026-03-12T10:15:00.000Z',
    deviceInfo: 'Chrome 122.0 / macOS Sonoma',
    ipAddress: '192.168.1.45',
  },
  {
    id: 'qr_rec_102',
    slug: 'gb-business-techcorp-solutions',
    type: 'BUSINESS',
    userId: 'usr_normal_02',
    userName: 'Sarah Jenkins',
    userEmail: 'sarah.j@techcorp.com',
    businessName: 'TechCorp Solutions',
    ownerName: 'Sarah Jenkins',
    category: 'Technology & Cloud',
    phone: '+1 (555) 999-0000',
    contactEmail: 'info@techcorp.com',
    address: '100 Technology Way, San Francisco, CA',
    website: 'https://techcorp.com',
    description: 'Enterprise AI & Cloud Infrastructure Services',
    qrContent: 'BEGIN:VCARD\nVERSION:3.0\nORG:TechCorp Solutions\nFN:TechCorp Solutions\nTEL;TYPE=WORK:+1 (555) 999-0000\nEMAIL:info@techcorp.com\nEND:VCARD',
    isActive: true,
    downloadCount: 24,
    createdAt: '2026-03-18T14:30:00.000Z',
    deviceInfo: 'Chrome 122.0 / macOS Sonoma',
    ipAddress: '192.168.1.45',
  },
  {
    id: 'qr_rec_103',
    slug: 'gb-personal-marcus-vance',
    type: 'PERSONAL',
    userId: 'usr_normal_03',
    userName: 'Marcus Vance',
    userEmail: 'marcus@vancecreative.design',
    fullName: 'Marcus Vance',
    phone: '+1 (555) 876-5432',
    contactEmail: 'marcus@vancecreative.design',
    address: '12 Design Quarter, Soho, London',
    website: 'https://vancecreative.design',
    description: 'Creative Director & Brand Designer',
    qrContent: 'BEGIN:VCARD\nVERSION:3.0\nN:Vance;Marcus;;;\nFN:Marcus Vance\nTEL;TYPE=CELL:+1 (555) 876-5432\nEMAIL:marcus@vancecreative.design\nEND:VCARD',
    isActive: true,
    downloadCount: 8,
    createdAt: '2026-04-05T09:31:00.000Z',
    deviceInfo: 'Safari 17.2 / macOS Sonoma',
    ipAddress: '86.14.92.11',
  },
  {
    id: 'qr_rec_104',
    slug: 'gb-business-apex-dynamics',
    type: 'BUSINESS',
    userId: 'usr_normal_04',
    userName: 'Elena Rostova',
    userEmail: 'elena@apexdynamics.io',
    businessName: 'Apex Dynamics Global',
    ownerName: 'Elena Rostova',
    category: 'Consulting & Growth',
    phone: '+1 (800) 555-0199',
    contactEmail: 'contact@apexdynamics.io',
    address: 'Friedrichstraße 45, Berlin',
    website: 'https://apexdynamics.io',
    description: 'Strategic Growth Operations & Venture Building',
    qrContent: 'BEGIN:VCARD\nVERSION:3.0\nORG:Apex Dynamics Global\nFN:Apex Dynamics Global\nTEL;TYPE=WORK:+1 (800) 555-0199\nEMAIL:contact@apexdynamics.io\nEND:VCARD',
    isActive: false,
    downloadCount: 15,
    createdAt: '2026-05-10T15:30:00.000Z',
    deviceInfo: 'Firefox 123.0 / Windows 11',
    ipAddress: '185.220.101.5',
  },
];

/**
 * Get all form submissions from persistent store
 */
export function getAllFormSubmissions(): FormSubmissionRecord[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_FORM_SUBMISSIONS);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY_FORM_SUBMISSIONS, JSON.stringify(SEED_FORM_SUBMISSIONS));
      return SEED_FORM_SUBMISSIONS;
    }
    return JSON.parse(raw);
  } catch (e) {
    return SEED_FORM_SUBMISSIONS;
  }
}

/**
 * Record a new form submission event
 */
export function trackFormSubmission(params: {
  user: User;
  formType: string;
  formData: Record<string, any>;
  location?: string;
  status?: 'COMPLETED' | 'PENDING' | 'REJECTED';
}): FormSubmissionRecord {
  const current = getAllFormSubmissions();

  const newRecord: FormSubmissionRecord = {
    id: `sub_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
    userId: params.user.id,
    userName: params.user.name,
    userEmail: params.user.email,
    userPhone: params.formData.phone || params.user.phone || '',
    location: params.location || params.user.location || params.user.city || 'Web App Client',
    formType: params.formType,
    formData: params.formData,
    submittedAt: new Date().toISOString(),
    status: params.status || 'COMPLETED',
    ipAddress: '127.0.0.1 (Web Local Session)',
    deviceInfo: typeof navigator !== 'undefined' ? `${navigator.userAgent.slice(0, 45)}...` : 'Client Browser',
  };

  const updated = [newRecord, ...current];
  try {
    localStorage.setItem(STORAGE_KEY_FORM_SUBMISSIONS, JSON.stringify(updated));
  } catch (e) {
    console.error('Failed to save form submission tracking:', e);
  }
  return newRecord;
}

/**
 * Get all QR code records from tracking store
 */
export function getAllQrRecords(): QrCodeRecord[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_QR_RECORDS);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY_QR_RECORDS, JSON.stringify(SEED_QR_RECORDS));
      return SEED_QR_RECORDS;
    }
    return JSON.parse(raw);
  } catch (e) {
    return SEED_QR_RECORDS;
  }
}

/**
 * Record a new QR code generation event
 */
export function trackQrGeneration(params: {
  user: User;
  qrType: 'PERSONAL' | 'BUSINESS' | string;
  slug?: string;
  fullName?: string;
  businessName?: string;
  ownerName?: string;
  category?: string;
  phone: string;
  contactEmail: string;
  address?: string;
  website?: string;
  description?: string;
  qrContent: string;
}): QrCodeRecord {
  const current = getAllQrRecords();

  const newRecord: QrCodeRecord = {
    id: `qr_rec_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
    slug: params.slug || `gb-${params.qrType.toLowerCase()}-${Date.now().toString(36)}`,
    type: params.qrType,
    userId: params.user.id,
    userName: params.user.name,
    userEmail: params.user.email,
    fullName: params.fullName,
    businessName: params.businessName,
    ownerName: params.ownerName,
    category: params.category,
    phone: params.phone,
    contactEmail: params.contactEmail,
    address: params.address,
    website: params.website,
    description: params.description,
    qrContent: params.qrContent,
    isActive: true,
    downloadCount: 1,
    createdAt: new Date().toISOString(),
    deviceInfo: typeof navigator !== 'undefined' ? `${navigator.userAgent.slice(0, 45)}...` : 'Web Browser',
    ipAddress: '127.0.0.1 (Authenticated Client)',
  };

  const updated = [newRecord, ...current];
  try {
    localStorage.setItem(STORAGE_KEY_QR_RECORDS, JSON.stringify(updated));
  } catch (e) {
    console.error('Failed to track QR code generation:', e);
  }
  return newRecord;
}

/**
 * Increments download counter for a QR code record
 */
export function incrementQrRecordDownload(qrId: string): void {
  const current = getAllQrRecords();
  const updated = current.map((item) => {
    if (item.id === qrId) {
      return { ...item, downloadCount: item.downloadCount + 1 };
    }
    return item;
  });
  localStorage.setItem(STORAGE_KEY_QR_RECORDS, JSON.stringify(updated));
}

/**
 * Get detailed profile for Admin User Management View
 */
export function getUserProfileDetails(userId: string): {
  user: User | null;
  submissions: FormSubmissionRecord[];
  qrs: QrCodeRecord[];
} {
  const users = getAllRegisteredUsers();
  const targetUser = users.find((u) => u.id === userId) || null;

  const submissions = getAllFormSubmissions().filter(
    (s) => s.userId === userId || (targetUser && s.userEmail.toLowerCase() === targetUser.email.toLowerCase())
  );

  const qrs = getAllQrRecords().filter(
    (q) => q.userId === userId || (targetUser && q.userEmail?.toLowerCase() === targetUser.email.toLowerCase())
  );

  return {
    user: targetUser,
    submissions,
    qrs,
  };
}

/**
 * Calculate Overview Statistics for Admin Dashboard
 */
export function getAdminOverviewStats() {
  const users = getAllRegisteredUsers();
  const submissions = getAllFormSubmissions();
  const qrs = getAllQrRecords();

  const todayStr = new Date().toISOString().split('T')[0];
  const todaySubmissions = submissions.filter((s) => s.submittedAt.startsWith(todayStr)).length;
  const todayQrs = qrs.filter((q) => q.createdAt.startsWith(todayStr)).length;

  return {
    totalUsers: users.length,
    totalSubmissions: submissions.length,
    totalQrs: qrs.length,
    todayActivity: todaySubmissions + todayQrs,
    activeUsers: users.filter((u) => u.isActive).length,
  };
}

/**
 * Export table records as CSV download file
 */
export function exportMasterDataCSV(data: Array<Record<string, any>>, filename = 'gb_qr_connect_admin_export.csv') {
  if (!data || !data.length) return;

  const headers = Object.keys(data[0]);
  const csvRows = [
    headers.join(','),
    ...data.map((row) =>
      headers
        .map((header) => {
          const val = row[header] ?? '';
          const escaped = String(val).replace(/"/g, '""');
          return `"${escaped}"`;
        })
        .join(',')
    ),
  ];

  const blob = new Blob([csvRows.join('\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

/**
 * Export table records as JSON download file
 */
export function exportMasterDataJSON(data: any, filename = 'gb_qr_connect_admin_export.json') {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
