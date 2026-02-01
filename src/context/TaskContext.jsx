import { useState, useEffect } from "react";
import { TaskContext } from "./TaskContextFile";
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

export const TaskProvider = ({ children }) => {
  const [toast, setToast] = useState({
    show: false,
    message: "",
    variant: "success",
  });

  const [tasks, setTasks] = useState([
    {
      id: "1",
      taskId: "TASK001",
      taskName: "Homepage Design",
      description: "Design homepage mockups",
      projectId: "PROJ001",
      assignedToId: "EMP001",
      assignedToName: "John Smith",
      startDate: "2025-01-01",
      deadline: "2025-01-15",
      status: "Completed",
      priority: "High",
      isMilestone: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: "2",
      taskId: "TASK002",
      taskName: "Backend API Setup",
      description: "Setup REST API endpoints",
      projectId: "PROJ001",
      assignedToId: "EMP003",
      assignedToName: "Mike Davis",
      startDate: "2025-02-01",
      deadline: "2025-02-28",
      status: "In Progress",
      priority: "High",
      isMilestone: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: "3",
      taskId: "TASK003",
      taskName: "Database Schema",
      description: "Design database schema",
      projectId: "PROJ002",
      assignedToId: "EMP002",
      assignedToName: "Sarah Johnson",
      startDate: "2025-02-01",
      deadline: "2025-02-15",
      status: "Not Started",
      priority: "Medium",
      isMilestone: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: "4",
      taskId: "TASK004",
      taskName: "Data Backup & Migration",
      description: "Backup legacy database and prepare migration",
      projectId: "PROJ003",
      assignedToId: "EMP003",
      assignedToName: "Mike Davis",
      startDate: "2024-12-15",
      deadline: "2025-01-31",
      status: "In Progress",
      priority: "Critical",
      isMilestone: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: "5",
      taskId: "TASK005",
      taskName: "Frontend Development",
      description: "Build frontend UI components",
      projectId: "PROJ002",
      assignedToId: "EMP001",
      assignedToName: "John Smith",
      startDate: "2025-02-15",
      deadline: "2025-04-15",
      status: "Not Started",
      priority: "High",
      isMilestone: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: "6",
      taskId: "TASK006",
      taskName: "Testing & QA",
      description: "Perform comprehensive testing",
      projectId: "PROJ001",
      assignedToId: "EMP004",
      assignedToName: "Lisa Anderson",
      startDate: "2025-03-01",
      deadline: "2025-03-25",
      status: "Not Started",
      priority: "High",
      isMilestone: false,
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

  /* ---------------- TASK FUNCTIONS ---------------- */

  // Fetch all tasks from Firebase
  useEffect(() => {
    const fetchTasks = async () => {
      try {
        setIsLoading(true);
        const q = query(collection(db, "tasks"), orderBy("createdAt", "desc"));
        
        const unsubscribe = onSnapshot(q, (snapshot) => {
          const tasksList = snapshot.docs.map((doc) => ({
            ...doc.data(),
            id: doc.id,
          }));
          setTasks(tasksList);
        });

        return unsubscribe;
      } catch (error) {
        console.error("Error fetching tasks:", error);
        showToast("Error fetching tasks", "danger");
      } finally {
        setIsLoading(false);
      }
    };

    fetchTasks();
  }, []);

  // Add new task
  const addTask = async (taskData) => {
    try {
      setIsLoading(true);
      const docRef = await addDoc(collection(db, "tasks"), {
        ...taskData,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      });

      showToast("Task created successfully", "success");
      return docRef.id;
    } catch (error) {
      console.error("Error adding task:", error);
      showToast("Error creating task", "danger");
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  // Update task
  const updateTask = async (taskId, updates) => {
    try {
      setIsLoading(true);
      const taskRef = doc(db, "tasks", taskId);
      
      await updateDoc(taskRef, {
        ...updates,
        updatedAt: new Date().toISOString(),
      });

      showToast("Task updated successfully", "success");
    } catch (error) {
      console.error("Error updating task:", error);
      showToast("Error updating task", "danger");
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  // Delete task
  const deleteTask = async (taskId) => {
    try {
      setIsLoading(true);
      await deleteDoc(doc(db, "tasks", taskId));
      showToast("Task deleted successfully", "success");
    } catch (error) {
      console.error("Error deleting task:", error);
      showToast("Error deleting task", "danger");
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  // Get task by ID
  const getTaskById = async (taskId) => {
    try {
      const taskRef = doc(db, "tasks", taskId);
      const taskSnap = await getDoc(taskRef);
      
      if (taskSnap.exists()) {
        return {
          ...taskSnap.data(),
          id: taskSnap.id,
        };
      }
      return null;
    } catch (error) {
      console.error("Error getting task:", error);
      return null;
    }
  };

  // Get tasks by project ID
  const getTasksByProject = (projectId) => {
    return tasks.filter((task) => task.projectId === projectId);
  };

  // Get tasks by assignee
  const getTasksByAssignee = (employeeId) => {
    return tasks.filter((task) => task.assignedToId === employeeId);
  };

  // Get tasks by status
  const getTasksByStatus = (status) => {
    return tasks.filter((task) => task.status === status);
  };

  // Get overdue tasks
  const getOverdueTasks = () => {
    const today = new Date();
    return tasks.filter(
      (task) =>
        new Date(task.deadline) < today && task.status !== "Completed"
    );
  };

  const value = {
    toast,
    tasks,
    isLoading,
    showToast,
    hideToast,
    addTask,
    updateTask,
    deleteTask,
    getTaskById,
    getTasksByProject,
    getTasksByAssignee,
    getTasksByStatus,
    getOverdueTasks,
  };

  return (
    <TaskContext.Provider value={value}>
      {children}
    </TaskContext.Provider>
  );
};

export default TaskProvider;
