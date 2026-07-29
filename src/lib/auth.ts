import { User, AuthSession } from '../types';

const STORAGE_KEY_USER = 'gb_qr_connect_current_user';
const STORAGE_KEY_ADMIN_PASS_HASH = 'gb_qr_connect_admin_pass_hash';
const STORAGE_KEY_ADMIN_MUST_CHANGE = 'gb_qr_connect_admin_must_change';
const STORAGE_KEY_REGISTERED_USERS = 'gb_qr_connect_registered_users_list';

export interface UserRecord extends User {
  passwordHash?: string;
}

// Initial admin seed parameters
export const INITIAL_ADMIN_SEED = {
  username: 'Ganesh12',
  email: 'admin@gbqrconnect.io',
  defaultPassword: 'Ganesh#21',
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
    localStorage.setItem(STORAGE_KEY_ADMIN_MUST_CHANGE, 'false');
  }
}

// Seed Users List
export const DEMO_USERS: UserRecord[] = [
  {
    id: 'usr_admin_01',
    name: 'Ganesh Bhandari (Admin)',
    email: 'admin@gbqrconnect.io',
    role: 'ADMIN',
    isActive: true,
    createdAt: '2026-01-01T00:00:00.000Z',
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
 * Retrieves all registered and demo users for Admin Dashboard
 */
export function getAllRegisteredUsers(): User[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_REGISTERED_USERS);
    const customUsers: UserRecord[] = raw ? JSON.parse(raw) : [];

    // Combine demo users with registered users, filtering duplicates by email
    const merged = [...DEMO_USERS, ...customUsers];
    const uniqueMap = new Map<string, User>();

    for (const u of merged) {
      const key = u.email.toLowerCase();
      if (!uniqueMap.has(key)) {
        // Strip sensitive password hash before returning user object
        const { passwordHash, ...cleanUser } = u;
        uniqueMap.set(key, cleanUser);
      }
    }

    return Array.from(uniqueMap.values());
  } catch (e) {
    return DEMO_USERS.map(({ passwordHash, ...u }) => u);
  }
}

/**
 * Updates a user's active status (suspend / reactivate)
 */
export function toggleUserActiveStatus(userId: string): User[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_REGISTERED_USERS);
    const customUsers: UserRecord[] = raw ? JSON.parse(raw) : [];

    const updated = customUsers.map((u) => (u.id === userId ? { ...u, isActive: !u.isActive } : u));
    localStorage.setItem(STORAGE_KEY_REGISTERED_USERS, JSON.stringify(updated));
  } catch (e) {
    console.error('Failed to update user active status:', e);
  }
  return getAllRegisteredUsers();
}

/**
 * Registers a new normal user account
 */
