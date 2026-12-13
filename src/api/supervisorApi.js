import {
  SELF_SUPERVISOR_INVENTORY_URL,
  SELF_SUPERVISOR_MANAGERS_URL,
  SELF_SUPERVISOR_PROFILE_URL,
  SELF_SUPERVISOR_RETURN_URL,
  SELF_SUPERVISOR_RETURN_REQUESTS_URL,
  SELF_SUPERVISOR_STORES_URL,
  SELF_SUPERVISOR_SUPERVISORS_URL,
  SELF_SUPERVISOR_TRANSFER_HISTORY_URL,
  SELF_SUPERVISOR_TRANSFER_URL,
  SELF_SUPERVISOR_USAGE_URL,
  SELF_SUPERVISOR_REGENERATE_URL,
  SELF_SUPERVISOR_DAMAGE_URL,
  SELF_SUPERVISOR_DAMAGE_RETURN_URL,
  SELF_SUPERVISOR_DAMAGE_RETURNS_URL,
  SELF_SUPERVISOR_OTHER_INVENTORY_URL,
  SELF_SUPERVISOR_FETCH_URL,
  SELF_SUPERVISOR_PRODUCTS_URL,
  SELF_SUPERVISOR_CLAIM_URL,
  SELF_SUPERVISOR_MOVEMENTS_URL,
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

// Raises a return request; stock moves only after the store accepts it.
// returnDto: { targetStoreId, managerUserId, remark,
//              returnList: [{ supervisorInventoryId, source, quantity, stockQuantity, usedQuantity, transferMetadata }] }
// targetStoreId: store receiving the stock (own store when null); managerUserId: a manager of that store
export const returnToStore = (returnDto) =>
  request(SELF_SUPERVISOR_RETURN_URL, { method: "POST", body: returnDto });

export const fetchMyReturnRequests = () => request(SELF_SUPERVISOR_RETURN_REQUESTS_URL);

// Active managers of a store (own store when storeId is omitted), to pick who receives returned stock
export const fetchManagers = (storeId) =>
  request(SELF_SUPERVISOR_MANAGERS_URL, {
    params: storeId ? { storeId } : undefined,
  });

// All stores, to pick the receiver supervisor's store
export const fetchStores = () => request(SELF_SUPERVISOR_STORES_URL);

// Supervisors of a store (own store when storeId is omitted), self excluded
export const fetchSupervisors = (storeId) =>
  request(SELF_SUPERVISOR_SUPERVISORS_URL, {
    params: storeId ? { storeId } : undefined,
  });

// transferDto: { receiverSupervisorId, remark,
//                transferList: [{ supervisorInventoryId, source, quantity, stockQuantity, usedQuantity, transferMetadata }] }
// source: STOCK | USED | PARTIAL (stockQuantity + usedQuantity). Always lands in the receiver's stock.
export const transferToSupervisor = (transferDto) =>
  request(SELF_SUPERVISOR_TRANSFER_URL, { method: "POST", body: transferDto });

// actionDto: { remark, itemList: [{ supervisorInventoryId, source, quantity, stockQuantity, usedQuantity, transferMetadata }] }
// used -> stock (reusable categories only)
export const regenerateStock = (actionDto) =>
  request(SELF_SUPERVISOR_REGENERATE_URL, { method: "POST", body: actionDto });

// stock / used / partial -> damaged
export const markDamaged = (actionDto) =>
  request(SELF_SUPERVISOR_DAMAGE_URL, { method: "POST", body: actionDto });

// ask the store to take back damaged items; the store manager accepts / rejects
export const requestDamageReturn = (actionDto) =>
  request(SELF_SUPERVISOR_DAMAGE_RETURN_URL, { method: "POST", body: actionDto });

export const fetchMyDamageReturns = () => request(SELF_SUPERVISOR_DAMAGE_RETURNS_URL);

// Stock of another supervisor, to pick what to fetch
export const fetchOtherSupervisorInventory = (supervisorId) =>
  request(SELF_SUPERVISOR_OTHER_INVENTORY_URL, { params: { supervisorId } });

// fetchDto: { sourceSupervisorId, remark, transferList: [...same as transfer, the source supervisor's rows] }
export const fetchFromSupervisor = (fetchDto) =>
  request(SELF_SUPERVISOR_FETCH_URL, { method: "POST", body: fetchDto });

// product master with packings, for claim
export const fetchClaimProducts = () => request(SELF_SUPERVISOR_PRODUCTS_URL);

// claimDto: { remark, claimList: [{ packingId, quantity, transferMetadata }] }
export const claimStock = (claimDto) =>
  request(SELF_SUPERVISOR_CLAIM_URL, { method: "POST", body: claimDto });

// every change of own stock, with stock / used / damaged balances after it
export const fetchMyMovements = () => request(SELF_SUPERVISOR_MOVEMENTS_URL);
