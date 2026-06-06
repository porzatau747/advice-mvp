import { cookies, headers } from 'next/headers';

export const ADMIN_COOKIE_NAME = 'advice_admin_key';

export function adminCookieValue() {
  return process.env.ADMIN_API_KEY?.trim() || '';
}

export function isAdminAuthEnabled() {
  return adminCookieValue().length > 0;
}

export function isValidAdminKey(value: string | null | undefined) {
  const expected = adminCookieValue();
  return Boolean(expected && value && value === expected);
}

export async function isAdminRequestAuthorized() {
  if (!isAdminAuthEnabled()) return true;
  const cookieStore = await cookies();
  const headerStore = await headers();
  const cookieKey = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  const headerKey = headerStore.get('x-admin-api-key');
  return isValidAdminKey(cookieKey) || isValidAdminKey(headerKey);
}
