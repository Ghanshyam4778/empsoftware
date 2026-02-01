import React, { useEffect, useRef } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import "./App.css";

/* Context */
import { useEmployee } from "./context/hooks";
import { useDepartment } from "./context/hooks";
import { useProject } from "./context/hooks";
import { SettingsProvider } from "./context/SettingsContext";
import { ConfirmProvider } from "./context/ConfirmContext";
import GlobalToastProvider from "./context/GlobalToastProvider";
import { NotificationProvider } from "./context/NotificationContext";
import { EmailProvider } from "./context/EmailContext";
import { AuthProvider } from "./context/AuthContext";

/* Auth */
import Auth from "./Auth/Auth";

/* Layout */
import MainLayout from "./layout/MainLayout";

/* Pages */
import Dashboard from "./pages/dashboard/Dashboard";

import AddEmployee from "./pages/employee/AddEmployee";
import EditEmployee from "./pages/employee/EditEmployee";
import EmployeeList from "./pages/employee/EmployeeList";
import EmployeeDocuments from "./pages/employee/EmployeeDocuments";
import ActiveEmployees from "./pages/employee/ActiveEmployees";
import InactiveEmployees from "./pages/employee/InactiveEmployees";

import AddDepartment from "./pages/department/AddDepartment";
import DepartmentList from "./pages/department/ViewDepartments";
import DepartmentDetail from "./pages/department/DepartmentDetail";
import AssignManager from "./pages/department/Assignmanager";

import AccessControl from "./pages/roleandpermission/AccessControl";
import CreateRole from "./pages/roleandpermission/CreateRole";
import AssignPermission from "./pages/roleandpermission/AssignPermission";

import Notification from "./pages/notification/Notification";
import Email from "./pages/notification/Email";

// Project Pages
import CreateProject from "./pages/project/CreateProject";
import ProjectStatus from "./pages/project/ProjectStatus";
import ProjectTimeLine from "./pages/project/ProjectTimeLine";
import AssignProjectManager from "./pages/project/AssignProjectManager";

// Task Pages
import ViewTasks from "./pages/task/ViewTasks";
import CreateTask from "./pages/task/CreateTask";
import TaskDetail from "./pages/task/TaskDetail";

// Attendance & Leave Pages
import DailyAttendance from "./pages/attendance-leave/DailyAttendance";
import MonthlyAttendance from "./pages/attendance-leave/MonthlyAttendance";
import LeaveRequests from "./pages/attendance-leave/LeaveRequests";
import WorkFromHomeRequests from "./pages/attendance-leave/WorkFromHomeRequests";
import LeaveTypes from "./pages/attendance-leave/LeaveTypes";
import ApproveRejectLeave from "./pages/attendance-leave/ApproveRejectLeave";
import LeaveHistory from "./pages/attendance-leave/LeaveHistory";

// Performance Pages
import EmployeePerformance from "./pages/performance/EmployeePerformance";
import KPITracking from "./pages/performance/KPITracking";
import RatingsReviews from "./pages/performance/RatingsReviews";

// Payroll Pages
import SalaryStructure from "./pages/payroll/SalaryStructure";
import GenerateSalary from "./pages/payroll/GenerateSalary";
import Payslips from "./pages/payroll/Payslips";
import BonusDeductions from "./pages/payroll/BonusDeductions";

// Reports & Analytics Pages
import EmployeeReport from "./pages/reports-analytics/EmployeeReport";
import AttendanceReport from "./pages/reports-analytics/AttendanceReport";
import TaskCompletionReport from "./pages/reports-analytics/TaskCompletionReport";
import PerformanceReport from "./pages/reports-analytics/PerformanceReport";

// Settings Page
import { Settings } from "./pages/setting";
import Profile from "./pages/profile/Profile";
import ToastNotification from "./components/notification/ToastNotification";

// Protected Route Component - This will now have access to AuthContext
const ProtectedRoute = ({ element, isAuthenticated, loading }) => {
  if (loading) return <div className="d-flex align-items-center justify-content-center" style={{ minHeight: '100vh' }}>Loading...</div>;
  return isAuthenticated ? element : <Navigate to="/auth" replace />;
};

