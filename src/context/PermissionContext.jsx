import React, { useState, useCallback, useEffect } from "react";
import { PermissionContext } from "./PermissionContextFile";

export const PermissionProvider = ({ children }) => {
  const [permissions, setPermissions] = useState([]);
  const [accessLogs, setAccessLogs] = useState([]);
  const [rolePermissions, setRolePermissions] = useState({});
  const [employeeRolesState, setEmployeeRolesState] = useState({});

  const initializeDefaultPermissions = () => {
    const defaultPerms = [
      {
        id: "dashboard_view",
        name: "View Dashboard",
        module: "Dashboard",
        description: "Access to main dashboard",
        status: "Active",
      },
      {
        id: "emp_view",
        name: "View Employees",
        module: "Employee Management",
        description: "View employee list and details",
        status: "Active",
      },
      {
        id: "emp_add",
        name: "Add Employee",
        module: "Employee Management",
        description: "Create new employee records",
        status: "Active",
      },
      {
        id: "emp_edit",
        name: "Edit Employee",
        module: "Employee Management",
        description: "Modify employee information",
        status: "Active",
      },
      {
        id: "dept_view",
        name: "View Departments",
        module: "Department Management",
        description: "View department list",
        status: "Active",
      },
      {
        id: "dept_add",
        name: "Add Department",
        module: "Department Management",
        description: "Create new departments",
        status: "Active",
      },
    ];
    setPermissions(defaultPerms);
    localStorage.setItem("permissions", JSON.stringify(defaultPerms));
  };

  // Load from localStorage on mount
  useEffect(() => {
    const savedPermissions = localStorage.getItem("permissions");
    const savedLogs = localStorage.getItem("accessLogs");
    const savedRolePermissions = localStorage.getItem("rolePermissions");

    if (savedPermissions) {
      try {
        const perms = JSON.parse(savedPermissions);
        setPermissions(perms);
      } catch (e) {
        console.error("Error loading permissions:", e);
        initializeDefaultPermissions();
      }
    } else {
      initializeDefaultPermissions();
    }

    // Only initialize with sample logs if no saved logs exist
    const sampleLogs = [
      {
        id: "log_001",
        userName: "Admin User",
        roleId: "ROLE001",
        path: "/dashboard",
        action: "VIEW",
        ipAddress: "127.0.0.1",
        allowed: true,
        timestamp: "2026-01-31T08:00:00.000Z", // Fixed timestamp
      },
      {
        id: "log_002",
        userName: "Manager User",
        roleId: "ROLE002",
        path: "/employees",
        action: "VIEW",
        ipAddress: "127.0.0.1",
        allowed: true,
        timestamp: "2026-01-31T09:30:00.000Z", // Fixed timestamp
      },
      {
        id: "log_003",
        userName: "Employee User",
        roleId: "ROLE003",
        path: "/dashboard",
        action: "VIEW",
        ipAddress: "127.0.0.1",
        allowed: false,
        timestamp: "2026-01-31T10:45:00.000Z", // Fixed timestamp
      },
      {
        id: "log_004",
        userName: "Admin User",
        roleId: "ROLE001",
        path: "/departments",
        action: "VIEW",
        ipAddress: "127.0.0.1",
        allowed: true,
        timestamp: "2026-01-31T11:00:00.000Z", // Fixed timestamp
      },
      {
        id: "log_005",
        userName: "Manager User",
        roleId: "ROLE002",
        path: "/projects",
        action: "VIEW",
        ipAddress: "127.0.0.1",
        allowed: false,
        timestamp: "2026-01-31T11:15:00.000Z", // Fixed timestamp
      }
    ];

    let logsToSet = sampleLogs; // Default to sample logs

    if (savedLogs) {
      try {
        const parsedLogs = JSON.parse(savedLogs);
        // Use saved logs if they exist, don't merge
        if (parsedLogs.length > 0) {
          logsToSet = parsedLogs;
        }
      } catch (e) {
        console.error("Error loading access logs:", e);
      }
    } else {
      // Only save sample logs if no saved logs exist
      localStorage.setItem("accessLogs", JSON.stringify(logsToSet));
    }

    setAccessLogs(logsToSet);

    if (savedRolePermissions) {
      try {
        setRolePermissions(JSON.parse(savedRolePermissions));
      } catch (e) {
        console.error("Error loading role permissions:", e);
      }
    }

    // Load employee-specific permissions if present
    const savedEmployeeRoles = localStorage.getItem("employeeRoles");
    if (savedEmployeeRoles) {
      try {
        setEmployeeRolesState(JSON.parse(savedEmployeeRoles));
      } catch (e) {
        console.error("Error loading employeeRoles:", e);
      }
    }
  }, []);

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

  const addPermission = useCallback((permissionData) => {
    const newPermission = {
      id: `perm_${String(Date.now()).slice(-6)}`,
      ...permissionData,
    };
    setPermissions((prev) => {
      const updated = [...prev, newPermission];
      localStorage.setItem("permissions", JSON.stringify(updated));
      return updated;
    });
    showToast("Permission created successfully", "success");
    try {
      window.dispatchEvent(new CustomEvent('app:addNotification', { detail: { title: 'Permission created', body: `"${newPermission.name}" created.`, type: 'success' } }));
    } catch (e) {
      console.error('Failed to dispatch notification event', e);
    }
    return newPermission;
  }, [showToast]);

  const updatePermission = useCallback((permissionId, updatedData) => {
    setPermissions((prev) => {
      const updated = prev.map((perm) =>
        perm.id === permissionId ? { ...perm, ...updatedData } : perm
      );
      localStorage.setItem("permissions", JSON.stringify(updated));
      return updated;
    });
    showToast("Permission updated successfully", "success");
    try {
      window.dispatchEvent(new CustomEvent('app:addNotification', { detail: { title: 'Permission updated', body: `Permission updated.`, type: 'info' } }));
    } catch (e) {
      console.error('Failed to dispatch notification event', e);
    }
  }, [showToast]);

  const deletePermission = useCallback((permissionId) => {
    const permToDelete = permissions.find((p) => p.id === permissionId);
    setPermissions((prev) => {
      const updated = prev.filter((perm) => perm.id !== permissionId);
      localStorage.setItem("permissions", JSON.stringify(updated));
      return updated;
    });
    if (permToDelete) {
      showToast(`Permission "${permToDelete.name}" deleted`, "danger");
      try {
        window.dispatchEvent(new CustomEvent('app:addNotification', { detail: { title: 'Permission deleted', body: `"${permToDelete.name}" deleted.`, type: 'danger' } }));
      } catch (e) {
        console.error('Failed to dispatch notification event', e);
      }
    }
  }, [permissions, showToast]);

  const checkAccess = useCallback((roleIdOrPermissions, path) => {
    // Check if role has permission for the requested path
    // Can accept either roleId (will look up in rolePermissions) or an array of permissions
    let rolePerms = [];
    
    if (Array.isArray(roleIdOrPermissions)) {
      rolePerms = roleIdOrPermissions;
    } else {
      rolePerms = rolePermissions[roleIdOrPermissions] || [];
    }
    
    console.log("checkAccess called with:", { roleIdOrPermissions, rolePerms, path });
    
    // If role has "all" permission, they have access to everything
    if (rolePerms.includes("all")) {
      console.log("Access granted: has 'all' permission");
      return true;
    }
    
    // Map path to required permissions
    const pathPermissionMap = {
      "/dashboard": ["dashboard_view", "dashboard_export", "dashboard_customize"],
      "/employees": ["emp_view"],
      "/employees/add": ["emp_add"],
      "/employees/edit": ["emp_edit"],
      "/departments": ["dept_view"],
      "/departments/add": ["dept_add"],
    };
    
    const requiredPerms = pathPermissionMap[path];
    
    console.log("Required permissions for", path, ":", requiredPerms);
    
    // If no specific permissions required, allow access
    if (!requiredPerms) {
      console.log("Access granted: no specific permissions required");
      return true;
    }
    
    // Check if role has any of the required permissions
    const hasMatch = requiredPerms.some(perm => rolePerms.includes(perm));
    console.log("Permission match check:", { requiredPerms, rolePerms, hasMatch });
    return hasMatch;
  }, [rolePermissions]);

  const logAccessAttempt = useCallback((roleId, path, action, allowed, userName = "System") => {
    const log = {
      id: `log_${String(Date.now()).slice(-6)}`,
      userName,
      roleId,
      path,
      action,
      ipAddress: "127.0.0.1", // Mock IP for now
      allowed,
      timestamp: new Date().toISOString(),
    };
    setAccessLogs((prev) => {
      const updated = [...prev, log];
      localStorage.setItem("accessLogs", JSON.stringify(updated));
      return updated;
    });
  }, []);

  const getAccessLogs = useCallback((filter = {}) => {
    return accessLogs.filter((log) => {
      if (filter.userId && log.userId !== filter.userId) return false;
      if (filter.allowed !== undefined && log.allowed !== filter.allowed)
        return false;
      return true;
    });
  }, [accessLogs]);

  const updatePermissions = useCallback((roleId, permissionIds) => {
    setRolePermissions((prev) => {
      const updated = { ...prev, [roleId]: permissionIds };
      localStorage.setItem("rolePermissions", JSON.stringify(updated));
      return updated;
    });
    showToast("Permissions assigned to role successfully", "success");
  }, [showToast]);

  const updateEmployeeRoles = useCallback((newEmployeeRoles) => {
    try {
      localStorage.setItem('employeeRoles', JSON.stringify(newEmployeeRoles || {}));
    } catch (e) {
      console.error('Error saving employeeRoles to localStorage', e);
    }
    setEmployeeRolesState(newEmployeeRoles || {});
    // Dispatch an event so non-context consumers can react if needed
    try {
      window.dispatchEvent(new Event('employeeRolesUpdated'));
    } catch (e) {
      // ignore
    }
    showToast('Employee permissions updated', 'success');
  }, [showToast]);

  const value = {
    permissions,
    accessLogs,
    rolePermissions,
    // employeeRoles are stored in localStorage by AssignPermission; expose a getter and updater
    employeeRoles: employeeRolesState,
    getEmployeePermissions: (employeeId) => {
      try {
        return (employeeRolesState[employeeId]?.permissions) || [];
      } catch (e) {
        console.error('Error reading employeeRoles from state', e);
        return [];
      }
    },
    updateEmployeeRoles,
    addPermission,
    updatePermission,
    deletePermission,
    checkAccess,
    logAccessAttempt,
    getAccessLogs,
    updatePermissions,
    showToast,
    hideToast,
    toast,
  };

  return (
    <PermissionContext.Provider value={value}>{children}</PermissionContext.Provider>
  );
};
