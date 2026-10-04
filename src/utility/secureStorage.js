import * as SecureStore from "expo-secure-store";
import { Platform } from "react-native";

const ACCESS_TOKEN = "ACCESS_TOKEN";
const USER = "USER";
const EXPIRES_AT = "EXPIRES_AT";

const SESSION_KEYS = [ACCESS_TOKEN, USER, EXPIRES_AT];

/**
 * Sign the user out this long before the token actually dies, so no request
 * ever goes out on a token the server is about to reject. The expiry itself
 * always comes from the token's `exp` claim (JwtUtils.setExpiration).
 */
export const LOGOUT_LEAD_MS = 30 * 60 * 1000;

// SecureStore has no web support — the web build falls back to localStorage.
const isWeb = Platform.OS === "web";

/* ---------------- storage primitives ---------------- */

const setItem = async (key, value) => {
  if (value === null || value === undefined) {
    await removeItem(key);
    return;
  }

  const stringValue = String(value);

  if (isWeb) {
    localStorage.setItem(key, stringValue);
    return;
  }

  await SecureStore.setItemAsync(key, stringValue);
};

const getItem = async (key) => {
  try {
    if (isWeb) {
      return localStorage.getItem(key);
    }

    return await SecureStore.getItemAsync(key);
  } catch {
    // A locked or corrupted keystore reads as "no session" rather than
    // crashing the auth check.
    return null;
  }
};

const removeItem = async (key) => {
  try {
    if (isWeb) {
      localStorage.removeItem(key);
      return;
    }

    await SecureStore.deleteItemAsync(key);
  } catch {
    // A key that was never written must not abort the rest of the wipe.
  }
};

/* ---------------- expiry ---------------- */

/**
 * Reads `exp` straight off the JWT so the client and server agree on when the
 * session dies. Returns null for an opaque or unreadable token.
 * The payload is only decoded, not verified — the server still validates it.
 */
const decodeJwtExpiry = (token) => {
  try {
    const segment = typeof token === "string" ? token.split(".")[1] : null;
    if (!segment || typeof atob !== "function") return null;

    const base64 = segment.replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64.padEnd(Math.ceil(base64.length / 4) * 4, "=");
    const exp = JSON.parse(atob(padded))?.exp;

    return typeof exp === "number" ? exp * 1000 : null;
  } catch {
    return null;
  }
};

/** Epoch ms at which the stored token expires, or null when nothing is stored. */
export const getSessionExpiry = async () => {
  const raw = await getItem(EXPIRES_AT);
  const expiresAt = Number(raw);

  return raw && Number.isFinite(expiresAt) ? expiresAt : null;
};

/**
 * Milliseconds left before the session must be torn down — already discounted
 * by LOGOUT_LEAD_MS. Null when there is no session to time.
 */
export const msUntilLogout = async () => {
  const expiresAt = await getSessionExpiry();
  if (expiresAt === null) return null;

  return expiresAt - LOGOUT_LEAD_MS - Date.now();
};

/* ---------------- session ---------------- */

// supervisor: login payload from /auth/supervisor/login
// Throws when the token has no readable `exp` — without it the session can't be timed.
export const saveLoginData = async (supervisor) => {
  const expiresAt = decodeJwtExpiry(supervisor.token);

  if (expiresAt === null) {
    throw new Error("Invalid session token received. Please try again.");
  }
  if (expiresAt - LOGOUT_LEAD_MS <= Date.now()) {
    throw new Error("Session token is about to expire. Please try again.");
  }

  const user = {
    userId: supervisor.userId,
    supervisorId: supervisor.supervisorId,
    name: supervisor.name,
    userRole: supervisor.userRole,
    storeId: supervisor.storeId,
    storeName: supervisor.storeName,
  };

  await setItem(ACCESS_TOKEN, supervisor.token);
  await setItem(USER, JSON.stringify(user));
  await setItem(EXPIRES_AT, expiresAt);
};

export const logout = async () => {
  await Promise.all(SESSION_KEYS.map(removeItem));
};

export const getAccessToken = async () => {
  const token = await getItem(ACCESS_TOKEN);
  if (!token) return null;

  const remaining = await msUntilLogout();

  // Inside the 30-minute lead (or no expiry stored) the session is over.
  if (remaining === null || remaining <= 0) {
    await logout();
    return null;
  }

  return token;
};

export const getCurrentUser = async () => {
  const user = await getItem(USER);

  try {
    return user ? JSON.parse(user) : null;
  } catch {
    return null;
  }
};

export const isLoggedIn = async () => {
  const token = await getAccessToken();
  return !!token;
};