// Inner App Component that uses AuthContext
function AppContent() {
  const { toast: empToast, hideToast: hideEmpToast } = useEmployee();
  const { toast: deptToast, hideToast: hideDeptToast } = useDepartment();
  const { toast: projToast, hideToast: hideProjToast } = useProject();

  const activeToast = projToast.show ? projToast : (deptToast.show ? deptToast : empToast);
  const hideActiveToast = projToast.show ? hideProjToast : (deptToast.show ? hideDeptToast : hideEmpToast);

  // Dispatch a global notification event when a toast appears
  const lastNotifRef = useRef(null);
  useEffect(() => {
    if (activeToast?.show && activeToast?.message) {
      const key = `${activeToast.variant}::${activeToast.message}`;
      if (lastNotifRef.current !== key) {
        try {
          window.dispatchEvent(new CustomEvent('app:addNotification', { detail: { title: 'System', body: activeToast.message, type: activeToast.variant } }));
        } catch (e) {
          console.error('Failed to dispatch app:addNotification from App.jsx', e);
        }
        lastNotifRef.current = key;
      }
    }
  }, [activeToast]);

  return (
    <SettingsProvider>
      <ConfirmProvider>
        <GlobalToastProvider>
          <NotificationProvider>
            <EmailProvider>
              <>
                {/* Single Toast Notification */}
                <ToastNotification
                  show={activeToast.show}
                  message={activeToast.message}
                  variant={activeToast.variant}
                  onClose={hideActiveToast}
                />

                <BrowserRouter>
                  <Routes>
                    {/* Auth Routes */}
                    <Route path="/auth" element={<Auth />} />

                    {/* Protected Routes */}
                    <Route path="/" element={<MainLayout />}>
                      <Route index element={<Navigate to="/auth" replace />} />
                      <Route path="dashboard" element={<Dashboard />} />

                      <Route path="employees">
                        <Route path="all" element={<EmployeeList />} />
                        <Route path="add" element={<AddEmployee />} />
                        <Route path="edit/:id" element={<EditEmployee />} />
                        <Route path="documents" element={<EmployeeDocuments />} />
                        <Route path="active" element={<ActiveEmployees />} />
                        <Route path="inactive" element={<InactiveEmployees />} />
                      </Route>

                      {/* Department */}
                      <Route path="departments">
                        <Route path="all" element={<DepartmentList />} />
                        <Route path="view" element={<DepartmentList />} />
                        <Route path=":id" element={<DepartmentDetail />} />
                        <Route path="edit/:id" element={<AddDepartment />} />
                        <Route path="add" element={<AddDepartment />} />
                        <Route path="assign-manager" element={<AssignManager />} />
                      </Route>

                      {/* Roles & Permissions */}
                      <Route path="roles">
                        <Route path="access-control" element={<AccessControl />} />
                        <Route path="create" element={<CreateRole />} />
                        <Route path="assign-permissions" element={<AssignPermission />} />
                      </Route>

                      {/* Projects */}
                      <Route path="projects">
                        <Route path="all" element={<ProjectStatus />} />
                        <Route path="status" element={<ProjectStatus />} />
                        <Route path="create" element={<CreateProject />} />
                        <Route path="timeline" element={<ProjectTimeLine />} />
                        <Route path="assign-manager" element={<AssignProjectManager />} />
                      </Route>

                      {/* Tasks */}
                      <Route path="tasks">
                        <Route path="list" element={<ViewTasks />} />
                        <Route path="create" element={<CreateTask />} />
                        <Route path="edit/:id" element={<CreateTask />} />
                        <Route path="detail/:id" element={<TaskDetail />} />
                      </Route>

                      {/* Attendance */}
                      <Route path="attendance">
                        <Route path="daily" element={<DailyAttendance />} />
                        <Route path="monthly" element={<MonthlyAttendance />} />
                        <Route path="leave-requests" element={<LeaveRequests />} />
                        <Route path="work-from-home" element={<WorkFromHomeRequests />} />
                      </Route>

                      {/* Leave */}
                      <Route path="leave">
                        <Route path="types" element={<LeaveTypes />} />
                        <Route path="approve-reject" element={<ApproveRejectLeave />} />
                        <Route path="history" element={<LeaveHistory />} />
                      </Route>

                      {/* Performance */}
                      <Route path="performance">
                        <Route path="employee" element={<EmployeePerformance />} />
                        <Route path="kpi" element={<KPITracking />} />
                        <Route path="ratings" element={<RatingsReviews />} />
                      </Route>

                      {/* Payroll */}
                      <Route path="payroll">
                        <Route path="salary-structure" element={<SalaryStructure />} />
                        <Route path="generate-salary" element={<GenerateSalary />} />
                        <Route path="payslips" element={<Payslips />} />
                        <Route path="bonus-deductions" element={<BonusDeductions />} />
                      </Route>

                      {/* Reports & Analytics */}
                      <Route path="reports">
                        <Route path="employee" element={<EmployeeReport />} />
                        <Route path="attendance" element={<AttendanceReport />} />
                        <Route path="task-completion" element={<TaskCompletionReport />} />
                        <Route path="performance" element={<PerformanceReport />} />
                      </Route>

                      <Route path="notifications" element={<Notification />} />
                      <Route path="emails" element={<Email />} />
                      <Route path="settings" element={<Settings />} />
                      <Route path="profile" element={<Profile />} />
                    </Route>

                    {/* Redirect unknown routes to auth if not authenticated, else to dashboard */}
                    <Route path="*" element={<Navigate to="/auth" replace />} />
                  </Routes>
                </BrowserRouter>
              </>
            </EmailProvider>
          </NotificationProvider>
        </GlobalToastProvider>
      </ConfirmProvider>
    </SettingsProvider>
  );
}

// Outer App Component that wraps with AuthProvider
function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}
export default App;