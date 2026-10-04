import { getAccessToken, logout } from "../utility/secureStorage";

const TIMEOUT_MS = 30000;

// Turns any failure into an Error whose message is safe to show the user.
const toError = (status, data) => {
  const details =
    Array.isArray(data?.errorList) && data.errorList.length
      ? `: ${data.errorList.join(", ")}`
      : "";
  return new Error(
    (data?.message || `Request failed with status ${status}`) + details,
  );
};

/**
 * Thin fetch wrapper.
 *  - attaches the Bearer token unless requiresAuth === false
 *  - resolves with the parsed ApiResponseModal body ({ status, message, payload })
 *  - rejects with a user-readable Error
 *  - a 401 on an authed call wipes the session so the next auth check logs out
 */
export async function request(
  url,
  { method = "GET", params, body, requiresAuth = true } = {},
) {
  const headers = { "Content-Type": "application/json" };

  if (requiresAuth) {
    const token = await getAccessToken();
    if (!token) throw new Error("Session expired. Please log in again.");
    headers.Authorization = `Bearer ${token}`;
  }

  const query = params ? `?${new URLSearchParams(params).toString()}` : "";

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);

  let response;
  try {
    response = await fetch(url + query, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: controller.signal,
    });
  } catch {
    throw new Error("Server not responding. Please try again later.");
  } finally {
    clearTimeout(timer);
  }

  let data = null;
  try {
    data = await response.json();
  } catch {
    // empty or non-JSON body
  }

  if (!response.ok) {
    if (response.status === 401 && requiresAuth) {
      await logout();
    }
    throw toError(response.status, data);
  }

  return data;
}
