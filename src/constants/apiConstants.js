const API_BASE_URL = process.env.EXPO_PUBLIC_BASE_URL;

// Supervisor login (phone number + password)
export const SUPERVISOR_LOGIN_URL = `${API_BASE_URL}/auth/supervisor/login`;

// Logged-in supervisor (own data only, resolved from the token)
export const SELF_SUPERVISOR_PROFILE_URL = `${API_BASE_URL}/supervisor/me`;
export const SELF_SUPERVISOR_INVENTORY_URL = `${API_BASE_URL}/supervisor/inventory`;
export const SELF_SUPERVISOR_USAGE_URL = `${API_BASE_URL}/supervisor/usage`;
export const SELF_SUPERVISOR_TRANSFER_HISTORY_URL = `${API_BASE_URL}/supervisor/transfer-history`;
export const SELF_SUPERVISOR_RETURN_URL = `${API_BASE_URL}/supervisor/return-to-store`;
export const SELF_SUPERVISOR_RETURN_REQUESTS_URL = `${API_BASE_URL}/supervisor/return-requests`;
export const SELF_SUPERVISOR_TRANSFER_URL = `${API_BASE_URL}/supervisor/transfer-to-supervisor`;
export const SELF_SUPERVISOR_STORES_URL = `${API_BASE_URL}/supervisor/stores`;
export const SELF_SUPERVISOR_SUPERVISORS_URL = `${API_BASE_URL}/supervisor/supervisors`;
export const SELF_SUPERVISOR_MANAGERS_URL = `${API_BASE_URL}/supervisor/managers`;

// Stock columns (stock / used / damaged), import (fetch / claim) and the full stock history
export const SELF_SUPERVISOR_REGENERATE_URL = `${API_BASE_URL}/supervisor/regenerate`;
export const SELF_SUPERVISOR_DAMAGE_URL = `${API_BASE_URL}/supervisor/damage`;
export const SELF_SUPERVISOR_DAMAGE_RETURN_URL = `${API_BASE_URL}/supervisor/damage-return`;
export const SELF_SUPERVISOR_DAMAGE_RETURNS_URL = `${API_BASE_URL}/supervisor/damage-returns`;
export const SELF_SUPERVISOR_OTHER_INVENTORY_URL = `${API_BASE_URL}/supervisor/supervisor-inventory`;
export const SELF_SUPERVISOR_FETCH_URL = `${API_BASE_URL}/supervisor/fetch-from-supervisor`;
export const SELF_SUPERVISOR_PRODUCTS_URL = `${API_BASE_URL}/supervisor/products`;
export const SELF_SUPERVISOR_CLAIM_URL = `${API_BASE_URL}/supervisor/claim`;
export const SELF_SUPERVISOR_MOVEMENTS_URL = `${API_BASE_URL}/supervisor/movements`;