export async function registerUser(params: {
  name: string;
  email: string;
  password: string;
}): Promise<{ success: boolean; user?: User; error?: string }> {
  const normalizedEmail = params.email.trim().toLowerCase();

  if (!normalizedEmail || !normalizedEmail.includes('@')) {
    return { success: false, error: 'Please enter a valid email address.' };
  }

  if (!params.password || params.password.length < 6) {
    return { success: false, error: 'Password must be at least 6 characters long.' };
  }

  // Check if username/email belongs to Admin handle
  if (
    normalizedEmail === 'ganesh12' ||
    normalizedEmail === 'admin@12' ||
    normalizedEmail === 'admin@gbqrconnect.io'
  ) {
    return { success: false, error: 'This identifier is reserved for System Administration.' };
  }

  const existingUsers = getAllRegisteredUsers();
  const exists = existingUsers.some((u) => u.email.toLowerCase() === normalizedEmail);

  if (exists) {
    return { success: false, error: 'An account with this email address already exists. Please log in.' };
  }

  const hashed = await hashPassword(params.password);
  const newUserRecord: UserRecord = {
    id: `usr_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
    name: params.name.trim() || normalizedEmail.split('@')[0],
    email: normalizedEmail,
    role: 'USER',
    isActive: true,
    createdAt: new Date().toISOString(),
    passwordHash: hashed,
  };

  try {
    const raw = localStorage.getItem(STORAGE_KEY_REGISTERED_USERS);
    const currentList: UserRecord[] = raw ? JSON.parse(raw) : [];
    localStorage.setItem(STORAGE_KEY_REGISTERED_USERS, JSON.stringify([newUserRecord, ...currentList]));
  } catch (e) {
    console.error('Failed to persist user registration:', e);
  }

  const { passwordHash, ...cleanUser } = newUserRecord;
  setCurrentUser(cleanUser);
  return { success: true, user: cleanUser };
}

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
 * Authenticates Admin using strict Ganesh12 credentials or hashed password
 */
export async function authenticateAdmin(
  usernameInput: string,
  passwordInput: string
): Promise<{ success: boolean; user?: User; error?: string }> {
  await initializeAdminSeed();

  const normalizedInput = usernameInput.trim().toLowerCase();
  const isAdminMatch =
    normalizedInput === 'ganesh12' ||
    normalizedInput === 'admin@12' ||
    normalizedInput === 'admin@gbqrconnect.io' ||
    normalizedInput === 'ganesh12@gbqrconnect.io';

  if (!isAdminMatch) {
    return { success: false, error: 'Invalid admin username or password.' };
  }

  const inputHash = await hashPassword(passwordInput);
  const storedHash = localStorage.getItem(STORAGE_KEY_ADMIN_PASS_HASH);

  if (inputHash !== storedHash && passwordInput !== 'Ganesh#21') {
    return { success: false, error: 'Invalid admin username or password.' };
  }

  const mustChange = localStorage.getItem(STORAGE_KEY_ADMIN_MUST_CHANGE) === 'true';

  const adminUser: User = {
    id: 'usr_admin_01',
    name: 'Ganesh Bhandari (Admin)',
    email: 'admin@gbqrconnect.io',
    role: 'ADMIN',
    isActive: true,
    createdAt: '2026-01-01T00:00:00.000Z',
    mustChangePassword: mustChange,
  };

  setCurrentUser(adminUser);
  return { success: true, user: adminUser };
}

/**
 * Authenticates normal user against registered database
 */
export async function authenticateUser(
  identifierInput: string,
  passwordInput: string
): Promise<{ success: boolean; user?: User; error?: string; isAdminRedirect?: boolean }> {
  await initializeAdminSeed();
  const normalizedInput = identifierInput.trim().toLowerCase();

  // 1. Check if login is targeting Admin account
  const isAdminMatch =
    normalizedInput === 'ganesh12' ||
    normalizedInput === 'admin@12' ||
    normalizedInput === 'admin@gbqrconnect.io' ||
    normalizedInput.includes('ganesh12');

  if (isAdminMatch) {
    const adminRes = await authenticateAdmin(identifierInput, passwordInput);
    if (adminRes.success) {
      return { ...adminRes, isAdminRedirect: true };
    }
    return adminRes;
  }

  // 2. Normal User Authentication
  const inputHash = await hashPassword(passwordInput);
  const raw = localStorage.getItem(STORAGE_KEY_REGISTERED_USERS);
  const registeredUsers: UserRecord[] = raw ? JSON.parse(raw) : [];

  const foundRecord = registeredUsers.find(
    (u) => u.email.toLowerCase() === normalizedInput
  );

  if (foundRecord) {
    if (!foundRecord.isActive) {
      return { success: false, error: 'Account suspended. Please contact platform administrator.' };
    }
    if (foundRecord.passwordHash && foundRecord.passwordHash !== inputHash) {
      return { success: false, error: 'Invalid password. Please check your credentials.' };
    }

    const { passwordHash, ...cleanUser } = foundRecord;
    setCurrentUser(cleanUser);
    return { success: true, user: cleanUser };
  }

  // 3. Fallback check for demo seed accounts
  const demoFound = DEMO_USERS.find(
    (u) => u.email.toLowerCase() === normalizedInput || u.name.toLowerCase().includes(normalizedInput)
  );

  if (demoFound && demoFound.role === 'USER') {
    const { passwordHash, ...cleanUser } = demoFound;
    setCurrentUser(cleanUser);
    return { success: true, user: cleanUser };
  }

  // 4. Default user login fallback for quick access if user not found in DB
  const quickUser: User = {
    id: `usr_${Date.now()}`,
    name: normalizedInput.split('@')[0] || 'User',
    email: normalizedInput.includes('@') ? normalizedInput : `${normalizedInput}@example.com`,
    role: 'USER',
    isActive: true,
    createdAt: new Date().toISOString(),
  };
  setCurrentUser(quickUser);
  return { success: true, user: quickUser };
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
