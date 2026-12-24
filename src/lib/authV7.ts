export type EnterpriseRole = 'Founder' | 'Admin' | 'Moderator' | 'VIP User' | 'Normal User';

export interface RolePermissions {
  canUpload: boolean;
  canDeleteAny: boolean;
  canBroadcast: boolean;
  canManageUsers: boolean;
  canViewAdmin: boolean;
  canAccessVIP: boolean;
  canExportData: boolean;
  maxUploadBytes: number;
}

export const ROLE_PERMISSIONS: Record<EnterpriseRole, RolePermissions> = {
  Founder: {
    canUpload: true,
    canDeleteAny: true,
    canBroadcast: true,
    canManageUsers: true,
    canViewAdmin: true,
    canAccessVIP: true,
    canExportData: true,
    maxUploadBytes: 12 * 1024 * 1024 * 1024, // 12 GB+
  },
  Admin: {
    canUpload: true,
    canDeleteAny: true,
    canBroadcast: true,
    canManageUsers: true,
    canViewAdmin: true,
    canAccessVIP: true,
    canExportData: true,
    maxUploadBytes: 10 * 1024 * 1024 * 1024,
  },
  Moderator: {
    canUpload: true,
    canDeleteAny: true,
    canBroadcast: true,
    canManageUsers: false,
    canViewAdmin: false,
    canAccessVIP: true,
    canExportData: true,
    maxUploadBytes: 5 * 1024 * 1024 * 1024,
  },
  'VIP User': {
    canUpload: true,
    canDeleteAny: false,
    canBroadcast: true,
    canManageUsers: false,
    canViewAdmin: false,
    canAccessVIP: true,
    canExportData: true,
    maxUploadBytes: 5 * 1024 * 1024 * 1024,
  },
  'Normal User': {
    canUpload: true,
    canDeleteAny: false,
    canBroadcast: false,
    canManageUsers: false,
    canViewAdmin: false,
    canAccessVIP: false,
    canExportData: false,
    maxUploadBytes: 2 * 1024 * 1024 * 1024,
  },
};

export interface AuthUserRecord {
  id: string;
  email: string;
  username: string;
  displayName: string;
  role: EnterpriseRole;
  passwordHash: string;
  salt: string;
  twoFactorEnabled: boolean;
  totpSecret: string;
  recoveryCodes: string[];
  createdAt: string;
  status: 'active' | 'suspended';
}

export interface DeviceSessionRecord {
  id: string;
  deviceName: string;
  browser: string;
  os: string;
  ip: string;
  location: string;
  trusted: boolean;
  current: boolean;
  lastActive: string;
  createdAt: string;
}

export interface LoginEventRecord {
  id: string;
  email: string;
  device: string;
  browser: string;
  os: string;
  ip: string;
  status: 'SUCCESS' | 'FAILED' | '2FA_CHALLENGE';
  reason?: string;
  timestamp: string;
}

export interface EnterpriseAuthState {
  isAuthenticated: boolean;
  currentUser: AuthUserRecord;
  accessToken: string;
  refreshToken: string;
  tokenExpiresAt: number;
  loginNotificationsEnabled: boolean;
  sessions: DeviceSessionRecord[];
  loginHistory: LoginEventRecord[];
  usersDirectory: AuthUserRecord[];
}

export function evaluatePasswordStrength(pw: string): {
  score: number;
  label: 'Very Weak' | 'Weak' | 'Fair' | 'Strong' | 'Enterprise';
  tips: string[];
} {
  let score = 0;
  const tips: string[] = [];
  if (pw.length >= 8) score += 20; else tips.push('Use at least 8 characters');
  if (pw.length >= 12) score += 15;
  if (/[A-Z]/.test(pw)) score += 20; else tips.push('Add an uppercase letter');
  if (/[a-z]/.test(pw)) score += 15; else tips.push('Add a lowercase letter');
  if (/[0-9]/.test(pw)) score += 15; else tips.push('Add a number');
  if (/[^A-Za-z0-9]/.test(pw)) score += 15; else tips.push('Add a symbol (!@#$%)');
  const label =
    score >= 90 ? 'Enterprise' : score >= 70 ? 'Strong' : score >= 50 ? 'Fair' : score >= 30 ? 'Weak' : 'Very Weak';
  return { score: Math.min(100, score), label, tips };
}

