import React, { useState, useEffect, useMemo } from "react";
import {
  Form,
  Row,
  Col,
  Card,
  Table,
  Badge,
  Alert,
  Button,
  Modal,
  ButtonGroup,
} from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import { useRole } from "../../context/hooks";
import { usePermission } from "../../context/hooks"; // Assuming permission context exists
import { useEmployee } from "../../context/hooks";
import CustomButton from "../../components/buttons/CustomButton";
import {
  Shield,
  CheckCircle,
  XCircle,
  Copy,
  Eye,
  Edit,
  Save,
  RefreshCw,
  Search,
  Filter,
  Users,
} from "lucide-react";

function AssignPermission() {
  const navigate = useNavigate();
  const { roles, showToast, updateRole } = useRole();
  const { updatePermissions, rolePermissions: contextRolePermissions, updateEmployeeRoles, employeeRoles: employeeRolesFromContext } = usePermission();
  const { employees } = useEmployee();

  const [assignmentMode, setAssignmentMode] = useState("role"); // "role" or "employee"
  const [selectedRoleId, setSelectedRoleId] = useState("");
  const [selectedEmployeeId, setSelectedEmployeeId] = useState("");
  const [selectedEmployeeName, setSelectedEmployeeName] = useState("");
  const [employeeRoles, setEmployeeRoles] = useState({});
  const [searchTerm, setSearchTerm] = useState("");
  const [rolePermissions, setRolePermissions] = useState({});
  const [employeePermissions, setEmployeePermissions] = useState({});
  const [isSaving, setIsSaving] = useState(false);
  const [showSaveModal, setShowSaveModal] = useState(false);
  const [saveMessage, setSaveMessage] = useState("");
  const [permissionHistory, setPermissionHistory] = useState([]);

  // Load selectedRoleId from sessionStorage on mount
  useEffect(() => {
    const storedRoleId = sessionStorage.getItem("selectedRoleId");
    if (storedRoleId) {
      setSelectedRoleId(storedRoleId);
      sessionStorage.removeItem("selectedRoleId");
    }
    // Load employee roles from context (falls back to localStorage inside context)
    if (employeeRolesFromContext && Object.keys(employeeRolesFromContext).length > 0) {
      setEmployeeRoles(employeeRolesFromContext);
    } else {
      const savedEmployeeRoles = localStorage.getItem("employeeRoles");
      if (savedEmployeeRoles) {
        setEmployeeRoles(JSON.parse(savedEmployeeRoles));
      }
    }
  }, []);

  // Keep local employeeRoles in sync with context when it changes
  useEffect(() => {
    if (employeeRolesFromContext && Object.keys(employeeRolesFromContext).length > 0) {
      setEmployeeRoles(employeeRolesFromContext);
    }
  }, [employeeRolesFromContext]);

  // Permission structure
  const permissionStructure = useMemo(() => [
    {
      category: "Dashboard",
      permissions: [
        { id: "dashboard_view", name: "View Dashboard", description: "Access to main dashboard" },
        { id: "dashboard_export", name: "Export Dashboard", description: "Export dashboard data" },
        { id: "dashboard_customize", name: "Customize Dashboard", description: "Customize dashboard layout" }
      ]
    },
    {
      category: "Employee Management",
      permissions: [
        { id: "emp_view", name: "View Employees", description: "View employee list and details" },
        { id: "emp_add", name: "Add Employee", description: "Create new employee records" },
        { id: "emp_edit", name: "Edit Employee", description: "Modify employee information" },
        { id: "emp_delete", name: "Delete Employee", description: "Remove employee records" },
        { id: "emp_export", name: "Export Employee Data", description: "Export employee information" }
      ]
    },
    {
      category: "Department Management",
      permissions: [
        { id: "dept_view", name: "View Departments", description: "View department list" },
        { id: "dept_add", name: "Add Department", description: "Create new departments" },
        { id: "dept_edit", name: "Edit Department", description: "Modify department details" },
        { id: "dept_delete", name: "Delete Department", description: "Remove departments" },
        { id: "dept_assign", name: "Assign Manager", description: "Assign managers to departments" }
      ]
    },
    {
      category: "Project Management",
      permissions: [
        { id: "project_view", name: "View Projects", description: "View project list and details" },
        { id: "project_create", name: "Create Project", description: "Create new projects" },
        { id: "project_edit", name: "Edit Project", description: "Modify project details" },
        { id: "project_delete", name: "Delete Project", description: "Remove projects" },
        { id: "project_budget", name: "Manage Budget", description: "Manage project budgets" }
      ]
    },
    {
      category: "Task Management",
      permissions: [
        { id: "task_view", name: "View Tasks", description: "View task list" },
        { id: "task_assign", name: "Assign Tasks", description: "Assign tasks to team members" },
        { id: "task_update", name: "Update Task Status", description: "Update task progress" },
        { id: "task_delete", name: "Delete Tasks", description: "Remove tasks" },
        { id: "task_reports", name: "View Task Reports", description: "Access task performance reports" }
      ]
    },
    {
      category: "Attendance",
      permissions: [
        { id: "attendance_view", name: "View Attendance", description: "View attendance records" },
        { id: "attendance_mark", name: "Mark Attendance", description: "Mark attendance for self/others" },
        { id: "attendance_edit", name: "Edit Attendance", description: "Modify attendance records" },
        { id: "attendance_approve", name: "Approve Attendance", description: "Approve attendance submissions" },
        { id: "attendance_reports", name: "View Reports", description: "View attendance analytics" }
      ]
    },
    {
      category: "Leave Management",
      permissions: [
        { id: "leave_apply", name: "Apply Leave", description: "Submit leave requests" },
        { id: "leave_approve", name: "Approve Leave", description: "Approve/reject leave requests" },
        { id: "leave_view", name: "View Leave Balance", description: "View remaining leave balance" },
        { id: "leave_manage", name: "Manage Leave Types", description: "Configure leave types" },
        { id: "leave_reports", name: "View Leave Reports", description: "Access leave analytics" }
      ]
    },
    {
      category: "Payroll",
      permissions: [
        { id: "payroll_view", name: "View Payroll", description: "View payroll information" },
        { id: "payroll_generate", name: "Generate Payslip", description: "Generate employee payslips" },
        { id: "payroll_edit", name: "Edit Salary", description: "Modify salary details" },
        { id: "payroll_approve", name: "Approve Payroll", description: "Approve payroll processing" },
        { id: "payroll_reports", name: "View Salary Reports", description: "Access payroll analytics" }
      ]
    },
    {
      category: "Reports",
      permissions: [
        { id: "reports_view", name: "View Reports", description: "View all reports" },
        { id: "reports_generate", name: "Generate Reports", description: "Generate custom reports" },
        { id: "reports_export", name: "Export Reports", description: "Export reports to various formats" },
        { id: "reports_schedule", name: "Schedule Reports", description: "Schedule automated reports" },
        { id: "reports_audit", name: "View Audit Logs", description: "Access system audit logs" }
      ]
    },
    {
      category: "System Settings",
      permissions: [
        { id: "sys_users", name: "Manage Users", description: "Manage system users" },
        { id: "sys_roles", name: "Manage Roles", description: "Manage user roles" },
        { id: "sys_config", name: "System Configuration", description: "Configure system settings" },
        { id: "sys_backup", name: "Backup & Restore", description: "Manage system backups" },
        { id: "sys_logs", name: "View System Logs", description: "View system activity logs" }
      ]
    }
  ], []);

  // Load selected role permissions
  useEffect(() => {
    if (assignmentMode === "role" && selectedRoleId) {
      const selectedRole = roles.find(role => role.roleId === selectedRoleId);
      if (selectedRole) {
        // Try to load from context first, then fall back to role permissions
        const savedPermissions = contextRolePermissions[selectedRoleId];
        
        if (savedPermissions && savedPermissions.length > 0) {
          // Load from context (persisted)
          const permissionsObj = {};
          permissionStructure.forEach(category => {
            category.permissions.forEach(perm => {
              permissionsObj[perm.id] = savedPermissions.includes(perm.id);
            });
          });
          setRolePermissions(permissionsObj);
        } else {
          // Initialize from role's permission array
          const permissionsObj = {};
          permissionStructure.forEach(category => {
            category.permissions.forEach(perm => {
              permissionsObj[perm.id] = selectedRole.permissions?.includes(perm.id) || false;
            });
          });
          setRolePermissions(permissionsObj);
        }
        
        // Load permission history
        if (selectedRole.permissionHistory) {
          setPermissionHistory(selectedRole.permissionHistory);
        }
      }
    } else if (assignmentMode === "employee" && selectedEmployeeId) {
      // Load employee permissions
      const savedPerms = employeeRoles[selectedEmployeeId];
      const permissionsObj = {};
      
      permissionStructure.forEach(category => {
        category.permissions.forEach(perm => {
          permissionsObj[perm.id] = savedPerms?.permissions?.includes(perm.id) || false;
        });
      });
      
      setEmployeePermissions(permissionsObj);
      setPermissionHistory(savedPerms?.permissionHistory || []);
    }
  }, [selectedRoleId, selectedEmployeeId, assignmentMode, roles, permissionStructure, contextRolePermissions, employeeRoles]);

  const handlePermissionChange = (permissionId) => {
    if (assignmentMode === "role") {
      setRolePermissions(prev => ({
        ...prev,
        [permissionId]: !prev[permissionId]
      }));
    } else {
      setEmployeePermissions(prev => ({
        ...prev,
        [permissionId]: !prev[permissionId]
      }));
    }
  };

  const handleSelectAllInCategory = (category) => {
    const categoryPermissions = permissionStructure
      .find(cat => cat.category === category)
      ?.permissions.map(p => p.id) || [];
    
    const currentPerms = assignmentMode === "role" ? rolePermissions : employeePermissions;
    const allSelected = categoryPermissions.every(permId => currentPerms[permId]);
    
    const updatedPermissions = { ...currentPerms };
    categoryPermissions.forEach(permId => {
      updatedPermissions[permId] = !allSelected;
    });
    
    if (assignmentMode === "role") {
      setRolePermissions(updatedPermissions);
    } else {
      setEmployeePermissions(updatedPermissions);
    }
  };

  const handleSelectAll = () => {
    const allPermissionIds = permissionStructure.flatMap(cat => 
      cat.permissions.map(p => p.id)
    );
    
    const currentPerms = assignmentMode === "role" ? rolePermissions : employeePermissions;
    const allSelected = allPermissionIds.every(permId => currentPerms[permId]);
    
    const updatedPermissions = { ...currentPerms };
    allPermissionIds.forEach(permId => {
      updatedPermissions[permId] = !allSelected;
    });
    
    if (assignmentMode === "role") {
      setRolePermissions(updatedPermissions);
    } else {
      setEmployeePermissions(updatedPermissions);
    }
  };

  const handleSavePermissions = async () => {
    if (assignmentMode === "role") {
      if (!selectedRoleId) {
        showToast("Please select a role first", "warning");
        return;
      }

      setIsSaving(true);
      try {
        const selectedRole = roles.find(role => role.roleId === selectedRoleId);
        if (!selectedRole) {
          throw new Error("Role not found");
        }

        // Get selected permission IDs
        const selectedPermissionIds = Object.entries(rolePermissions)
          .filter(([, isSelected]) => isSelected)
          .map(([permId]) => permId);

        // Update role with new permissions
        const updatedRole = {
          ...selectedRole,
          permissions: selectedPermissionIds,
          permissionHistory: [
            ...(selectedRole.permissionHistory || []),
            {
              date: new Date().toISOString(),
              permissions: selectedPermissionIds,
              changedBy: "Admin",
              notes: "Manual permission update"
            }
          ],
          updatedAt: new Date().toISOString()
        };

        await updateRole(updatedRole);
        await updatePermissions(selectedRoleId, selectedPermissionIds);

        setSaveMessage(`Permissions updated successfully for role: ${selectedRole.roleName}`);
        setShowSaveModal(true);
        
        // Reload permissions
        setTimeout(() => {
          setShowSaveModal(false);
          showToast("Permissions saved successfully!", "success");
        }, 2000);

      } catch (error) {
        console.error("Error saving permissions:", error);
        showToast("Error saving permissions", "danger");
      } finally {
        setIsSaving(false);
      }
    } else {
      // Employee mode
      if (!selectedEmployeeId) {
        showToast("Please select an employee first", "warning");
        return;
      }

      setIsSaving(true);
      try {
        const selectedEmployee = employees.find(emp => emp.id === selectedEmployeeId);
        if (!selectedEmployee) {
          throw new Error("Employee not found");
        }

        // Get selected permission IDs
        const selectedPermissionIds = Object.entries(employeePermissions)
          .filter(([, isSelected]) => isSelected)
          .map(([permId]) => permId);

        // Save employee permissions
        const updatedEmployeeRoles = {
          ...employeeRoles,
          [selectedEmployeeId]: {
            employeeId: selectedEmployeeId,
            employeeName: selectedEmployeeName,
            permissions: selectedPermissionIds,
            permissionHistory: [
              ...(employeeRoles[selectedEmployeeId]?.permissionHistory || []),
              {
                date: new Date().toISOString(),
                permissions: selectedPermissionIds,
                changedBy: "Admin",
                notes: "Manual permission update for employee"
              }
            ],
            updatedAt: new Date().toISOString()
          }
        };

        // Save employee permissions via PermissionContext so state is reactive
        if (updateEmployeeRoles) {
          updateEmployeeRoles(updatedEmployeeRoles);
          setEmployeeRoles(updatedEmployeeRoles);
        } else {
          // Fallback to localStorage if context updater is not available
          localStorage.setItem("employeeRoles", JSON.stringify(updatedEmployeeRoles));
          setEmployeeRoles(updatedEmployeeRoles);
        }

        setSaveMessage(`Permissions updated successfully for employee: ${selectedEmployeeName}`);
        setShowSaveModal(true);
        
        // Reload permissions
        setTimeout(() => {
          setShowSaveModal(false);
          showToast("Permissions saved successfully!", "success");
        }, 2000);

      } catch (error) {
        console.error("Error saving employee permissions:", error);
        showToast("Error saving permissions", "danger");
      } finally {
        setIsSaving(false);
      }
    }
  };

  const handleCopyPermissions = (sourceRoleId) => {
    const sourceRole = roles.find(role => role.roleId === sourceRoleId);
    if (!sourceRole) return;

    const permissionsObj = {};
    permissionStructure.forEach(category => {
      category.permissions.forEach(perm => {
        permissionsObj[perm.id] = sourceRole.permissions?.includes(perm.id) || false;
      });
    });

    setRolePermissions(permissionsObj);
    showToast(`Permissions copied from ${sourceRole.roleName}`, "info");
  };

  const getSelectedRole = () => {
    return roles.find(role => role.roleId === selectedRoleId);
  };

  const getSelectedEmployee = () => {
    return employees.find(emp => emp.id === selectedEmployeeId);
  };

  const getPermissionCount = () => {
    const currentPerms = assignmentMode === "role" ? rolePermissions : employeePermissions;
    return Object.values(currentPerms).filter(Boolean).length;
  };

  const getTotalPermissions = () => {
    return permissionStructure.reduce((total, category) => total + category.permissions.length, 0);
  };

  return (
    <div style={{ padding: "20px", backgroundColor: "#f8f9fa", minHeight: "100vh" }}>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="text-primary fw-bold">
            <Shield className="me-2" /> Assign Permissions
          </h2>
          <p className="text-muted mb-0">
            {assignmentMode === "role" ? "Configure access permissions for different roles" : "Configure access permissions for employees"}
          </p>
        </div>
        <div className="d-flex gap-2">
          <CustomButton
            variant="outline-secondary"
            onClick={() => navigate(-1)}
          >
            Back
          </CustomButton>
          <CustomButton
            variant="primary"
            onClick={handleSavePermissions}
            disabled={(assignmentMode === "role" && !selectedRoleId) || (assignmentMode === "employee" && !selectedEmployeeId) || isSaving}
          >
            {isSaving ? "Saving..." : "Save Permissions"}
          </CustomButton>
        </div>
      </div>

      {/* Assignment Mode Switcher */}
      <Card className="shadow-sm border-0 mb-4">
        <Card.Body>
          <div className="d-flex align-items-center gap-3">
            <span className="fw-semibold">Assignment Mode:</span>
            <ButtonGroup>
              <Button
                variant={assignmentMode === "role" ? "primary" : "outline-primary"}
                onClick={() => {
                  setAssignmentMode("role");
                  setSelectedEmployeeId("");
                  setSelectedEmployeeName("");
                }}
                className="d-flex align-items-center gap-2"
              >
                <Shield size={16} /> By Role
              </Button>
              <Button
                variant={assignmentMode === "employee" ? "primary" : "outline-primary"}
                onClick={() => {
                  setAssignmentMode("employee");
                  setSelectedRoleId("");
                }}
                className="d-flex align-items-center gap-2"
              >
                <Users size={16} /> By Employee Name
              </Button>
            </ButtonGroup>
          </div>
        </Card.Body>
      </Card>

      {/* Role Selection */}
      {assignmentMode === "role" && (
      <Card className="shadow-sm border-0 mb-4">
        <Card.Header className="bg-white py-3">
          <h5 className="text-primary">🎯 Select Role</h5>
        </Card.Header>
        <Card.Body>
          <Row className="g-3 align-items-end">
            <Col md={6}>
              <Form.Group>
                <Form.Label className="fw-semibold">Select Role *</Form.Label>
                <Form.Select
                  value={selectedRoleId}
                  onChange={(e) => setSelectedRoleId(e.target.value)}
                  size="lg"
                >
                  <option value="">Choose a role...</option>
                  {roles
                    .filter(role => role.roleStatus === "Active")
                    .sort((a, b) => a.roleName.localeCompare(b.roleName))
                    .map(role => (
                      <option key={role.roleId} value={role.roleId}>
                        {role.roleName} ({role.roleCode})
                        {role.permissions?.length > 0 && ` - ${role.permissions.length} permissions`}
                      </option>
                    ))}
                </Form.Select>
              </Form.Group>
            </Col>
            <Col md={4}>
              <Form.Group>
                <Form.Label>Search Permissions</Form.Label>
                <div className="d-flex gap-2">
                  <Form.Control
                    placeholder="Search permission names..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
              </Form.Group>
            </Col>
            <Col md={2}>
              <CustomButton
                variant="outline-secondary"
                onClick={handleSelectAll}
                className="w-100"
              >
                Select All
              </CustomButton>
            </Col>
          </Row>

          {selectedRoleId && (
            <div className="mt-4">
              <Row>
                <Col md={6}>
                  <Card className="border-0 bg-light">
                    <Card.Body>
                      <h6 className="fw-semibold">Role Information</h6>
                      <div className="small">
                        <div><strong>Role:</strong> {getSelectedRole()?.roleName}</div>
                        <div><strong>Code:</strong> {getSelectedRole()?.roleCode}</div>
                        <div><strong>Type:</strong> {getSelectedRole()?.roleType}</div>
                        <div><strong>Category:</strong> {getSelectedRole()?.roleCategory}</div>
                        <div><strong>Current Permissions:</strong> {getSelectedRole()?.permissions?.length || 0}</div>
                      </div>
                    </Card.Body>
                  </Card>
                </Col>
                <Col md={6}>
                  <Card className="border-0 bg-light">
                    <Card.Body>
                      <h6 className="fw-semibold">Quick Actions</h6>
                      <div className="d-flex flex-wrap gap-2">
                        <CustomButton
                          variant="outline-info"
                          size="sm"
                          onClick={() => handleCopyPermissions("ROLE_ADMIN")}
                        >
                          <Copy size={14} className="me-1" /> Copy Admin Permissions
                        </CustomButton>
                        <CustomButton
                          variant="outline-warning"
                          size="sm"
                          onClick={() => handleCopyPermissions("ROLE_MANAGER")}
                        >
                          <Copy size={14} className="me-1" /> Copy Manager Permissions
                        </CustomButton>
                        <CustomButton
                          variant="outline-secondary"
                          size="sm"
                          onClick={() => {
                            // Reset to default
                            const defaultPerms = {};
                            permissionStructure.forEach(category => {
                              category.permissions.forEach(perm => {
                                defaultPerms[perm.id] = false;
                              });
                            });
                            setRolePermissions(defaultPerms);
                          }}
                        >
                          <RefreshCw size={14} className="me-1" /> Reset
                        </CustomButton>
                      </div>
                    </Card.Body>
                  </Card>
                </Col>
              </Row>
            </div>
          )}
        </Card.Body>
      </Card>
      )}

      {/* Employee Selection */}
      {assignmentMode === "employee" && (
      <Card className="shadow-sm border-0 mb-4">
        <Card.Header className="bg-white py-3">
          <h5 className="text-primary">👤 Select Employee</h5>
        </Card.Header>
        <Card.Body>
          <Row className="g-3 align-items-end">
            <Col md={6}>
              <Form.Group>
                <Form.Label className="fw-semibold">Select Employee *</Form.Label>
                <Form.Select
                  value={selectedEmployeeId}
                  onChange={(e) => {
                    setSelectedEmployeeId(e.target.value);
                    const emp = employees.find(e => e.id === e.target.value);
                    if (emp) {
                      setSelectedEmployeeName(`${emp.firstName} ${emp.lastName}`);
                    }
                  }}
                  size="lg"
                >
                  <option value="">Choose an employee...</option>
                  {employees
                    .sort((a, b) => `${a.firstName} ${a.lastName}`.localeCompare(`${b.firstName} ${b.lastName}`))
                    .map(emp => (
                      <option key={emp.id} value={emp.id}>
                        {emp.firstName} {emp.lastName} - {emp.designation}
                      </option>
                    ))}
                </Form.Select>
              </Form.Group>
            </Col>
            <Col md={4}>
              <Form.Group>
                <Form.Label>Search Permissions</Form.Label>
                <div className="d-flex gap-2">
                  <Form.Control
                    placeholder="Search permission names..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
              </Form.Group>
            </Col>
            <Col md={2}>
              <CustomButton
                variant="outline-secondary"
                onClick={handleSelectAll}
                className="w-100"
              >
                Select All
              </CustomButton>
            </Col>
          </Row>

          {selectedEmployeeId && (
            <div className="mt-4">
              <Row>
                <Col md={6}>
                  <Card className="border-0 bg-light">
                    <Card.Body>
                      <h6 className="fw-semibold">Employee Information</h6>
                      <div className="small">
                        <div><strong>Name:</strong> {selectedEmployeeName}</div>
                        <div><strong>ID:</strong> {getSelectedEmployee()?.employeeId}</div>
                        <div><strong>Department:</strong> {getSelectedEmployee()?.department}</div>
                        <div><strong>Designation:</strong> {getSelectedEmployee()?.designation}</div>
                        <div><strong>Current Permissions:</strong> {employeeRoles[selectedEmployeeId]?.permissions?.length || 0}</div>
                      </div>
                    </Card.Body>
                  </Card>
                </Col>
                <Col md={6}>
                  <Card className="border-0 bg-light">
                    <Card.Body>
                      <h6 className="fw-semibold">Quick Actions</h6>
                      <div className="d-flex flex-wrap gap-2">
                        <CustomButton
                          variant="outline-info"
                          size="sm"
                          onClick={() => {
                            // Copy admin permissions
                            const adminPerms = {};
                            const adminRole = roles.find(r => r.roleCode === "ADMIN");
                            permissionStructure.forEach(category => {
                              category.permissions.forEach(perm => {
                                adminPerms[perm.id] = adminRole?.permissions?.includes(perm.id) || false;
                              });
                            });
                            setEmployeePermissions(adminPerms);
                          }}
                        >
                          <Copy size={14} className="me-1" /> Copy Admin Permissions
                        </CustomButton>
                        <CustomButton
                          variant="outline-warning"
                          size="sm"
                          onClick={() => {
                            // Copy employee default permissions
                            const empPerms = {};
                            const empRole = roles.find(r => r.roleCode === "EMPLOYEE");
                            permissionStructure.forEach(category => {
                              category.permissions.forEach(perm => {
                                empPerms[perm.id] = empRole?.permissions?.includes(perm.id) || false;
                              });
                            });
                            setEmployeePermissions(empPerms);
                          }}
                        >
                          <Copy size={14} className="me-1" /> Copy Employee Permissions
                        </CustomButton>
                        <CustomButton
                          variant="outline-secondary"
                          size="sm"
                          onClick={() => {
                            // Reset to default
                            const defaultPerms = {};
                            permissionStructure.forEach(category => {
                              category.permissions.forEach(perm => {
                                defaultPerms[perm.id] = false;
                              });
                            });
                            setEmployeePermissions(defaultPerms);
                          }}
                        >
                          <RefreshCw size={14} className="me-1" /> Reset
                        </CustomButton>
                      </div>
                    </Card.Body>
                  </Card>
                </Col>
              </Row>
            </div>
          )}
        </Card.Body>
      </Card>
      )}

      {/* Permission Summary */}
      {((assignmentMode === "role" && selectedRoleId) || (assignmentMode === "employee" && selectedEmployeeId)) && (
        <Card className="shadow-sm border-0 mb-4 bg-info bg-opacity-10">
          <Card.Body className="p-3">
            <div className="d-flex justify-content-between align-items-center">
              <div>
                <h6 className="fw-semibold mb-0">
                  <Shield className="me-2" /> Permission Summary
                </h6>
                <small className="text-muted">
                  {getPermissionCount()} of {getTotalPermissions()} permissions selected
                </small>
              </div>
              <div className="d-flex gap-3">
                <div className="text-center">
                  <div className="fw-bold text-success">{getPermissionCount()}</div>
                  <div className="text-muted small">Selected</div>
                </div>
                <div className="text-center">
                  <div className="fw-bold text-secondary">{getTotalPermissions() - getPermissionCount()}</div>
                  <div className="text-muted small">Not Selected</div>
                </div>
                <div className="text-center">
                  <div className="fw-bold text-primary">{Math.round((getPermissionCount() / getTotalPermissions()) * 100)}%</div>
                  <div className="text-muted small">Coverage</div>
                </div>
              </div>
            </div>
          </Card.Body>
        </Card>
      )}

      {/* Permission Categories */}
      {((assignmentMode === "role" && selectedRoleId) || (assignmentMode === "employee" && selectedEmployeeId)) && (
        <div className="row">
          {permissionStructure.map((category, categoryIndex) => {
            const currentPerms = assignmentMode === "role" ? rolePermissions : employeePermissions;
            const categoryPermissionIds = category.permissions.map(p => p.id);
            const selectedCount = categoryPermissionIds.filter(id => currentPerms[id]).length;
            const totalCount = categoryPermissionIds.length;
            const allSelected = selectedCount === totalCount;

            // Filter permissions based on search
            const filteredPermissions = searchTerm
              ? category.permissions.filter(perm =>
                  perm.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                  perm.description.toLowerCase().includes(searchTerm.toLowerCase())
                )
              : category.permissions;

            if (searchTerm && filteredPermissions.length === 0) {
              return null;
            }

            return (
              <Col md={6} key={categoryIndex} className="mb-4">
                <Card className="h-100 shadow-sm border-0">
                  <Card.Header className="bg-white py-3">
                    <div className="d-flex justify-content-between align-items-center">
                      <div>
                        <h6 className="mb-0 fw-semibold">{category.category}</h6>
                        <small className="text-muted">
                          {selectedCount} of {totalCount} permissions
                        </small>
                      </div>
                      <div className="d-flex align-items-center gap-2">
                        <Badge bg={allSelected ? "success" : "secondary"}>
                          {selectedCount}/{totalCount}
                        </Badge>
                        <Form.Check
                          type="checkbox"
                          id={`select-all-${category.category}`}
                          checked={allSelected}
                          onChange={() => handleSelectAllInCategory(category.category)}
                          className="d-inline-block"
                        />
                      </div>
                    </div>
                  </Card.Header>
                  <Card.Body className="p-0">
                    <Table hover className="mb-0">
                      <tbody>
                        {filteredPermissions.map((permission, permIndex) => (
                          <tr key={permIndex} className="border-bottom">
                            <td className="align-middle" style={{ width: "50px" }}>
                              <Form.Check
                                type="checkbox"
                                id={`perm-${permission.id}`}
                                checked={currentPerms[permission.id] || false}
                                onChange={() => handlePermissionChange(permission.id)}
                                className="m-0"
                              />
                            </td>
                            <td>
                              <div className="fw-medium">{permission.name}</div>
                              <div className="text-muted small">{permission.description}</div>
                            </td>
                            <td className="text-end" style={{ width: "80px" }}>
                              {currentPerms[permission.id] ? (
                                <CheckCircle size={18} className="text-success" />
                              ) : (
                                <XCircle size={18} className="text-secondary" />
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </Table>
                  </Card.Body>
                </Card>
              </Col>
            );
          })}
        </div>
      )}

      {/* No Selection Message */}
      {((assignmentMode === "role" && !selectedRoleId) || (assignmentMode === "employee" && !selectedEmployeeId)) && (
        <Card className="shadow-sm border-0 text-center py-5">
          <Card.Body>
            {assignmentMode === "role" ? (
              <>
                <Shield size={64} className="text-muted mb-3" />
                <h5 className="text-muted">No Role Selected</h5>
                <p className="text-muted">
                  Please select a role from the dropdown above to configure permissions
                </p>
              </>
            ) : (
              <>
                <Users size={64} className="text-muted mb-3" />
                <h5 className="text-muted">No Employee Selected</h5>
                <p className="text-muted">
                  Please select an employee from the dropdown above to configure permissions
                </p>
              </>
            )}
          </Card.Body>
        </Card>
      )}

      {/* Permission History */}
      {((assignmentMode === "role" && selectedRoleId) || (assignmentMode === "employee" && selectedEmployeeId)) && permissionHistory.length > 0 && (
        <Card className="shadow-sm border-0 mt-4">
          <Card.Header className="bg-white py-3">
            <h6 className="mb-0 fw-semibold">🕒 Permission Change History</h6>
          </Card.Header>
          <Card.Body>
            <div className="table-responsive">
              <Table hover>
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Changed By</th>
                    <th>Permissions Changed</th>
                    <th>Notes</th>
                  </tr>
                </thead>
                <tbody>
                  {permissionHistory.slice(0, 5).map((history, index) => (
                    <tr key={index}>
                      <td>{new Date(history.date).toLocaleDateString()}</td>
                      <td>{history.changedBy}</td>
                      <td>{history.permissions.length} permissions</td>
                      <td>{history.notes}</td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </div>
          </Card.Body>
        </Card>
      )}

      {/* Save Confirmation Modal */}
      <Modal show={showSaveModal} onHide={() => setShowSaveModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title className="text-success">
            <CheckCircle className="me-2" size={24} />
            Permissions Saved
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Alert variant="success">
            <h6 className="alert-heading">Success!</h6>
            <p className="mb-0">{saveMessage}</p>
          </Alert>
          <div className="text-center">
            <CheckCircle size={48} className="text-success mb-3" />
            <p>Permissions have been updated successfully.</p>
            <p className="text-muted small">
              Changes will take effect immediately for users with this role.
            </p>
          </div>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="success" onClick={() => setShowSaveModal(false)}>
            Close
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
}

export default AssignPermission;