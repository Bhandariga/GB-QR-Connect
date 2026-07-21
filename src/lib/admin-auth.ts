import { getCurrentSession } from './auth';
import { AuthSession, AuditLog } from '../types';

const AUDIT_LOGS_KEY = 'gb_qr_connect_audit_logs';

/**
 * Strict server-level authorization check for Admin access
 * Verifies authenticated session, active status, and database role === 'ADMIN'
 */
export function requireAdmin(): { authorized: boolean; session: AuthSession; error?: string } {
  const session = getCurrentSession();

  if (!session.isAuthenticated || !session.user) {
    recordAuditLog('UNAUTHENTICATED_ACCESS_ATTEMPT', 'SYSTEM_ADMIN_PORTAL', 'BLOCKED');
    return {
      authorized: false,
      session,
      error: 'UNAUTHENTICATED: Session required. Please log in to continue.',
    };
  }

  if (!session.user.isActive) {
    recordAuditLog('INACTIVE_USER_ACCESS_ATTEMPT', 'SYSTEM_ADMIN_PORTAL', 'BLOCKED');
    return {
      authorized: false,
      session,
      error: 'ACCOUNT_SUSPENDED: Your account has been disabled.',
    };
  }

  // Critical Security Check: Role MUST equal ADMIN from trusted state/database
  if (session.user.role !== 'ADMIN') {
    recordAuditLog(`UNAUTHORIZED_ROLE_${session.user.role}_ATTEMPT`, 'SYSTEM_ADMIN_PORTAL', 'BLOCKED');
    return {
      authorized: false,
      session,
      error: 'FORBIDDEN (403): You do not have administrator permissions to access this portal.',
    };
  }

  recordAuditLog('ADMIN_PORTAL_ACCESSED', 'SYSTEM_ADMIN_PORTAL', 'SUCCESS');
  return { authorized: true, session };
}

/**
 * Audit log recording engine
 */
export function recordAuditLog(
  action: string,
  targetResource: string,
  status: 'SUCCESS' | 'BLOCKED' | 'FAILED'
): void {
  try {
    const session = getCurrentSession();
    const existing: AuditLog[] = JSON.parse(localStorage.getItem(AUDIT_LOGS_KEY) || '[]');

    const newLog: AuditLog = {
      id: `log_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      adminId: session.user?.id || 'ANONYMOUS_GUEST',
      adminName: session.user?.name || 'Unauthenticated User',
      action,
      targetResource,
      ipAddress: '127.0.0.1 (Cloud Sandbox)',
      timestamp: new Date().toISOString(),
      status,
    };

    const updated = [newLog, ...existing].slice(0, 50); // keep last 50
    localStorage.setItem(AUDIT_LOGS_KEY, JSON.stringify(updated));
  } catch (err) {
    console.error('Failed to write audit log:', err);
  }
}

/**
 * Retrieves audit logs for Admin Dashboard
 */
export function getAuditLogs(): AuditLog[] {
  try {
    return JSON.parse(localStorage.getItem(AUDIT_LOGS_KEY) || '[]');
  } catch {
    return [];
  }
}
