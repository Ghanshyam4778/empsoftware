import { createContext } from "react";

export const PermissionContext = createContext({
  permissions: [],
  accessLogs: [],
  addPermission: () => {},
  updatePermission: () => {},
  deletePermission: () => {},
  checkAccess: () => {},
  logAccessAttempt: () => {},
  getAccessLogs: () => {},
  updatePermissions: () => {},
  showToast: () => {},
  hideToast: () => {},
  toast: { show: false, message: "", variant: "" },
});
