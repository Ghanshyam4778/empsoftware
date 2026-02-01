import { useState, useEffect } from "react";
import { EmployeeContext } from "./EmployeeContextFile";
import { 
  collection, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  doc, 
  onSnapshot,
  query,
  where,
  orderBy,
  getDocs,
  getDoc
} from "firebase/firestore";
import { 
  ref, 
  uploadBytes, 
  getDownloadURL,
  deleteObject 
} from "firebase/storage";
import { db, storage } from "../config";

export const EmployeeProvider = ({ children }) => {
  const [toast, setToast] = useState({
    show: false,
    message: "",
    variant: "success",
  });

  const [employees, setEmployees] = useState([
    {
      id: "1",
      employeeId: "EMP001",
      employeeName: "John Smith",
      designation: "Senior Manager",
      department: "IT",
      email: "john.smith@company.com",
      phone: "+1 (555) 123-4567",
      employeeStatus: "Active",
      experienceYears: 8,
      skills: ["React", "Node.js", "Team Leadership"],
    },
    {
      id: "2",
      employeeId: "EMP002",
      employeeName: "Sarah Johnson",
      designation: "Project Manager",
      department: "Operations",
      email: "sarah.johnson@company.com",
      phone: "+1 (555) 234-5678",
      employeeStatus: "Active",
      experienceYears: 6,
      skills: ["Project Management", "Agile", "Budget Planning"],
    },
    {
      id: "3",
      employeeId: "EMP003",
      employeeName: "Mike Davis",
      designation: "Director",
      department: "Finance",
      email: "mike.davis@company.com",
      phone: "+1 (555) 345-6789",
      employeeStatus: "Active",
      experienceYears: 10,
      skills: ["Database Management", "Cloud Architecture", "SQL"],
    },
    {
      id: "4",
      employeeId: "EMP004",
      employeeName: "Emily Wilson",
      designation: "Team Lead",
      department: "IT",
      email: "emily.wilson@company.com",
      phone: "+1 (555) 456-7890",
      employeeStatus: "Active",
      experienceYears: 5,
      skills: ["Cloud Services", "Infrastructure", "DevOps"],
    },
    {
      id: "5",
      employeeId: "EMP005",
      employeeName: "David Brown",
      designation: "Senior Manager",
      department: "HR",
      email: "david.brown@company.com",
      phone: "+1 (555) 567-8901",
      employeeStatus: "Active",
      experienceYears: 7,
      skills: ["Recruitment", "Employee Relations", "Training"],
    },
  ]);
  const [isLoading, setIsLoading] = useState(false);

  /* ---------------- TOAST FUNCTIONS ---------------- */
  const showToast = (message, variant = "success") => {
    setToast({ show: true, message, variant });
    setTimeout(() => {
      setToast({ show: false, message: "", variant: "success" });
    }, 3000);
  };

  const hideToast = () => {
    setToast({ ...toast, show: false });
  };

  /* ---------------- FIREBASE FUNCTIONS ---------------- */
  
  // Upload employee photo
  const uploadEmployeePhoto = async (employeeId, file) => {
    try {
      if (!file) return null;
      
      const fileName = `employee-photos/${employeeId}_${Date.now()}_${file.name}`;
      const storageRef = ref(storage, fileName);
      await uploadBytes(storageRef, file);
      const downloadURL = await getDownloadURL(storageRef);
      
      return downloadURL;
    } catch (error) {
      console.error("Error uploading photo:", error);
      showToast("Error uploading photo", "danger");
      throw error;
    }
  };

  // Upload employee document
  const uploadEmployeeDocument = async (employeeId, documentType, file) => {
    try {
      if (!file) return null;
      
      const fileName = `employee-documents/${employeeId}/${documentType}_${Date.now()}_${file.name}`;
      const storageRef = ref(storage, fileName);
      await uploadBytes(storageRef, file);
      const downloadURL = await getDownloadURL(storageRef);
      
      return downloadURL;
    } catch (error) {
      console.error("Error uploading document:", error);
      showToast(`Error uploading ${documentType}`, "danger");
      throw error;
    }
  };

  // Delete old file from storage
  const deleteFileFromStorage = async (fileUrl) => {
    try {
      if (!fileUrl) return;
      
      const fileRef = ref(storage, fileUrl);
      await deleteObject(fileRef);
    } catch (error) {
      console.error("Error deleting file:", error);
    }
  };

  /* ---------------- EMPLOYEE FUNCTIONS ---------------- */
  
  // Fetch all employees from Firebase
  useEffect(() => {
    const fetchEmployees = async () => {
      setIsLoading(true);
      try {
        const employeesRef = collection(db, "employees");
        const q = query(employeesRef, orderBy("createdAt", "desc"));
        
        const unsubscribe = onSnapshot(q, (querySnapshot) => {
          const employeesData = [];
          querySnapshot.forEach((doc) => {
            employeesData.push({ id: doc.id, ...doc.data() });
          });
          setEmployees(employeesData);
          setIsLoading(false);
        });

        return () => unsubscribe();
      } catch (error) {
        console.error("Error fetching employees:", error);
        setIsLoading(false);
        showToast("Error loading employees", "danger");
      }
    };

    fetchEmployees();
  }, []);

  // Add new employee
  const addEmployee = async (employeeData) => {
    try {
      const employeesRef = collection(db, "employees");
      const newEmployee = {
        ...employeeData,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      
      const docRef = await addDoc(employeesRef, newEmployee);
      showToast("Employee added successfully!", "success");
      return { id: docRef.id, ...newEmployee };
    } catch (error) {
      console.error("Error adding employee:", error);
      showToast("Error adding employee", "danger");
      throw error;
    }
  };

  // Update employee
  const updateEmployee = async (employeeId, updatedData) => {
    try {
      const employeeRef = doc(db, "employees", employeeId);
      await updateDoc(employeeRef, {
        ...updatedData,
        updatedAt: new Date().toISOString(),
      });
      showToast("Employee updated successfully!", "info");
    } catch (error) {
      console.error("Error updating employee:", error);
      showToast("Error updating employee", "danger");
      throw error;
    }
  };

  // Delete employee
  const deleteEmployee = async (employeeId) => {
    try {
      // First get the employee data to delete associated files
      const employeeRef = doc(db, "employees", employeeId);
      const employeeSnap = await getDoc(employeeRef);
      
      if (employeeSnap.exists()) {
        const employeeData = employeeSnap.data();
        
        // Delete employee photo if exists
        if (employeeData.employeePhotoUrl) {
          await deleteFileFromStorage(employeeData.employeePhotoUrl);
        }
        
        // Delete documents if they exist
        if (employeeData.documents) {
          for (const [, url] of Object.entries(employeeData.documents)) {
            if (url) {
              await deleteFileFromStorage(url);
            }
          }
        }
      }
      
      // Delete the employee document
      await deleteDoc(employeeRef);
      showToast("Employee deleted successfully!", "danger");
    } catch (error) {
      console.error("Error deleting employee:", error);
      showToast("Error deleting employee", "danger");
      throw error;
    }
  };

  // Get employee by ID
  const getEmployeeById = async (employeeId) => {
    try {
      // First try to find by Firestore document ID
      const employeeRef = doc(db, "employees", employeeId);
      const employeeSnap = await getDoc(employeeRef);
      
      if (employeeSnap.exists()) {
        return { id: employeeSnap.id, ...employeeSnap.data() };
      }
      
      // If not found by document ID, try by employeeId field
      const employeesRef = collection(db, "employees");
      const q = query(employeesRef, where("employeeId", "==", employeeId));
      const querySnapshot = await getDocs(q);
      
      if (!querySnapshot.empty) {
        const doc = querySnapshot.docs[0];
        return { id: doc.id, ...doc.data() };
      }
      return null;
    } catch (error) {
      console.error("Error getting employee:", error);
      return null;
    }
  };

  // Get employees by status
  const getEmployeesByStatus = async (status) => {
    try {
      const employeesRef = collection(db, "employees");
      const q = query(
        employeesRef, 
        where("employmentStatus", "==", status),
        orderBy("createdAt", "desc")
      );
      
      const querySnapshot = await getDocs(q);
      const employeesData = [];
      querySnapshot.forEach((doc) => {
        employeesData.push({ id: doc.id, ...doc.data() });
      });
      return employeesData;
    } catch (error) {
      console.error("Error fetching employees by status:", error);
      return [];
    }
  };

  // Get employees by department
  const getEmployeesByDepartment = async (department) => {
    try {
      const employeesRef = collection(db, "employees");
      const q = query(
        employeesRef, 
        where("department", "==", department),
        orderBy("createdAt", "desc")
      );
      
      const querySnapshot = await getDocs(q);
      const employeesData = [];
      querySnapshot.forEach((doc) => {
        employeesData.push({ id: doc.id, ...doc.data() });
      });
      return employeesData;
    } catch (error) {
      console.error("Error fetching employees by department:", error);
      return [];
    }
  };

  // Search employees
  const searchEmployees = async (searchTerm) => {
    try {
      const employeesRef = collection(db, "employees");
      const querySnapshot = await getDocs(employeesRef);
      
      const employeesData = [];
      querySnapshot.forEach((doc) => {
        const data = doc.data();
        const searchString = searchTerm.toLowerCase();
        
        // Search in multiple fields
        if (
          data.firstName?.toLowerCase().includes(searchString) ||
          data.lastName?.toLowerCase().includes(searchString) ||
          data.employeeId?.toLowerCase().includes(searchString) ||
          data.designation?.toLowerCase().includes(searchString) ||
          data.department?.toLowerCase().includes(searchString) ||
          data.officialEmail?.toLowerCase().includes(searchString)
        ) {
          employeesData.push({ id: doc.id, ...data });
        }
      });
      
      return employeesData;
    } catch (error) {
      console.error("Error searching employees:", error);
      return [];
    }
  };

  // Get employee statistics
  const getEmployeeStats = () => {
    const stats = {
      total: employees.length,
      active: employees.filter(emp => emp.employmentStatus === "Active").length,
      inactive: employees.filter(emp => 
        emp.employmentStatus === "Terminated" || 
        emp.employmentStatus === "Resigned"
      ).length,
      onHold: employees.filter(emp => emp.employmentStatus === "On Hold").length,
      fullTime: employees.filter(emp => emp.employeeType === "Full Time").length,
      partTime: employees.filter(emp => emp.employeeType === "Part Time").length,
      contract: employees.filter(emp => emp.employeeType === "Contract").length,
      intern: employees.filter(emp => emp.employeeType === "Intern").length,
    };

    // Department distribution
    const departments = {};
    employees.forEach(emp => {
      if (emp.department) {
        departments[emp.department] = (departments[emp.department] || 0) + 1;
      }
    });

    return {
      ...stats,
      departments,
      turnoverRate: employees.length > 0 ? 
        (stats.inactive / employees.length * 100).toFixed(1) : 0,
      avgTenure: calculateAvgTenure(),
    };
  };

  // Calculate average tenure
  const calculateAvgTenure = () => {
    const activeEmployees = employees.filter(emp => emp.employmentStatus === "Active");
    if (activeEmployees.length === 0) return 0;

    const totalMonths = activeEmployees.reduce((acc, emp) => {
      if (emp.dateOfJoining) {
        const joinDate = new Date(emp.dateOfJoining);
        const today = new Date();
        const months = (today.getFullYear() - joinDate.getFullYear()) * 12 + 
                      (today.getMonth() - joinDate.getMonth());
        return acc + Math.max(months, 0);
      }
      return acc;
    }, 0);

    return Math.round(totalMonths / activeEmployees.length);
  };

  return (
    <EmployeeContext.Provider
      value={{
        /* Toast */
        toast,
        showToast,
        hideToast,

        /* Employee Data */
        employees,
        isLoading,

        /* Firebase Functions */
        uploadEmployeePhoto,
        uploadEmployeeDocument,

        /* Employee Functions */
        addEmployee,
        updateEmployee,
        deleteEmployee,
        getEmployeeById,
        getEmployeesByStatus,
        getEmployeesByDepartment,
        searchEmployees,
        getEmployeeStats,
      }}
    >
      {children}
    </EmployeeContext.Provider>
  );
};

export default EmployeeProvider;