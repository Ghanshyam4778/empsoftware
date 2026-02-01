
import { useState, useEffect, useCallback } from "react";
import { DepartmentContext } from "./DepartmentContextFile";

export const DepartmentProvider = ({ children }) => {
  const [toast, setToast] = useState({
    show: false,
    message: "",
    variant: "success",
  });

  const [departments, setDepartments] = useState(() => {
    // Try to load from localStorage
    const saved = localStorage.getItem('departments');
    if (saved) return JSON.parse(saved);
    
    // Initialize with sample data
    return [
      {
        id: "1",
        departmentId: "DEPT001",
        departmentName: "Information Technology",
        departmentCode: "IT",
        departmentHeadEmployeeId: "",
        departmentHeadName: "",
        departmentHeadEmail: "",
        departmentHeadPhone: "",
        departmentStatus: "Active",
        location: "Building A",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
      {
        id: "2",
        departmentId: "DEPT002",
        departmentName: "Human Resources",
        departmentCode: "HR",
        departmentHeadEmployeeId: "",
        departmentHeadName: "",
        departmentHeadEmail: "",
        departmentHeadPhone: "",
        departmentStatus: "Active",
        location: "Building A",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
      {
        id: "3",
        departmentId: "DEPT003",
        departmentName: "Finance",
        departmentCode: "FIN",
        departmentHeadEmployeeId: "",
        departmentHeadName: "",
        departmentHeadEmail: "",
        departmentHeadPhone: "",
        departmentStatus: "Active",
        location: "Building B",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
    ];
  });
  
  const [isLoading, setIsLoading] = useState(false);

  /* ---------------- TOAST FUNCTIONS ---------------- */
  const showToast = useCallback((message, variant = "success") => {
    setToast({ show: true, message, variant });
    try { window.dispatchEvent(new CustomEvent('app-toast', { detail: { message, variant } })); } catch (e) {}
  }, []);

  const hideToast = useCallback(() => {
    setToast((prev) => ({ ...prev, show: false }));
  }, []);

  /* ---------------- LOCAL STORAGE FUNCTIONS ---------------- */
  const saveToLocalStorage = useCallback((depts) => {
    try {
      localStorage.setItem('departments', JSON.stringify(depts));
    } catch (error) {
      console.error("Error saving to localStorage:", error);
    }
  }, []);

  /* ---------------- DEPARTMENT FUNCTIONS ---------------- */
  
  // Add new department
  const addDepartment = useCallback(async (departmentData) => {
    try {
      const newDepartment = {
        ...departmentData,
        id: departmentData.departmentId || `DEPT${String(Date.now()).slice(-6)}`,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      setDepartments((prevDepartments) => {
        const updated = [...prevDepartments, newDepartment];
        saveToLocalStorage(updated);
        return updated;
      });

      showToast("Department added successfully!", "success");
      return newDepartment;
    } catch (error) {
      console.error("Error adding department:", error);
      showToast("Error adding department", "danger");
      throw error;
    }
  }, [showToast, saveToLocalStorage]);

  // Update department
  const updateDepartment = useCallback(async (departmentData) => {
    try {
      setDepartments((prevDepartments) => {
        const updated = prevDepartments.map(dept => 
          (dept.departmentId === departmentData.departmentId || dept.id === departmentData.departmentId) 
            ? { 
                ...dept, 
                ...departmentData, 
                updatedAt: new Date().toISOString() 
              }
            : dept
        );
        saveToLocalStorage(updated);
        return updated;
      });
      showToast("Department updated successfully!", "info");
    } catch (error) {
      console.error("Error updating department:", error);
      showToast("Error updating department", "danger");
      throw error;
    }
  }, [showToast, saveToLocalStorage]);

  // Delete department
  const deleteDepartment = useCallback(async (departmentId) => {
    try {
      setDepartments((prevDepartments) => {
        const updated = prevDepartments.filter(dept => 
          dept.departmentId !== departmentId && dept.id !== departmentId
        );
        saveToLocalStorage(updated);
        return updated;
      });
      showToast("Department deleted successfully!", "danger");
    } catch (error) {
      console.error("Error deleting department:", error);
      showToast("Error deleting department", "danger");
      throw error;
    }
  }, [showToast, saveToLocalStorage]);

  // Get department by ID
  const getDepartmentById = useCallback(async (departmentId) => {
    try {
      return departments.find(dept => 
        dept.departmentId === departmentId || dept.id === departmentId
      ) || null;
    } catch (error) {
      console.error("Error getting department:", error);
      return null;
    }
  }, [departments]);

  // Get departments by status
  const getDepartmentsByStatus = useCallback(async (status) => {
    try {
      return departments.filter(dept => dept.departmentStatus === status);
    } catch (error) {
      console.error("Error fetching departments by status:", error);
      return [];
    }
  }, [departments]);

  // Get departments by type
  const getDepartmentsByType = useCallback(async (departmentType) => {
    try {
      return departments.filter(dept => dept.departmentType === departmentType);
    } catch (error) {
      console.error("Error fetching departments by type:", error);
      return [];
    }
  }, [departments]);

  // Get parent departments
  const getParentDepartments = useCallback(async () => {
    try {
      return departments.filter(dept => 
        !dept.parentDepartment || dept.parentDepartment === ""
      );
    } catch (error) {
      console.error("Error fetching parent departments:", error);
      return [];
    }
  }, [departments]);

  // Get child departments by parent
  const getChildDepartments = useCallback(async (parentDepartment) => {
    try {
      return departments.filter(dept => dept.parentDepartment === parentDepartment);
    } catch (error) {
      console.error("Error fetching child departments:", error);
      return [];
    }
  }, [departments]);

  // Search departments
  const searchDepartments = useCallback(async (searchTerm) => {
    try {
      if (!searchTerm.trim()) return departments;

      const searchString = searchTerm.toLowerCase();
      return departments.filter(dept => {
        const fieldsToSearch = [
          dept.departmentName,
          dept.departmentCode,
          dept.departmentId,
          dept.departmentHeadName,
          dept.departmentLocation,
          dept.departmentType,
          dept.departmentDescription
        ];

        return fieldsToSearch.some(field => 
          field && field.toString().toLowerCase().includes(searchString)
        );
      });
    } catch (error) {
      console.error("Error searching departments:", error);
      return [];
    }
  }, [departments]);

  // Get department statistics
  const getDepartmentStats = useCallback(() => {
    const stats = {
      total: departments.length,
      active: departments.filter(dept => dept.departmentStatus === "Active").length,
      inactive: departments.filter(dept => dept.departmentStatus === "Inactive").length,
      closed: departments.filter(dept => dept.departmentStatus === "Closed").length,
      
      // Department types
      technical: departments.filter(dept => dept.departmentType === "Technical").length,
      nonTechnical: departments.filter(dept => dept.departmentType === "Non-Technical").length,
      support: departments.filter(dept => dept.departmentType === "Support").length,
      administrative: departments.filter(dept => dept.departmentType === "Administrative").length,
      medical: departments.filter(dept => dept.departmentType === "Medical").length,
      operations: departments.filter(dept => dept.departmentType === "Operations").length,
    };

    // Calculate employee distribution by department
    const employeeDistribution = {};
    const totalEmployees = departments.reduce((sum, dept) => sum + (dept.currentEmployeeCount || 0), 0);
    
    departments.forEach(dept => {
      if (dept.departmentName && dept.currentEmployeeCount) {
        const percentage = totalEmployees > 0 
          ? ((dept.currentEmployeeCount / totalEmployees) * 100).toFixed(1)
          : 0;
        employeeDistribution[dept.departmentName] = {
          count: dept.currentEmployeeCount,
          percentage: parseFloat(percentage),
          vacant: dept.vacantPositions || 0
        };
      }
    });

    // Calculate budget distribution
    const totalBudget = departments.reduce((sum, dept) => sum + (parseFloat(dept.departmentBudget) || 0), 0);
    const budgetDistribution = {};
    
    departments.forEach(dept => {
      if (dept.departmentName && dept.departmentBudget) {
        const budget = parseFloat(dept.departmentBudget) || 0;
        const percentage = totalBudget > 0 
          ? ((budget / totalBudget) * 100).toFixed(1)
          : 0;
        budgetDistribution[dept.departmentName] = {
          budget: budget,
          percentage: parseFloat(percentage),
          expenseLimit: parseFloat(dept.expenseLimit) || 0
        };
      }
    });

    return {
      ...stats,
      employeeDistribution,
      budgetDistribution,
      totalEmployees,
      totalBudget,
      avgEmployeesPerDept: departments.length > 0 
        ? Math.round(totalEmployees / departments.length)
        : 0,
      vacancyRate: totalEmployees > 0 
        ? ((departments.reduce((sum, dept) => sum + (dept.vacantPositions || 0), 0) / totalEmployees) * 100).toFixed(1)
        : 0,
    };
  }, [departments]);

  // Auto-hide toast
  useEffect(() => {
    if (toast.show) {
      const timer = setTimeout(() => {
        hideToast();
      }, 3000);
      
      return () => clearTimeout(timer);
    }
  }, [toast.show, hideToast]);

  return (
    <DepartmentContext.Provider
      value={{
        /* Toast */
        toast,
        showToast,
        hideToast,

        /* Department Data */
        departments,
        isLoading,

        /* Department Functions */
        addDepartment,
        updateDepartment,
        deleteDepartment,
        getDepartmentById,
        getDepartmentsByStatus,
        getDepartmentsByType,
        getParentDepartments,
        getChildDepartments,
        searchDepartments,
        getDepartmentStats,
      }}
    >
      {children}
    </DepartmentContext.Provider>
  );
};

export default DepartmentProvider;