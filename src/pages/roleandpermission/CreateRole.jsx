import React, { useState } from "react";
import { Form, Row, Col, Card, Badge, Alert } from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import { useRole } from "../../context/hooks"; // Assuming role context exists
import CustomButton from "../../components/buttons/CustomButton";
import {
  Shield,
  Users,
  Lock,
  Eye,
  Edit,
  Trash,
  Copy,
  ChevronDown,
  ChevronUp,
} from "lucide-react";

function CreateRole() {
  const navigate = useNavigate();
  const { showToast, addRole, roles } = useRole(); // Role context hook

  const [formData, setFormData] = useState({
    // Basic Role Details
    roleId: `ROLE${String(Date.now()).slice(-6)}`,
    roleName: "",
    roleCode: "",
    roleDescription: "",
    roleType: "",
    roleCategory: "",
    
    // Hierarchy
    roleLevel: "Medium",
    parentRole: "",
    
    // Status
    roleStatus: "Active",
    
    // System Information
    createdBy: "Admin",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    
    // Role Attributes
    isSystemRole: false,
    isManagementRole: false,
    canDelegate: false,
    maxSubordinates: 0,
    
    // Scope
    departmentScope: "All",
    locationScope: "All",
    
    // Approval Permissions
    canApproveLeave: false,
    canApproveExpense: false,
    canApproveTimesheet: false,
    
    // Reporting
    reportsAccess: "None",
    
    // Notes
    notes: "",
  });

  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedPermissions, setSelectedPermissions] = useState([]);
  const [showAdvanced, setShowAdvanced] = useState(false);

  // Predefined permissions
  const permissionModules = [
    {
      module: "Dashboard",
      permissions: ["View Dashboard", "View Analytics", "Export Dashboard"]
    },
    {
      module: "Employee Management",
      permissions: ["View Employees", "Add Employee", "Edit Employee", "Delete Employee", "View Employee Details"]
    },
    {
      module: "Department Management",
      permissions: ["View Departments", "Add Department", "Edit Department", "Delete Department", "Assign Manager"]
    },
    {
      module: "Project Management",
      permissions: ["View Projects", "Create Project", "Edit Project", "Delete Project", "Manage Project Budget"]
    },
    {
      module: "Task Management",
      permissions: ["View Tasks", "Assign Tasks", "Update Task Status", "Delete Tasks", "View Task Reports"]
    },
    {
      module: "Attendance",
      permissions: ["View Attendance", "Mark Attendance", "Edit Attendance", "View Attendance Reports", "Approve Attendance"]
    },
    {
      module: "Leave Management",
      permissions: ["Apply Leave", "Approve Leave", "View Leave Balance", "Manage Leave Types", "View Leave Reports"]
    },
    {
      module: "Payroll",
      permissions: ["View Payroll", "Generate Payslip", "Edit Salary", "View Salary Reports", "Approve Payroll"]
    },
    {
      module: "Reports",
      permissions: ["View Reports", "Generate Reports", "Export Reports", "Schedule Reports", "View Audit Logs"]
    },
    {
      module: "System Settings",
      permissions: ["Manage Users", "Manage Roles", "System Configuration", "Backup & Restore", "View System Logs"]
    }
  ];

  // Validation logic
  const validateField = (name, value) => {
    let error = "";
    const stringValue = value ? value.toString().trim() : "";

    const requiredFields = ["roleName", "roleCode", "roleType", "roleCategory"];

    if (requiredFields.includes(name) && stringValue === "") {
      return "This field is required";
    }

    switch (name) {
      case "roleName":
        if (stringValue && !/^[a-zA-Z\s\-&]+$/.test(stringValue))
          error = "Only alphabets, spaces, hyphens and & allowed";
        break;
      
      case "roleCode": {
        if (stringValue && !/^[A-Z]{2,8}$/.test(stringValue))
          error = "Must be 2-8 uppercase letters (e.g., ADMIN, HR, MGR)";
        // Check for duplicate role codes
        const isDuplicate = roles.some(role => role.roleCode === stringValue);
        if (isDuplicate) error = "Role code already exists";
        break;
      }
      
      case "maxSubordinates":
        if (value < 0) error = "Value cannot be negative";
        if (value > 100) error = "Value cannot exceed 100";
        break;
      
      default:
        break;
    }

    return error;
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));

    // Clear error when user starts typing
    setErrors((prev) => ({
      ...prev,
      [name]: "",
    }));
  };

  const handlePermissionToggle = (permission) => {
    setSelectedPermissions(prev =>
      prev.includes(permission)
        ? prev.filter(p => p !== permission)
        : [...prev, permission]
    );
  };

  const handleSelectAll = (module) => {
    const modulePermissions = permissionModules.find(m => m.module === module)?.permissions || [];
    const allSelected = modulePermissions.every(perm => selectedPermissions.includes(perm));
    
    if (allSelected) {
      // Deselect all
      setSelectedPermissions(prev => prev.filter(perm => !modulePermissions.includes(perm)));
    } else {
      // Select all
      setSelectedPermissions(prev => [...new Set([...prev, ...modulePermissions])]);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const newErrors = {};
    const requiredFields = ["roleName", "roleCode", "roleType", "roleCategory"];

    // Validate required fields
    requiredFields.forEach((field) => {
      const error = validateField(field, formData[field]);
      if (error) newErrors[field] = error;
    });

    // Validate role code uniqueness
    if (formData.roleCode) {
      const isDuplicate = roles.some(role => role.roleCode === formData.roleCode);
      if (isDuplicate) newErrors.roleCode = "Role code already exists";
    }

    // If there are errors
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      setTimeout(() => {
        const firstError = document.querySelector(".is-invalid");
        firstError?.scrollIntoView({ behavior: "smooth", block: "center" });
        firstError?.focus();
      }, 100);
      return;
    }

    setIsSubmitting(true);

    try {
      // Prepare role data with permissions
      const roleData = {
        ...formData,
        roleId: `ROLE${String(Date.now()).slice(-6)}`,
        permissions: selectedPermissions,
        updatedAt: new Date().toISOString(),
      };

      await addRole(roleData);
      showToast("Role created successfully!", "success");
      try { window.dispatchEvent(new CustomEvent('app:addNotification',{ detail: { title: 'Role', body: 'Role created successfully!', type: 'success' } })); } catch(e){console.error(e)}

      // Reset form
      setFormData({
        roleId: `ROLE${String(Date.now()).slice(-6)}`,
        roleName: "",
        roleCode: "",
        roleDescription: "",
        roleType: "",
        roleCategory: "",
        roleLevel: "Medium",
        parentRole: "",
        roleStatus: "Active",
        createdBy: "Admin",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        isSystemRole: false,
        isManagementRole: false,
        canDelegate: false,
        maxSubordinates: 0,
        departmentScope: "All",
        locationScope: "All",
        canApproveLeave: false,
        canApproveExpense: false,
        canApproveTimesheet: false,
        reportsAccess: "None",
        notes: "",
      });
      setSelectedPermissions([]);

      // Navigate to access control after success
      setTimeout(() => {
        navigate("/roles/access-control");
      }, 1500);
    } catch (error) {
      console.error("Error creating role:", error);
    showToast("Error creating role", "danger");
    try { window.dispatchEvent(new CustomEvent('app:addNotification',{ detail: { title: 'Role', body: 'Error creating role', type: 'danger' } })); } catch(e){console.error(e)}
    } finally {
      setIsSubmitting(false);
    }
  };

  // Load existing roles for parent role dropdown
  const parentRoleOptions = roles
    .filter(role => role.roleStatus === "Active" && role.roleId !== formData.roleId)
    .map(role => ({
      value: role.roleId,
      label: `${role.roleName} (${role.roleCode})`
    }));

  return (
    <div style={{ padding: "20px", backgroundColor: "#f8f9fa", minHeight: "100vh" }}>
      <Form onSubmit={handleSubmit}>
        <div className="d-flex justify-content-between align-items-center mb-4">
          <h2 className="text-primary fw-bold">
            <Shield className="me-2" /> Create New Role
          </h2>
          <div className="d-flex gap-2">
            <CustomButton
              variant="outline-secondary"
              onClick={() => navigate(-1)}
              disabled={isSubmitting}
            >
              Cancel
            </CustomButton>
            <CustomButton
              variant="primary"
              type="submit"
              disabled={isSubmitting}
            >
              {isSubmitting ? "Creating..." : "Create Role"}
            </CustomButton>
          </div>
        </div>

        {/* 1️⃣ Basic Role Information */}
        <Card className="shadow-sm border-0 mb-4">
          <Card.Header className="bg-white py-3 d-flex justify-content-between align-items-center">
            <h5 className="text-primary">📋 Basic Role Information</h5>
            <Badge bg="info" className="fw-normal">
              {selectedPermissions.length} permissions selected
            </Badge>
          </Card.Header>
          <Card.Body>
            <Row className="mb-3">
              <Form.Group as={Col} md={3}>
                <Form.Label>Role ID</Form.Label>
                <Form.Control
                  type="text"
                  value={formData.roleId}
                  readOnly
                  className="bg-light fw-bold"
                />
              </Form.Group>
              <Form.Group as={Col} md={3}>
                <Form.Label>Role Name *</Form.Label>
                <Form.Control
                  type="text"
                  name="roleName"
                  value={formData.roleName}
                  onChange={handleChange}
                  isInvalid={!!errors.roleName}
                  placeholder="e.g., System Administrator"
                />
                <Form.Control.Feedback type="invalid">
                  {errors.roleName}
                </Form.Control.Feedback>
              </Form.Group>
              <Form.Group as={Col} md={3}>
                <Form.Label>Role Code *</Form.Label>
                <Form.Control
                  type="text"
                  name="roleCode"
                  value={formData.roleCode}
                  onChange={handleChange}
                  isInvalid={!!errors.roleCode}
                  placeholder="e.g., ADMIN"
                  style={{ textTransform: "uppercase" }}
                />
                <Form.Control.Feedback type="invalid">
                  {errors.roleCode}
                </Form.Control.Feedback>
                <Form.Text className="text-muted">
                  Unique identifier for the role
                </Form.Text>
              </Form.Group>
              <Form.Group as={Col} md={3}>
                <Form.Label>Role Type *</Form.Label>
                <Form.Select
                  name="roleType"
                  value={formData.roleType}
                  onChange={handleChange}
                  isInvalid={!!errors.roleType}
                >
                  <option value="">Select Type</option>
                  <option value="System">System Role</option>
                  <option value="Management">Management Role</option>
                  <option value="Employee">Employee Role</option>
                  <option value="Contractor">Contractor Role</option>
                  <option value="Guest">Guest Role</option>
                </Form.Select>
                <Form.Control.Feedback type="invalid">
                  {errors.roleType}
                </Form.Control.Feedback>
              </Form.Group>
            </Row>

            <Row className="mb-3">
              <Form.Group as={Col} md={4}>
                <Form.Label>Role Category *</Form.Label>
                <Form.Select
                  name="roleCategory"
                  value={formData.roleCategory}
                  onChange={handleChange}
                  isInvalid={!!errors.roleCategory}
                >
                  <option value="">Select Category</option>
                  <option value="Administration">Administration</option>
                  <option value="Human Resources">Human Resources</option>
                  <option value="Finance">Finance</option>
                  <option value="Operations">Operations</option>
                  <option value="IT">Information Technology</option>
                  <option value="Sales">Sales</option>
                  <option value="Marketing">Marketing</option>
                  <option value="Support">Support</option>
                </Form.Select>
                <Form.Control.Feedback type="invalid">
                  {errors.roleCategory}
                </Form.Control.Feedback>
              </Form.Group>
              <Form.Group as={Col} md={8}>
                <Form.Label>Role Description</Form.Label>
                <Form.Control
                  as="textarea"
                  rows={2}
                  name="roleDescription"
                  value={formData.roleDescription}
                  onChange={handleChange}
                  placeholder="Describe the purpose and responsibilities of this role..."
                />
              </Form.Group>
            </Row>
          </Card.Body>
        </Card>

        {/* 2️⃣ Role Hierarchy */}
        <Card className="shadow-sm border-0 mb-4">
          <Card.Header className="bg-white py-3">
            <h5 className="text-primary">📊 Role Hierarchy & Structure</h5>
          </Card.Header>
          <Card.Body>
            <Row className="mb-3">
              <Form.Group as={Col} md={4}>
                <Form.Label>Role Level</Form.Label>
                <Form.Select
                  name="roleLevel"
                  value={formData.roleLevel}
                  onChange={handleChange}
                >
                  <option value="High">High (Executive/Management)</option>
                  <option value="Medium">Medium (Supervisor/Lead)</option>
                  <option value="Low">Low (Staff/Individual Contributor)</option>
                </Form.Select>
              </Form.Group>
              <Form.Group as={Col} md={4}>
                <Form.Label>Parent Role</Form.Label>
                <Form.Select
                  name="parentRole"
                  value={formData.parentRole}
                  onChange={handleChange}
                >
                  <option value="">None (Top Level)</option>
                  {parentRoleOptions.map(option => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </Form.Select>
                <Form.Text className="text-muted">
                  Optional - For role inheritance
                </Form.Text>
              </Form.Group>
              <Form.Group as={Col} md={4}>
                <Form.Label>Maximum Subordinates</Form.Label>
                <Form.Control
                  type="number"
                  name="maxSubordinates"
                  value={formData.maxSubordinates}
                  onChange={handleChange}
                  min="0"
                  max="100"
                  isInvalid={!!errors.maxSubordinates}
                />
                <Form.Control.Feedback type="invalid">
                  {errors.maxSubordinates}
                </Form.Control.Feedback>
              </Form.Group>
            </Row>

            <Row>
              <Form.Group as={Col} md={12}>
                <Form.Check
                  type="checkbox"
                  id="canDelegate"
                  label="Can delegate tasks to other roles"
                  checked={formData.canDelegate}
                  onChange={handleChange}
                  name="canDelegate"
                />
              </Form.Group>
            </Row>
          </Card.Body>
        </Card>

        {/* 3️⃣ Permissions Assignment */}
        <Card className="shadow-sm border-0 mb-4">
          <Card.Header className="bg-white py-3">
            <div className="d-flex justify-content-between align-items-center">
              <h5 className="text-primary">🔐 Permissions Assignment</h5>
              <div className="text-muted small">
                {selectedPermissions.length} of {permissionModules.reduce((total, module) => total + module.permissions.length, 0)} permissions selected
              </div>
            </div>
          </Card.Header>
          <Card.Body>
            <div className="mb-3">
              <CustomButton
                variant="outline-primary"
                size="sm"
                onClick={() => {
                  // Select all permissions
                  const allPerms = permissionModules.flatMap(m => m.permissions);
                  setSelectedPermissions(allPerms);
                }}
                className="me-2"
              >
                Select All
              </CustomButton>
              <CustomButton
                variant="outline-secondary"
                size="sm"
                onClick={() => setSelectedPermissions([])}
              >
                Clear All
              </CustomButton>
            </div>

            <div className="row">
              {permissionModules.map((module, moduleIndex) => {
                const modulePermissions = module.permissions;
                const selectedCount = modulePermissions.filter(perm => 
                  selectedPermissions.includes(perm)
                ).length;
                const allSelected = selectedCount === modulePermissions.length;

                return (
                  <Col md={6} key={moduleIndex} className="mb-4">
                    <Card className="h-100">
                      <Card.Header className="bg-light py-2">
                        <div className="d-flex justify-content-between align-items-center">
                          <h6 className="mb-0 fw-semibold">{module.module}</h6>
                          <div>
                            <Badge bg={allSelected ? "success" : "secondary"} className="me-2">
                              {selectedCount}/{modulePermissions.length}
                            </Badge>
                            <Form.Check
                              type="checkbox"
                              id={`select-all-${module.module}`}
                              checked={allSelected}
                              onChange={() => handleSelectAll(module.module)}
                              className="d-inline-block"
                            />
                          </div>
                        </div>
                      </Card.Header>
                      <Card.Body className="p-3">
                        <div className="d-flex flex-column gap-2">
                          {modulePermissions.map((permission, permIndex) => (
                            <Form.Check
                              key={permIndex}
                              type="checkbox"
                              id={`perm-${module.module}-${permIndex}`}
                              label={permission}
                              checked={selectedPermissions.includes(permission)}
                              onChange={() => handlePermissionToggle(permission)}
                              className="fw-normal"
                            />
                          ))}
                        </div>
                      </Card.Body>
                    </Card>
                  </Col>
                );
              })}
            </div>
          </Card.Body>
        </Card>

        {/* 4️⃣ Advanced Settings */}
        <Card className="shadow-sm border-0 mb-4">
          <Card.Header 
            className="bg-white py-3 d-flex justify-content-between align-items-center"
            style={{ cursor: "pointer" }}
            onClick={() => setShowAdvanced(!showAdvanced)}
          >
            <h5 className="text-primary">⚙️ Advanced Settings</h5>
            {showAdvanced ? <ChevronUp /> : <ChevronDown />}
          </Card.Header>
          
          {showAdvanced && (
            <Card.Body>
              <Row className="mb-3">
                <Col md={4}>
                  <Form.Label>Department Scope</Form.Label>
                  <Form.Select
                    name="departmentScope"
                    value={formData.departmentScope}
                    onChange={handleChange}
                  >
                    <option value="All">All Departments</option>
                    <option value="Specific">Specific Departments</option>
                    <option value="Own">Own Department Only</option>
                    <option value="None">No Department Access</option>
                  </Form.Select>
                </Col>
                <Col md={4}>
                  <Form.Label>Location Scope</Form.Label>
                  <Form.Select
                    name="locationScope"
                    value={formData.locationScope}
                    onChange={handleChange}
                  >
                    <option value="All">All Locations</option>
                    <option value="Specific">Specific Locations</option>
                    <option value="Local">Local Office Only</option>
                  </Form.Select>
                </Col>
                <Col md={4}>
                  <Form.Label>Reports Access Level</Form.Label>
                  <Form.Select
                    name="reportsAccess"
                    value={formData.reportsAccess}
                    onChange={handleChange}
                  >
                    <option value="None">No Report Access</option>
                    <option value="View">View Only</option>
                    <option value="Generate">Generate Reports</option>
                    <option value="Full">Full Access</option>
                  </Form.Select>
                </Col>
              </Row>

              <Row className="mb-3">
                <Col md={4}>
                  <Form.Check
                    type="checkbox"
                    id="isSystemRole"
                    label="System Role (Cannot be deleted)"
                    checked={formData.isSystemRole}
                    onChange={handleChange}
                    name="isSystemRole"
                  />
                </Col>
                <Col md={4}>
                  <Form.Check
                    type="checkbox"
                    id="isManagementRole"
                    label="Management Role"
                    checked={formData.isManagementRole}
                    onChange={handleChange}
                    name="isManagementRole"
                  />
                </Col>
                <Col md={4}>
                  <Form.Check
                    type="checkbox"
                    id="canApproveLeave"
                    label="Can Approve Leave Requests"
                    checked={formData.canApproveLeave}
                    onChange={handleChange}
                    name="canApproveLeave"
                  />
                </Col>
              </Row>

              <Row>
                <Col md={4}>
                  <Form.Check
                    type="checkbox"
                    id="canApproveExpense"
                    label="Can Approve Expenses"
                    checked={formData.canApproveExpense}
                    onChange={handleChange}
                    name="canApproveExpense"
                  />
                </Col>
                <Col md={4}>
                  <Form.Check
                    type="checkbox"
                    id="canApproveTimesheet"
                    label="Can Approve Timesheets"
                    checked={formData.canApproveTimesheet}
                    onChange={handleChange}
                    name="canApproveTimesheet"
                  />
                </Col>
              </Row>
            </Card.Body>
          )}
        </Card>

        {/* 5️⃣ Status & Notes */}
        <Card className="shadow-sm border-0 mb-4">
          <Card.Header className="bg-white py-3">
            <h5 className="text-primary">📊 Status & Configuration</h5>
          </Card.Header>
          <Card.Body>
            <Row className="mb-4">
              <Form.Group as={Col} md={4}>
                <Form.Label>Role Status</Form.Label>
                <Form.Select
                  name="roleStatus"
                  value={formData.roleStatus}
                  onChange={handleChange}
                >
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                  <option value="Pending">Pending Review</option>
                  <option value="Archived">Archived</option>
                </Form.Select>
              </Form.Group>
              <Form.Group as={Col} md={8}>
                <Form.Label>Notes / Special Instructions</Form.Label>
                <Form.Control
                  as="textarea"
                  rows={3}
                  name="notes"
                  value={formData.notes}
                  onChange={handleChange}
                  placeholder="Additional notes or special instructions for this role..."
                />
              </Form.Group>
            </Row>
          </Card.Body>
        </Card>

        {/* 6️⃣ System Information */}
        <Card className="shadow-sm border-0 mb-5 bg-light">
          <Card.Header className="bg-transparent py-3">
            <h5 className="mb-0 text-secondary">💻 System Information & Audit</h5>
          </Card.Header>
          <Card.Body className="p-4">
            <Row className="mb-4">
              <Form.Group as={Col} md={3}>
                <Form.Label className="text-muted small">Created By</Form.Label>
                <Form.Control
                  type="text"
                  value={formData.createdBy}
                  readOnly
                  className="bg-white border-0"
                />
              </Form.Group>
              <Form.Group as={Col} md={3}>
                <Form.Label className="text-muted small">Created Date</Form.Label>
                <Form.Control
                  type="text"
                  value={new Date(formData.createdAt).toLocaleDateString()}
                  readOnly
                  className="bg-white border-0"
                />
              </Form.Group>
              <Form.Group as={Col} md={3}>
                <Form.Label className="text-muted small">Last Updated</Form.Label>
                <Form.Control
                  type="text"
                  value={new Date(formData.updatedAt).toLocaleDateString()}
                  readOnly
                  className="bg-white border-0"
                />
              </Form.Group>
            </Row>
          </Card.Body>
        </Card>
      </Form>
    </div>
  );
}

export default CreateRole;