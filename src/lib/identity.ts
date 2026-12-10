export const USERNAME_DOMAIN = '@member.samadigi.local';

/**
 * Converts a user-entered username (e.g. "budi01" or "@budi01") into the internal
 * Firebase Auth email format, while leaving real email addresses untouched.
 */
export function toAuthEmail(identifier: string): string {
  const trimmed = identifier.trim().toLowerCase();
  if (!trimmed) {
    throw new Error('Username atau email wajib diisi.');
  }

  // Real email address
  if (trimmed.includes('@') && !trimmed.startsWith('@')) {
    return trimmed;
  }

  // Username mode (strip optional leading @)
  const clean = trimmed.replace(/^@+/, '');
  if (!/^[a-z0-9._-]{3,32}$/.test(clean)) {
    throw new Error(
      'Username hanya boleh berisi huruf, angka, titik (.), garis bawah (_), atau strip (-) dengan panjang 3–32 karakter.'
    );
  }

  return `${clean}${USERNAME_DOMAIN}`;
}

export function isUsernameAccount(email?: string | null): boolean {
  return Boolean(email && email.toLowerCase().endsWith(USERNAME_DOMAIN));
}

export function formatIdentity(email?: string | null): string {
  if (!email) return '';
  if (isUsernameAccount(email)) {
    return `@${email.slice(0, -USERNAME_DOMAIN.length)}`;
  }
  return email;
}
