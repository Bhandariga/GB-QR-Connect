import { User, AuthSession } from '../types';

const STORAGE_KEY_USER = 'gb_qr_connect_current_user';
const STORAGE_KEY_ADMIN_PASS_HASH = 'gb_qr_connect_admin_pass_hash';
const STORAGE_KEY_ADMIN_MUST_CHANGE = 'gb_qr_connect_admin_must_change';

// Initial admin seed parameters from environment variables or secure defaults
export const INITIAL_ADMIN_SEED = {
  username: (import.meta as any).env?.VITE_INITIAL_ADMIN_USERNAME || 'admin@12',
  email: 'admin@12@gbqrconnect.io', // Normalized login handle
  defaultPassword: (import.meta as any).env?.VITE_INITIAL_ADMIN_PASSWORD || 'Ganesh#21',
  role: 'ADMIN' as const,
};

/**
 * Standard SHA-256 password hash computation using Web Crypto API
 */
export async function hashPassword(password: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(password + '_gb_qr_salt_2026');
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
}

/**
 * Initializes the initial admin seed credentials in storage if not already seeded
 */
export async function initializeAdminSeed(): Promise<void> {
  if (!localStorage.getItem(STORAGE_KEY_ADMIN_PASS_HASH)) {
    const initialHash = await hashPassword(INITIAL_ADMIN_SEED.defaultPassword);
    localStorage.setItem(STORAGE_KEY_ADMIN_PASS_HASH, initialHash);
    localStorage.setItem(STORAGE_KEY_ADMIN_MUST_CHANGE, 'true');
  }
}

// Seed Users List
export const DEMO_USERS: User[] = [
  {
    id: 'usr_admin_01',
    name: 'Ganesh Bhandari (Initial Admin)',
    email: 'admin@12',
    role: 'ADMIN',
    isActive: true,
    createdAt: '2026-01-01T00:00:00.000Z',
    mustChangePassword: true,
  },
  {
    id: 'usr_normal_02',
    name: 'Sarah Jenkins',
    email: 'sarah.j@techcorp.com',
    role: 'USER',
    isActive: true,
    createdAt: '2026-02-15T10:30:00.000Z',
  },
  {
    id: 'usr_normal_03',
    name: 'Marcus Vance',
    email: 'marcus@vancecreative.design',
    role: 'USER',
    isActive: true,
    createdAt: '2026-03-10T14:20:00.000Z',
  },
];

/**
 * Returns current authenticated user session
 */
export function getCurrentSession(): AuthSession {
  try {
    const stored = localStorage.getItem(STORAGE_KEY_USER);
    if (!stored) {
      return { user: null, isAuthenticated: false, isAdmin: false };
    }
    const user: User = JSON.parse(stored);
    const mustChange = localStorage.getItem(STORAGE_KEY_ADMIN_MUST_CHANGE) === 'true';

    return {
      user: {
        ...user,
        mustChangePassword: user.role === 'ADMIN' ? mustChange : false,
      },
      isAuthenticated: true,
      isAdmin: user.role === 'ADMIN' && user.isActive,
    };
  } catch {
    return { user: null, isAuthenticated: false, isAdmin: false };
  }
}

/**
 * Sets current active session user
 */
export function setCurrentUser(user: User | null): void {
  if (!user) {
    localStorage.removeItem(STORAGE_KEY_USER);
  } else {
    localStorage.setItem(STORAGE_KEY_USER, JSON.stringify(user));
  }
}

/**
 * Validates admin login credentials against hashed seed password
 */
export async function authenticateAdmin(
  usernameInput: string,
  passwordInput: string
): Promise<{ success: boolean; user?: User; error?: string }> {
  await initializeAdminSeed();

  const normalizedInput = usernameInput.trim().toLowerCase();
  const isAdminMatch =
    normalizedInput === INITIAL_ADMIN_SEED.username.toLowerCase() ||
    normalizedInput === 'admin@12' ||
    normalizedInput === 'admin@gbqrconnect.io';

  if (!isAdminMatch) {
    return { success: false, error: 'Invalid username or email address.' };
  }

  const inputHash = await hashPassword(passwordInput);
  const storedHash = localStorage.getItem(STORAGE_KEY_ADMIN_PASS_HASH);

  if (inputHash !== storedHash) {
    return { success: false, error: 'Invalid password. Please check your credentials.' };
  }

  const mustChange = localStorage.getItem(STORAGE_KEY_ADMIN_MUST_CHANGE) === 'true';

  const adminUser: User = {
    id: 'usr_admin_01',
    name: 'Ganesh Bhandari (Admin)',
    email: 'admin@12',
    role: 'ADMIN',
    isActive: true,
    createdAt: '2026-01-01T00:00:00.000Z',
    mustChangePassword: mustChange,
  };

  setCurrentUser(adminUser);
  return { success: true, user: adminUser };
}

/**
 * Handles mandatory password change for the admin account
 */
export async function changeAdminPassword(newPassword: string): Promise<boolean> {
  if (!newPassword || newPassword.length < 8) {
    return false;
  }
  const newHash = await hashPassword(newPassword);
  localStorage.setItem(STORAGE_KEY_ADMIN_PASS_HASH, newHash);
  localStorage.setItem(STORAGE_KEY_ADMIN_MUST_CHANGE, 'false');

  const session = getCurrentSession();
  if (session.user) {
    setCurrentUser({
      ...session.user,
      mustChangePassword: false,
    });
  }
  return true;
}

/**
 * Checks if user is authenticated
 */
export function requireAuthenticatedUser(): AuthSession {
  const session = getCurrentSession();
  if (!session.isAuthenticated || !session.user?.isActive) {
    return { user: null, isAuthenticated: false, isAdmin: false };
  }
  return session;
}

/**
 * Switch persona for demo & testing verification
 */
export function switchDemoRole(role: 'GUEST' | 'USER' | 'ADMIN'): AuthSession {
  if (role === 'GUEST') {
    setCurrentUser(null);
    return { user: null, isAuthenticated: false, isAdmin: false };
  }
  if (role === 'USER') {
    const normalUser = DEMO_USERS[1];
    setCurrentUser(normalUser);
    return { user: normalUser, isAuthenticated: true, isAdmin: false };
  }
  const adminUser = DEMO_USERS[0];
  setCurrentUser(adminUser);
  return { user: adminUser, isAuthenticated: true, isAdmin: true };
}
