import { useState, useEffect } from "react";
import { ProjectContext } from "./ProjectContextFile";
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
  getDoc,
} from "firebase/firestore";
import { db } from "../config";

export const ProjectProvider = ({ children }) => {
  const [toast, setToast] = useState({
    show: false,
    message: "",
    variant: "success",
  });

  const [projects, setProjects] = useState([
    {
      id: "1",
      projectId: "PROJ001",
      projectName: "Website Redesign",
      projectCode: "WR-2025",
      projectDescription: "Complete redesign of company website",
      projectStatus: "In Progress",
      projectPriority: "High",
      projectType: "External",
      projectStartDate: "2025-01-01",
      expectedEndDate: "2025-03-31",
      projectDuration: 90,
      projectManagerId: "EMP001",
      projectManagerName: "John Smith",
      projectManagerEmail: "john.smith@company.com",
      requiredSkills: ["React", "Node.js", "Database Design"],
      milestones: [
        { id: "m1", name: "Design Phase", startDate: "2025-01-01", endDate: "2025-01-31", status: "Completed" },
        { id: "m2", name: "Development Phase", startDate: "2025-02-01", endDate: "2025-03-15", status: "In Progress" }
      ],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: "2",
      projectId: "PROJ002",
      projectName: "Mobile App Development",
      projectCode: "MAD-2025",
      projectDescription: "Development of new mobile application",
      projectStatus: "In Progress",
      projectPriority: "Medium",
      projectType: "Internal",
      projectStartDate: "2025-02-01",
      expectedEndDate: "2025-05-31",
      projectDuration: 120,
      projectManagerId: "EMP002",
      projectManagerName: "Sarah Johnson",
      projectManagerEmail: "sarah.johnson@company.com",
      requiredSkills: ["React Native", "Flutter", "API Integration"],
      milestones: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: "3",
      projectId: "PROJ003",
      projectName: "Database Migration",
      projectCode: "DBM-2025",
      projectDescription: "Migration from legacy database to modern cloud solution",
      projectStatus: "Delayed",
      projectPriority: "Critical",
      projectType: "Internal",
      projectStartDate: "2024-12-15",
      expectedEndDate: "2025-02-28",
      projectDuration: 75,
      projectManagerId: "EMP003",
      projectManagerName: "Mike Davis",
      projectManagerEmail: "mike.davis@company.com",
      requiredSkills: ["Database Management", "Cloud Architecture", "SQL"],
      milestones: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
  ]);
  const [isLoading, setIsLoading] = useState(false);

  /* ---------------- TOAST FUNCTIONS ---------------- */
  const showToast = (message, variant = "success") => {
    setToast({ show: true, message, variant });
    setTimeout(() => {
      setToast({ show: false, message: "", variant: "success" });
    }, 3000);
      try { window.dispatchEvent(new CustomEvent('app-toast', { detail: { message, variant } })); } catch(e){}
    };

  const hideToast = () => {
    setToast({ ...toast, show: false });
  };

  /* ---------------- PROJECT FUNCTIONS ---------------- */

  // Fetch all projects from Firebase
  useEffect(() => {
    const fetchProjects = async () => {
      try {
        setIsLoading(true);
        const q = query(collection(db, "projects"), orderBy("createdAt", "desc"));
        
        const unsubscribe = onSnapshot(q, (snapshot) => {
          const projectsList = snapshot.docs.map((doc) => ({
            ...doc.data(),
            id: doc.id,
          }));
          setProjects(projectsList);
        });

        return unsubscribe;
      } catch (error) {
        console.error("Error fetching projects:", error);
        showToast("Error fetching projects", "danger");
      } finally {
        setIsLoading(false);
      }
    };

    fetchProjects();
  }, []);

  // Add new project
  const addProject = async (projectData) => {
    try {
      setIsLoading(true);
      const docRef = await addDoc(collection(db, "projects"), {
        ...projectData,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      });

      showToast("Project created successfully", "success");
      return docRef.id;
    } catch (error) {
      console.error("Error adding project:", error);
      showToast("Error creating project", "danger");
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  // Update project
  const updateProject = async (projectId, updates) => {
    try {
      setIsLoading(true);
      const projectRef = doc(db, "projects", projectId);
      
      await updateDoc(projectRef, {
        ...updates,
        updatedAt: new Date().toISOString(),
      });

      showToast("Project updated successfully", "success");
    } catch (error) {
      console.error("Error updating project:", error);
      showToast("Error updating project", "danger");
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  // Delete project
  const deleteProject = async (projectId) => {
    try {
      setIsLoading(true);
      await deleteDoc(doc(db, "projects", projectId));
      showToast("Project deleted successfully", "success");
    } catch (error) {
      console.error("Error deleting project:", error);
      showToast("Error deleting project", "danger");
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  // Get project by ID
  const getProjectById = async (projectId) => {
    try {
      const projectRef = doc(db, "projects", projectId);
      const projectSnap = await getDoc(projectRef);
      
      if (projectSnap.exists()) {
        return {
          ...projectSnap.data(),
          id: projectSnap.id,
        };
      }
      return null;
    } catch (error) {
      console.error("Error getting project:", error);
      return null;
    }
  };

  // Get projects by manager ID
  const getProjectsByManager = (managerId) => {
    return projects.filter((project) => project.projectManagerId === managerId);
  };

  // Get projects by status
  const getProjectsByStatus = (status) => {
    return projects.filter((project) => project.projectStatus === status);
  };

  const value = {
    toast,
    projects,
    isLoading,
    showToast,
    hideToast,
    addProject,
    updateProject,
    deleteProject,
    getProjectById,
    getProjectsByManager,
    getProjectsByStatus,
  };

  return (
    <ProjectContext.Provider value={value}>
      {children}
    </ProjectContext.Provider>
  );
};

export default ProjectProvider;
