/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type QrType = 'PERSONAL' | 'BUSINESS';

export interface PersonalFormData {
  fullName: string;
  phone: string;
  email: string;
  address: string;
  website: string;
  description: string;
}

export interface BusinessFormData {
  businessName: string;
  ownerName: string;
  category: string;
  phone: string;
  email: string;
  website: string;
  address: string;
  description: string;
}

export type ValidationErrors = Record<string, string>;

export interface QrOptions {
  width?: number;
  margin?: number;
  errorCorrectionLevel?: 'L' | 'M' | 'Q' | 'H';
  darkColor?: string;
  lightColor?: string;
}

export interface GeneratedQrResult {
  dataUrl: string;
  vcardText: string;
  qrType: QrType;
  title: string;
  generatedAt: string;
}

// Future database entity types for Phase 2, 3, 4 architecture readiness
export interface User {
  id: string;
  name: string;
  email: string;
  username?: string;
  phone?: string;
  country?: string;
  city?: string;
  location?: string;
  role: 'USER' | 'ADMIN';
  isActive: boolean;
  createdAt: string;
  lastLoginAt?: string;
  mustChangePassword?: boolean;
}

export interface FormSubmissionRecord {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  userPhone?: string;
  location?: string;
  formType: string;
  formData: Record<string, any>;
  submittedAt: string;
  status: 'COMPLETED' | 'PENDING' | 'REJECTED';
  ipAddress?: string;
  deviceInfo?: string;
}

export interface QrCodeRecord {
  id: string;
  slug: string;
  type: QrType | string;
  userName?: string;
  userEmail?: string;
  fullName?: string;
  businessName?: string;
  ownerName?: string;
  category?: string;
  phone: string;
  contactEmail: string;
  address?: string;
  website?: string;
  description?: string;
  qrContent?: string;
  isActive: boolean;
  downloadCount: number;
  userId?: string;
  createdAt: string;
  deviceInfo?: string;
  ipAddress?: string;
}

export interface QrScanRecord {
  id: string;
  qrCodeId: string;
  userAgent: string;
  referrer: string;
  createdAt: string;
}

export interface AuditLog {
  id: string;
  adminId: string;
  adminName: string;
  action: string;
  targetResource: string;
  ipAddress: string;
  timestamp: string;
  status: 'SUCCESS' | 'BLOCKED' | 'FAILED';
}

export interface AuthSession {
  user: User | null;
  isAuthenticated: boolean;
  isAdmin: boolean;
}

export type QrTypeDraft = 'PERSONAL' | 'BUSINESS' | 'WEBSITE' | 'WIFI' | 'SOCIAL';

export interface QrDraft {
  type?: QrTypeDraft;
  fullName?: string;
  businessName?: string;
  ownerName?: string;
  category?: string;
  phone?: string;
  email?: string;
  website?: string;
  address?: string;
  description?: string;
  ssid?: string;
  password?: string;
  encryption?: 'WPA' | 'WEP' | 'nopass';
  socialPlatform?: string;
  url?: string;
  suggestedEmailCorrection?: string;
  status?: 'COLLECTING' | 'CONFIRMING' | 'GENERATED';
  generatedResult?: {
    dataUrl: string;
    vcardText?: string;
    title: string;
    subtitle?: string;
    qrType: string;
    contactData?: any;
    id?: string;
  };
}

export type AssistantIntent =
  | 'GREETING'
  | 'APPRECIATION'
  | 'GENERAL_QUESTION'
  | 'CREATE_PERSONAL_QR'
  | 'CREATE_BUSINESS_QR'
  | 'CREATE_WEBSITE_QR'
  | 'CREATE_WIFI_QR'
  | 'CREATE_SOCIAL_QR'
  | 'DOWNLOAD_QR'
  | 'EDIT_QR'
  | 'SCAN_HELP'
  | 'ACCOUNT_HELP'
  | 'ANALYTICS_HELP'
  | 'SUPPORT_REQUEST'
  | 'CANCEL_ACTION'
  | 'CONFIRM_ACTION'
  | 'UNKNOWN_INTENT';

export interface AssistantDecision {
  detectedLanguage: 'en' | 'ne' | 'romanized-ne' | 'mixed';
  intent: AssistantIntent;
  confidence: number;
  reply: string;
  qrAction: 'NONE' | 'START' | 'COLLECT_FIELD' | 'UPDATE_FIELD' | 'CONFIRM' | 'GENERATE' | 'CANCEL';
  extractedFields: Partial<QrDraft>;
  missingFields: string[];
  suggestedCorrection?: {
    field: string;
    original: string;
    suggested: string;
  };
}

export type AiMessageRole = 'USER' | 'ASSISTANT' | 'SYSTEM';

export interface AiMessage {
  id: string;
  conversationId?: string;
  role: AiMessageRole;
  content: string;
  timestamp: string;
  feedback?: 'HELPFUL' | 'NOT_HELPFUL';
  suggestedAction?: {
    label: string;
    path: string;
  };
  intent?: AssistantIntent;
  detectedLanguage?: string;
  qrAction?: string;
  draft?: QrDraft;
  qrResult?: {
    dataUrl: string;
    vcardText?: string;
    title: string;
    subtitle?: string;
    qrType: string;
    contactData?: any;
  };
  suggestedReplies?: string[];
}

export interface AiConversation {
  id: string;
  userId?: string;
  title: string;
  isArchived?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AiChatRequest {
  message: string;
  conversationId?: string;
  history?: { role: AiMessageRole; content: string }[];
  context?: {
    userId?: string;
    userName?: string;
    userRole?: string;
    currentPath?: string;
  };
}

export interface AiChatResponse {
  success: boolean;
  reply: string;
  intent?: AssistantIntent;
  detectedLanguage?: string;
  qrAction?: string;
  draft?: QrDraft;
  qrResult?: {
    dataUrl: string;
    vcardText?: string;
    title: string;
    subtitle?: string;
    qrType: string;
    contactData?: any;
  };
  suggestedQuestions?: string[];
  suggestedReplies?: string[];
  suggestedAction?: {
    label: string;
    path: string;
  };
  error?: string;
}

export interface AiUsageStats {
  totalSessions: number;
  totalMessages: number;
  helpfulCount: number;
  unhelpfulCount: number;
  escalationCount: number;
}

