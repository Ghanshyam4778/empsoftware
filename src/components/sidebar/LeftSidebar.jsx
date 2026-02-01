import React from "react";
import { Nav, Offcanvas, Accordion } from "react-bootstrap";
import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  Users,
  Building,
  Shield,
  FolderKanban,
  CheckSquare,
  Calendar,
  FileText,
  TrendingUp,
  CreditCard,
  BarChart3,
  Bell,
  Settings,
  User,
  LogOut,
  PlusCircle,
  Eye,
  Edit,
  File,
  UserCheck,
  UserX,
  UserCog,
  Key,
  Clock,
  Download,
  Star,
  PieChart,
} from "lucide-react";
import { useAuth, useEmployee, usePermission } from "../../context/hooks";
import "./LeftSidebar.css";

const LeftSidebar = ({ show, handleClose }) => {
  const { user } = useAuth();
  const { employees } = useEmployee();
  const { getEmployeePermissions } = usePermission();

  const currentEmployee = employees?.find(emp => emp.email === user?.email || emp.officialEmail === user?.email);
  const employeePerms = currentEmployee ? getEmployeePermissions(currentEmployee.id) : [];

  const isEmployee = user?.role === "employee";

  const hasPerm = (permId) => {
    if (!user) return false;
    if (user.role === "admin") return true;
    if (!permId) return true;
    return (employeePerms || []).includes(permId);
  };

  const handleLogout = (e) => {
    e.preventDefault();
    console.log("Logging out...");
  };

  const sidebarContent = (
    <div className="sidebar-container">
      <div className="sidebar-logo-section">
        <Building size={35} className="me-3 text-info" />
        <span className="fs-6 fw-bold text-uppercase text-white">
          Employee Management System
        </span>
      </div>

      <Nav className="sidebar-nav-list custom-scrollbar flex-column flex-grow-1 px-2">
        {/* DASHBOARD - Simple Link (no dropdown) */}
        <Nav.Link
          as={NavLink}
          to="/dashboard"
          onClick={handleClose}
          className="nav-item-custom"
        >
          <LayoutDashboard className="me-3" size={20} /> Dashboard
        </Nav.Link>

        <Accordion className="sidebar-accordion">
          {/* EMPLOYEE MANAGEMENT */}
          <Accordion.Item eventKey="employee-management">
            <Accordion.Header>
              <Users className="me-3" size={20} /> Employee
            </Accordion.Header>
            <Accordion.Body>
              {hasPerm("emp_add") && (
                <Nav.Link
                  as={NavLink}
                  to="/employees/add"
                  onClick={handleClose}
                  className="nav-item-custom sub-item"
                >
                  <PlusCircle className="me-2" size={16} />
                  Add Employee
                </Nav.Link>
              )}
              <Nav.Link
                as={NavLink}
                to="/employees/all"
                onClick={handleClose}
                className="nav-item-custom sub-item"
              >
                <Eye className="me-2" size={16} />
                {isEmployee ? "My Profile & Team" : "All Employees"}
              </Nav.Link>
              {hasPerm("emp_view") && (
                <Nav.Link
                  as={NavLink}
                  to="/employees/documents"
                  onClick={handleClose}
                  className="nav-item-custom sub-item"
                >
                  <File className="me-2" size={16} />
                  Employee Documents
                </Nav.Link>
              )}
              {hasPerm("emp_view") && (
                <Nav.Link
                  as={NavLink}
                  to="/employees/active"
                  onClick={handleClose}
                  className="nav-item-custom sub-item"
                >
                  <UserCheck className="me-2" size={16} />
                  Active Employees
                </Nav.Link>
              )}
              {hasPerm("emp_view") && (
                <Nav.Link
                  as={NavLink}
                  to="/employees/inactive"
                  onClick={handleClose}
                  className="nav-item-custom sub-item"
                >
                  <UserX className="me-2" size={16} />
                  Inactive Employees
                </Nav.Link>
              )}
            </Accordion.Body>
          </Accordion.Item>

          {/* DEPARTMENT MANAGEMENT */}
          <Accordion.Item eventKey="department-management">
            <Accordion.Header>
              <Building className="me-3" size={20} /> Department
            </Accordion.Header>
            <Accordion.Body>
              {hasPerm("dept_add") && (
                <Nav.Link
                  as={NavLink}
                  to="/departments/add"
                  onClick={handleClose}
                  className="nav-item-custom sub-item"
                >
                  <PlusCircle className="me-2" size={16} />
                  Add Department
                </Nav.Link>
              )}
              {hasPerm("dept_assign") && (
                <Nav.Link
                  as={NavLink}
                  to="/departments/assign-manager"
                  onClick={handleClose}
                  className="nav-item-custom sub-item"
                >
                  <UserCog className="me-2" size={16} />
                  Assign Manager
                </Nav.Link>
              )}
              <Nav.Link
                as={NavLink}
                to="/departments/view"
                onClick={handleClose}
                className="nav-item-custom sub-item"
              >
                <Eye className="me-2" size={16} />
                View Departments
              </Nav.Link>
            </Accordion.Body>
          </Accordion.Item>

          {/* ROLE & PERMISSION - Only for Admin */}
          {hasPerm("sys_roles") && (
            <Accordion.Item eventKey="role-permission">
              <Accordion.Header>
                <Shield className="me-3" size={20} /> Role & Permission
              </Accordion.Header>
              <Accordion.Body>
                <Nav.Link
                  as={NavLink}
                  to="/roles/create"
                  onClick={handleClose}
                  className="nav-item-custom sub-item"
                >
                  <PlusCircle className="me-2" size={16} />
                  Create Roles
                </Nav.Link>
                <Nav.Link
                  as={NavLink}
                  to="/roles/assign-permissions"
                  onClick={handleClose}
                  className="nav-item-custom sub-item"
                >
                  <Key className="me-2" size={16} />
                  Assign Permissions
                </Nav.Link>
                <Nav.Link
                  as={NavLink}
                  to="/roles/access-control"
                  onClick={handleClose}
                  className="nav-item-custom sub-item"
                >
                  <Shield className="me-2" size={16} />
                  Access Control
                </Nav.Link>
              </Accordion.Body>
            </Accordion.Item>
          )}

          {/* PROJECT MANAGEMENT */}
          <Accordion.Item eventKey="project-management">
            <Accordion.Header>
              <FolderKanban className="me-3" size={20} /> Project
            </Accordion.Header>
            <Accordion.Body>
              {!isEmployee && (
                <>
                  <Nav.Link
                    as={NavLink}
                    to="/projects/create"
                    onClick={handleClose}
                    className="nav-item-custom sub-item"
                  >
                    <PlusCircle className="me-2" size={16} />
                    Create Project
                  </Nav.Link>
                  <Nav.Link
                    as={NavLink}
                    to="/projects/assign-manager"
                    onClick={handleClose}
                    className="nav-item-custom sub-item"
                  >
                    <UserCog className="me-2" size={16} />
                    Assign Project Manager
                  </Nav.Link>
                </>
              )}
              <Nav.Link
                as={NavLink}
                to="/projects/status"
                onClick={handleClose}
                className="nav-item-custom sub-item"
              >
                <Clock className="me-2" size={16} />
                {isEmployee ? "My Projects" : "Project Status"}
              </Nav.Link>
              {!isEmployee && (
                <Nav.Link
                  as={NavLink}
                  to="/projects/timeline"
                  onClick={handleClose}
                  className="nav-item-custom sub-item"
                >
                  <Calendar className="me-2" size={16} />
                  Project Timeline
                </Nav.Link>
              )}
            </Accordion.Body>
          </Accordion.Item>

          {/* TASK MANAGEMENT */}
          <Accordion.Item eventKey="task-management">
            <Accordion.Header>
              <CheckSquare className="me-3" size={20} /> Task
            </Accordion.Header>
            <Accordion.Body>
              {!isEmployee && (
                <Nav.Link
                  as={NavLink}
                  to="/tasks/create"
                  onClick={handleClose}
                  className="nav-item-custom sub-item"
                >
                  <PlusCircle className="me-2" size={16} />
                  Create Task
                </Nav.Link>
              )}
              <Nav.Link
                as={NavLink}
                to="/tasks/list"
                onClick={handleClose}
                className="nav-item-custom sub-item"
              >
                <Eye className="me-2" size={16} />
                {isEmployee ? "My Tasks" : "View All Tasks"}
              </Nav.Link>
            </Accordion.Body>
          </Accordion.Item>

          {/* ATTENDANCE MANAGEMENT */}
          <Accordion.Item eventKey="attendance-management">
            <Accordion.Header>
              <Calendar className="me-3" size={20} /> Attendance
            </Accordion.Header>
            <Accordion.Body>
              {!isEmployee && (
                <>
                  <Nav.Link
                    as={NavLink}
                    to="/attendance/daily"
                    onClick={handleClose}
                    className="nav-item-custom sub-item"
                  >
                    Daily Attendance
                  </Nav.Link>
                  <Nav.Link
                    as={NavLink}
                    to="/attendance/monthly"
                    onClick={handleClose}
                    className="nav-item-custom sub-item"
                  >
                    Monthly Attendance
                  </Nav.Link>
                </>
              )}
              <Nav.Link
                as={NavLink}
                to="/attendance/leave-requests"
                onClick={handleClose}
                className="nav-item-custom sub-item"
              >
                Leave Requests
              </Nav.Link>
              <Nav.Link
                as={NavLink}
                to="/attendance/work-from-home"
                onClick={handleClose}
                className="nav-item-custom sub-item"
              >
                Work From Home Requests
              </Nav.Link>
            </Accordion.Body>
          </Accordion.Item>

          {/* LEAVE MANAGEMENT - Only for Admin */}
          {!isEmployee && (
            <Accordion.Item eventKey="leave-management">
              <Accordion.Header>
                <FileText className="me-3" size={20} /> Leave
              </Accordion.Header>
              <Accordion.Body>
                <Nav.Link
                  as={NavLink}
                  to="/leave/types"
                  onClick={handleClose}
                  className="nav-item-custom sub-item"
                >
                  Leave Types
                </Nav.Link>
                <Nav.Link
                  as={NavLink}
                  to="/leave/approve-reject"
                  onClick={handleClose}
                  className="nav-item-custom sub-item"
                >
                  Approve / Reject Leave
                </Nav.Link>
                <Nav.Link
                  as={NavLink}
                  to="/leave/history"
                  onClick={handleClose}
                  className="nav-item-custom sub-item"
                >
                  Leave History
                </Nav.Link>
              </Accordion.Body>
            </Accordion.Item>
          )}

          {/* PERFORMANCE MANAGEMENT - Only for Admin */}
          {!isEmployee && (
            <Accordion.Item eventKey="performance-management">
              <Accordion.Header>
                <TrendingUp className="me-3" size={20} /> Performance
              </Accordion.Header>
              <Accordion.Body>
                <Nav.Link
                  as={NavLink}
                  to="/performance/employee"
                  onClick={handleClose}
                  className="nav-item-custom sub-item"
                >
                  Employee Performance
                </Nav.Link>
                <Nav.Link
                  as={NavLink}
                  to="/performance/kpi"
                  onClick={handleClose}
                  className="nav-item-custom sub-item"
                >
                  KPI Tracking
                </Nav.Link>
                <Nav.Link
                  as={NavLink}
                  to="/performance/ratings"
                  onClick={handleClose}
                  className="nav-item-custom sub-item"
                >
                  Ratings & Reviews
                </Nav.Link>
              </Accordion.Body>
            </Accordion.Item>
          )}

          {/* PAYROLL MANAGEMENT - Only for Admin */}
          {!isEmployee && (
            <Accordion.Item eventKey="payroll-management">
              <Accordion.Header>
                <CreditCard className="me-3" size={20} /> Payroll
              </Accordion.Header>
              <Accordion.Body>
                <Nav.Link
                  as={NavLink}
                  to="/payroll/salary-structure"
                  onClick={handleClose}
                  className="nav-item-custom sub-item"
                >
                  Salary Structure
                </Nav.Link>
                <Nav.Link
                  as={NavLink}
                  to="/payroll/generate-salary"
                  onClick={handleClose}
                  className="nav-item-custom sub-item"
                >
                  Generate Salary
                </Nav.Link>
                <Nav.Link
                  as={NavLink}
                  to="/payroll/payslips"
                  onClick={handleClose}
                  className="nav-item-custom sub-item"
                >
                  Payslips
                </Nav.Link>
                <Nav.Link
                  as={NavLink}
                  to="/payroll/bonus-deductions"
                  onClick={handleClose}
                  className="nav-item-custom sub-item"
                >
                  Bonus & Deductions
                </Nav.Link>
              </Accordion.Body>
            </Accordion.Item>
          )}

          {/* REPORTS & ANALYTICS - Only for Admin */}
          {!isEmployee && (
            <Accordion.Item eventKey="reports-analytics">
              <Accordion.Header>
                <BarChart3 className="me-3" size={20} /> Reports & Analytics
              </Accordion.Header>
              <Accordion.Body>
                <Nav.Link
                  as={NavLink}
                  to="/reports/employee"
                  onClick={handleClose}
                  className="nav-item-custom sub-item"
                >
                  <Users className="me-2" size={16} />
                  Employee Report
                </Nav.Link>
                <Nav.Link
                  as={NavLink}
                  to="/reports/attendance"
                  onClick={handleClose}
                  className="nav-item-custom sub-item"
                >
                  <Calendar className="me-2" size={16} />
                  Attendance Report
                </Nav.Link>
                <Nav.Link
                  as={NavLink}
                  to="/reports/task-completion"
                  onClick={handleClose}
                  className="nav-item-custom sub-item"
                >
                  <CheckSquare className="me-2" size={16} />
                  Task Completion Report
                </Nav.Link>
                <Nav.Link
                  as={NavLink}
                  to="/reports/performance"
                  onClick={handleClose}
                  className="nav-item-custom sub-item"
                >
                  <TrendingUp className="me-2" size={16} />
                  Performance Report
                </Nav.Link>
              </Accordion.Body>
            </Accordion.Item>
          )}

        {/* NOTIFICATIONS - Simple Link */}
        <Nav.Link
          as={NavLink}
          to="/notifications"
          onClick={handleClose}
          className="nav-item-custom"
        >
          <Bell className="me-3" size={20} /> Notifications
        </Nav.Link>

        {/* SETTINGS - Simple Link */}
        <Nav.Link
          as={NavLink}
          to="/settings"
          onClick={handleClose}
          className="nav-item-custom"
        >
          <Settings className="me-3" size={20} /> Settings
        </Nav.Link>
        </Accordion>
      </Nav>

      <div className="sidebar-footer p-2 border-top border-secondary">
        <Nav.Link
          onClick={handleLogout}
          className="text-danger d-flex align-items-center p-3"
          style={{ cursor: "pointer" }}
        >
          <LogOut className="me-3" size={20} /> Logout
        </Nav.Link>
      </div>
    </div>
  );

  return (
    <>
      <Offcanvas
        show={show}
        onHide={handleClose}
        responsive="lg"
        className="bg-dark offcanvas-start"
      >
        <Offcanvas.Header closeButton closeVariant="white" />
        <Offcanvas.Body className="p-0">{sidebarContent}</Offcanvas.Body>
      </Offcanvas>
      <div className="sidebar-desktop-fixed d-none d-lg-block">
        {sidebarContent}
      </div>
    </>
  );
};

export default LeftSidebar;