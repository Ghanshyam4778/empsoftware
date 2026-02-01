import { createContext } from "react";

export const RoleContext = createContext({
  roles: [],
  addRole: () => {},
  updateRole: () => {},
  deleteRole: () => {},
  getRoleById: () => {},
  showToast: () => {},
  hideToast: () => {},
  toast: { show: false, message: "", variant: "" },
});
