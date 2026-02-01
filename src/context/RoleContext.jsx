import React, { useState, useCallback, useEffect } from "react";
import { RoleContext } from "./RoleContextFile";

export const RoleProvider = ({ children }) => {
  const [roles, setRoles] = useState([]);
  const [isLoaded, setIsLoaded] = useState(false);

  // Load from localStorage on mount
  useEffect(() => {
    // Force clear old roles cache to ensure new permissions are loaded
    const rolesVersion = localStorage.getItem("rolesVersion");
    const currentVersion = "2"; // Increment version to force refresh
    
    if (rolesVersion !== currentVersion) {
      console.log("Clearing old roles cache and reinitializing");
      localStorage.removeItem("roles");
      localStorage.setItem("rolesVersion", currentVersion);
      initializeDefaultRoles();
    } else {
      const savedRoles = localStorage.getItem("roles");
      if (savedRoles) {
        try {
          const parsedRoles = JSON.parse(savedRoles);
          // Check if Admin role has dashboard_view permission, if not, reinitialize
          const adminRole = parsedRoles.find(r => r.roleId === "ROLE001");
          if (adminRole && !adminRole.permissions?.includes("dashboard_view")) {
            console.log("Old roles detected, reinitializing with new permissions");
            localStorage.removeItem("roles");
            initializeDefaultRoles();
          } else {
            setRoles(parsedRoles);
          }
        } catch (e) {
          console.error("Error loading roles from localStorage:", e);
          initializeDefaultRoles();
        }
      } else {
        initializeDefaultRoles();
      }
    }
    setIsLoaded(true);
  }, []);

  const initializeDefaultRoles = () => {
    const defaultRoles = [
      {
        roleId: "ROLE001",
        roleName: "Admin",
        roleCode: "ADMIN",
        roleDescription: "Administrator with full access",
        roleType: "System",
        roleCategory: "Management",
        roleLevel: "High",
        parentRole: null,
        roleStatus: "Active",
        createdBy: "System",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        isSystemRole: true,
        isManagementRole: true,
        canDelegate: true,
        maxSubordinates: 100,
        departmentScope: "All",
        locationScope: "All",
        canApproveLeave: true,
        canApproveExpense: true,
        canApproveTimesheet: true,
        reportsAccess: "All",
        permissions: ["dashboard_view", "dashboard_export", "dashboard_customize", "emp_view", "emp_add", "emp_edit", "dept_view", "dept_add"],
        notes: "System administrator role",
      },
      {
        roleId: "ROLE002",
        roleName: "Manager",
        roleCode: "MANAGER",
        roleDescription: "Department manager",
        roleType: "Management",
        roleCategory: "Management",
        roleLevel: "Medium",
        parentRole: "ROLE001",
        roleStatus: "Active",
        createdBy: "Admin",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        isSystemRole: false,
        isManagementRole: true,
        canDelegate: false,
        maxSubordinates: 50,
        departmentScope: "Own",
        locationScope: "Own",
        canApproveLeave: true,
        canApproveExpense: true,
        canApproveTimesheet: true,
        reportsAccess: "Department",
        permissions: ["dashboard_view", "emp_view", "emp_edit", "dept_view"],
        notes: "Manager role",
      },
      {
        roleId: "ROLE003",
        roleName: "Employee",
        roleCode: "EMPLOYEE",
        roleDescription: "Regular employee",
        roleType: "User",
        roleCategory: "User",
        roleLevel: "Low",
        parentRole: "ROLE002",
        roleStatus: "Active",
        createdBy: "Admin",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        isSystemRole: false,
        isManagementRole: false,
        canDelegate: false,
        maxSubordinates: 0,
        departmentScope: "Own",
        locationScope: "Own",
        canApproveLeave: false,
        canApproveExpense: false,
        canApproveTimesheet: false,
        reportsAccess: "Self",
        permissions: ["emp_view", "leave_apply"],
        notes: "Employee role",
      },
    ];
    setRoles(defaultRoles);
    localStorage.setItem("roles", JSON.stringify(defaultRoles));
  };

  const [toast, setToast] = useState({
    show: false,
    message: "",
    variant: "info",
  });

  const showToast = useCallback((message, variant = "info") => {
    setToast({ show: true, message, variant });
    setTimeout(() => setToast({ show: false, message: "", variant: "info" }), 3000);
  }, []);

  const hideToast = useCallback(() => {
    setToast({ show: false, message: "", variant: "info" });
  }, []);

  const addRole = useCallback((roleData) => {
    const newRole = {
      ...roleData,
      roleId: `ROLE${String(Date.now()).slice(-6)}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    setRoles((prev) => {
      const updated = [...prev, newRole];
      localStorage.setItem("roles", JSON.stringify(updated));
      return updated;
    });
    showToast(`Role "${newRole.roleName}" created successfully`, "success");
    return newRole;
  }, [showToast]);

  const updateRole = useCallback((roleId, updatedData) => {
    setRoles((prev) => {
      const updated = prev.map((role) =>
        role.roleId === roleId
          ? {
              ...role,
              ...updatedData,
              updatedAt: new Date().toISOString(),
            }
          : role
      );
      localStorage.setItem("roles", JSON.stringify(updated));
      return updated;
    });
    showToast("Role updated successfully", "success");
  }, [showToast]);

  const deleteRole = useCallback((roleId) => {
    const roleToDelete = roles.find((r) => r.roleId === roleId);
    setRoles((prev) => {
      const updated = prev.filter((role) => role.roleId !== roleId);
      localStorage.setItem("roles", JSON.stringify(updated));
      return updated;
    });
    if (roleToDelete) {
      showToast(`Role "${roleToDelete.roleName}" deleted successfully`, "danger");
    }
  }, [roles, showToast]);

  const getRoleById = useCallback((roleId) => {
    return roles.find((role) => role.roleId === roleId);
  }, [roles]);

  const value = {
    roles,
    addRole,
    updateRole,
    deleteRole,
    getRoleById,
    showToast,
    hideToast,
    toast,
  };

  return (
    <RoleContext.Provider value={value}>{children}</RoleContext.Provider>
  );
};
