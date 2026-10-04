import { SUPERVISOR_LOGIN_URL } from "../constants/apiConstants";
import { request } from "./apiClient";

// Returns { status, message, payload } — never throws.
export const supervisorLogin = async (phoneNumber, password) => {
  try {
    return await request(SUPERVISOR_LOGIN_URL, {
      method: "POST",
      params: { phoneNumber, password },
      requiresAuth: false,
    });
  } catch (error) {
    return { status: "ERROR", payload: null, message: error.message };
  }
};