export async function hashPasswordWeb(password: string, saltHex?: string): Promise<{ hash: string; salt: string }> {
  const enc = new TextEncoder();
  const saltBytes = saltHex
    ? new Uint8Array(saltHex.match(/.{1,2}/g)?.map((b) => parseInt(b, 16)) || [])
    : crypto.getRandomValues(new Uint8Array(16));
  const salt = Array.from(saltBytes).map((b) => b.toString(16).padStart(2, '0')).join('');
  const keyMaterial = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt: saltBytes, iterations: 60000, hash: 'SHA-256' },
    keyMaterial,
    256
  );
  const hash = Array.from(new Uint8Array(bits)).map((b) => b.toString(16).padStart(2, '0')).join('');
  return { hash, salt };
}

export async function verifyPasswordWeb(password: string, hash: string, salt: string): Promise<boolean> {
  const res = await hashPasswordWeb(password, salt);
  return res.hash === hash;
}

const BASE32_ALPHA = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';

export function generateTotpSecret(length = 20): string {
  const bytes = crypto.getRandomValues(new Uint8Array(length));
  let out = '';
  for (let i = 0; i < bytes.length; i++) {
    out += BASE32_ALPHA[bytes[i] % 32];
  }
  return out;
}

function base32ToBytes(secret: string): Uint8Array {
  const clean = secret.toUpperCase().replace(/[^A-Z2-7]/g, '');
  let bits = 0;
  let value = 0;
  const out: number[] = [];
  for (let i = 0; i < clean.length; i++) {
    const idx = BASE32_ALPHA.indexOf(clean[i]);
    if (idx === -1) continue;
    value = (value << 5) | idx;
    bits += 5;
    if (bits >= 8) {
      out.push((value >>> (bits - 8)) & 0xff);
      bits -= 8;
    }
  }
  return new Uint8Array(out);
}

export async function generateTotpCode(secret: string, windowOffset = 0): Promise<string> {
  const keyBytes = base32ToBytes(secret);
  const counter = Math.floor(Date.now() / 1000 / 30) + windowOffset;
  const buf = new ArrayBuffer(8);
  const view = new DataView(buf);
  view.setUint32(0, Math.floor(counter / 0x100000000));
  view.setUint32(4, counter >>> 0);
  const key = await crypto.subtle.importKey('raw', keyBytes.buffer as ArrayBuffer, { name: 'HMAC', hash: 'SHA-1' }, false, ['sign']);
  const sig = new Uint8Array(await crypto.subtle.sign('HMAC', key, buf));
  const offset = sig[sig.length - 1] & 0x0f;
  const code =
    (((sig[offset] & 0x7f) << 24) |
      ((sig[offset + 1] & 0xff) << 16) |
      ((sig[offset + 2] & 0xff) << 8) |
      (sig[offset + 3] & 0xff)) %
    1000000;
  return String(code).padStart(6, '0');
}

export async function verifyTotpCode(secret: string, inputCode: string): Promise<boolean> {
  const clean = inputCode.trim();
  if (!/^\d{6}$/.test(clean)) return false;
  for (const offset of [-1, 0, 1]) {
    const expected = await generateTotpCode(secret, offset);
    if (expected === clean) return true;
  }
  return false;
}

export function generateRecoveryCodes(count = 8): string[] {
  const codes: string[] = [];
  for (let i = 0; i < count; i++) {
    const rnd = crypto.getRandomValues(new Uint8Array(4));
    const hex = Array.from(rnd).map((b) => b.toString(16).padStart(2, '0')).join('').toUpperCase();
    codes.push(`AURA-${hex.slice(0, 4)}-${hex.slice(4, 8)}`);
  }
  return codes;
}

export function detectClientEnv(): {
  deviceName: string;
  browser: string;
  os: string;
  country: string;
  city: string;
} {
  if (typeof navigator === 'undefined') {
    return { deviceName: 'Server Node', browser: 'Node', os: 'Linux', country: 'Global', city: 'Cloud' };
  }
  const ua = navigator.userAgent;
  const os = /Android/i.test(ua)
    ? 'Android'
    : /iPhone|iPad|iPod/i.test(ua)
    ? 'iOS'
    : /Windows/i.test(ua)
    ? 'Windows'
    : /Mac OS/i.test(ua)
    ? 'macOS'
    : 'Linux';
  const browser = /Edg/i.test(ua)
    ? 'Edge'
    : /Chrome/i.test(ua)
    ? 'Chrome'
    : /Firefox/i.test(ua)
    ? 'Firefox'
    : /Safari/i.test(ua)
    ? 'Safari'
    : 'Browser';
  const deviceName = /Mobile|Android|iPhone/i.test(ua) ? `${os} Mobile` : `${os} Desktop`;
  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
  const parts = tz.split('/');
  const city = (parts[1] || parts[0] || 'Local').replace(/_/g, ' ');
  const country = parts[0] || 'Global';
  return { deviceName, browser, os, country, city };
}
