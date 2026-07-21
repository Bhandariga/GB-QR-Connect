import { QrDraft } from '../../types';

const DRAFT_STORAGE_KEY = 'gb_qr_connect_active_draft';

class ConversationStateManager {
  private activeDrafts: Map<string, QrDraft> = new Map();

  constructor() {
    this.loadFromStorage();
  }

  private loadFromStorage() {
    try {
      const stored = localStorage.getItem(DRAFT_STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        Object.keys(parsed).forEach((key) => {
          this.activeDrafts.set(key, parsed[key]);
        });
      }
    } catch {
      // Ignore storage errors
    }
  }

  private saveToStorage() {
    try {
      const obj: Record<string, QrDraft> = {};
      this.activeDrafts.forEach((val, key) => {
        obj[key] = val;
      });
      localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(obj));
    } catch {
      // Ignore storage errors
    }
  }

  getDraft(conversationId: string = 'default'): QrDraft | null {
    return this.activeDrafts.get(conversationId) || null;
  }

  setDraft(conversationId: string = 'default', draft: QrDraft): void {
    this.activeDrafts.set(conversationId, draft);
    this.saveToStorage();
  }

  updateDraft(conversationId: string = 'default', patch: Partial<QrDraft>): QrDraft {
    const existing = this.getDraft(conversationId) || { status: 'COLLECTING' };
    const updated: QrDraft = { ...existing, ...patch };
    this.setDraft(conversationId, updated);
    return updated;
  }

  clearDraft(conversationId: string = 'default'): void {
    this.activeDrafts.delete(conversationId);
    this.saveToStorage();
  }
}

export const conversationState = new ConversationStateManager();
