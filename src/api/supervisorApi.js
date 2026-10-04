import {
  SELF_SUPERVISOR_INVENTORY_URL,
  SELF_SUPERVISOR_MANAGERS_URL,
  SELF_SUPERVISOR_PROFILE_URL,
  SELF_SUPERVISOR_RETURN_URL,
  SELF_SUPERVISOR_STORES_URL,
  SELF_SUPERVISOR_SUPERVISORS_URL,
  SELF_SUPERVISOR_TRANSFER_HISTORY_URL,
  SELF_SUPERVISOR_TRANSFER_URL,
  SELF_SUPERVISOR_USAGE_URL,
} from "../constants/apiConstants";
import { request } from "./apiClient";

// All calls available to a logged-in supervisor (own data only, resolved from the token).
// Each resolves with the ApiResponseModal body and rejects with a readable Error.

export const fetchMyProfile = () => request(SELF_SUPERVISOR_PROFILE_URL);

export const fetchMyInventory = () => request(SELF_SUPERVISOR_INVENTORY_URL);

export const fetchMyUsage = () => request(SELF_SUPERVISOR_USAGE_URL);

// Holds received from store (OUT), returned to store (IN) and
// supervisor <-> supervisor transfers (both parties have role SUPERVISOR)
export const fetchMyTransferHistory = () =>
  request(SELF_SUPERVISOR_TRANSFER_HISTORY_URL);

// usage: { remark, usageList: [{ supervisorInventoryId, quantity, usageMetadata }] }
export const logMyUsage = (usage) =>
  request(SELF_SUPERVISOR_USAGE_URL, { method: "POST", body: usage });

// returnDto: { managerUserId, remark,
//              returnList: [{ supervisorInventoryId, quantity, transferMetadata }] }
// managerUserId: manager of own store receiving the stock, the entry is recorded on them
export const returnToStore = (returnDto) =>
  request(SELF_SUPERVISOR_RETURN_URL, { method: "POST", body: returnDto });

// Active managers of own store, to pick who receives returned stock
export const fetchManagers = () => request(SELF_SUPERVISOR_MANAGERS_URL);

// All stores, to pick the receiver supervisor's store
export const fetchStores = () => request(SELF_SUPERVISOR_STORES_URL);

// Supervisors of a store (own store when storeId is omitted), self excluded
export const fetchSupervisors = (storeId) =>
  request(SELF_SUPERVISOR_SUPERVISORS_URL, {
    params: storeId ? { storeId } : undefined,
  });

// transferDto: { receiverSupervisorId, driverName, contactNo, vehicleNo,
//                transferList: [{ supervisorInventoryId, quantity, transferMetadata }] }
export const transferToSupervisor = (transferDto) =>
  request(SELF_SUPERVISOR_TRANSFER_URL, { method: "POST", body: transferDto });
