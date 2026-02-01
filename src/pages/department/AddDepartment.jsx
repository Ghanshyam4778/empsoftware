
import React, { useEffect, useState } from "react";
import { Form, Row, Col, Card } from "react-bootstrap";
import { useNavigate, useParams } from "react-router-dom";
import { useDepartment, useEmployee } from "../../context/hooks";  // useEmployee to create head employee
import CustomButton from "../../components/buttons/CustomButton";

function AddDepartment() {
  const navigate = useNavigate();
  const { id } = useParams(); // Get department ID if editing
  const { showToast, addDepartment, departments, updateDepartment } = useDepartment();
  const { addEmployee, employees, updateEmployee } = useEmployee();

  // Initialize State
  const [formData, setFormData] = useState({
    // Basic Department Information
    departmentId: `DEPT${String(Date.now()).slice(-6)}`,
    departmentName: "",
    departmentCode: "",
    departmentType: "",
    departmentDescription: "",

    // Department Head / Management
    departmentHeadName: "",
    departmentHeadEmployeeId: "",
    departmentHeadEmail: "",
    reportingAuthority: "",

    // Department Structure
    parentDepartment: "",
    totalPositions: "",
    currentEmployeeCount: 0,
    vacantPositions: 0,

    // Operational Details
    departmentLocation: "",
    workingShift: "",
    workingHoursFrom: "",
    workingHoursTo: "",
    workingDays: "Mon-Fri",
    costCenterCode: "",

    // Budget & Performance
    departmentBudget: "",
    expenseLimit: "",
    kpiMetrics: "",
    performanceReviewCycle: "Quarterly",

    // Status & Configuration
    departmentStatus: "Active",
    departmentStartDate: new Date().toISOString().split("T")[0],
    departmentEndDate: "",

    // Permissions & Access
    allowedRoles: [],
    approvalAuthority: "",
    accessLevel: "Standard",

    // Attachments
    documents: {
      departmentPolicy: "",
      organizationChart: "",
    },

    // Remarks & Notes
    remarks: "",

    // System Information
    createdBy: "Admin",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  });

  const [errors, setErrors] = useState({});
  const [uploadedFiles, setUploadedFiles] = useState({
    departmentPolicy: null,
    organizationChart: null,
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [currentAllowedRole, setCurrentAllowedRole] = useState("");

  // Load department data if editing
  useEffect(() => {
    if (id) {
      const departmentToEdit = departments.find(
        dept => dept.departmentId === id || dept.id === id
      );
      if (departmentToEdit) {
        setFormData(prev => ({
          ...prev,
          ...departmentToEdit
        }));
      } else {
        showToast("Department not found", "danger");
        setTimeout(() => navigate("/departments/all"), 1000);
      }
    }
  }, [id, departments, navigate, showToast]);

  // Validation logic
  const validateField = (name, value) => {
    let error = "";
    const stringValue = value ? value.toString().trim() : "";

    // 1. Mandatory Fields
    const requiredFields = [
      "departmentName",
      "departmentCode",
      "departmentType",
      "departmentLocation",
    ];

    if (requiredFields.includes(name) && stringValue === "") {
      return "This field is required";
    }

    switch (name) {
      /* ================= TEXT ONLY ================= */
      case "departmentName":
      case "departmentHeadName":
        if (stringValue && !/^[a-zA-Z\s\-&]+$/.test(stringValue))
          error = "Only alphabets, spaces, hyphens and & allowed";
        break;

      /* ================= DEPARTMENT CODE ================= */
      case "departmentCode":
        if (stringValue && !/^[A-Z]{3,10}$/.test(stringValue))
          error = "Must be 3-10 uppercase letters (e.g., HRD, IT, FIN)";
        break;

      /* ================= EMAIL ================= */
      case "departmentHeadEmail":
        if (stringValue && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(stringValue))
          error = "Invalid email address";
        break;

      /* ================= NUMERIC FIELDS ================= */
      case "totalPositions":
      case "departmentBudget":
      case "expenseLimit":
        if (stringValue && Number(value) < 0)
          error = "Value cannot be negative";
        break;

      /* ================= EMPLOYEE ID ================= */
      case "departmentHeadEmployeeId":
        if (stringValue && !/^EMP\d{6}$/.test(stringValue))
          error = "Must be in format EMP123456";
        break;

      /* ================= COST CENTER CODE ================= */
      case "costCenterCode":
        if (stringValue && !/^CC\d{4}$/.test(stringValue))
          error = "Must be in format CC1234";
        break;

      /* ================= DATE VALIDATION ================= */
      case "departmentStartDate":
        if (stringValue) {
          const startDate = new Date(value);
          const today = new Date();
          if (startDate > today) error = "Start date cannot be in future";
        }
        break;

      case "departmentEndDate":
        if (stringValue && formData.departmentStartDate) {
          const startDate = new Date(formData.departmentStartDate);
          const endDate = new Date(value);
          if (endDate <= startDate) error = "End date must be after start date";
        }
        break;

      default:
        break;
    }

    return error;
  };

  // Auto calculate vacant positions
  useEffect(() => {
    const total = parseFloat(formData.totalPositions) || 0;
    const current = parseFloat(formData.currentEmployeeCount) || 0;
    const vacant = Math.max(total - current, 0);
    
    setFormData((prev) => ({
      ...prev,
      vacantPositions: vacant,
    }));
  }, [formData.totalPositions, formData.currentEmployeeCount]);

  // Compute current employee count automatically based on employees list and selected department name
  useEffect(() => {
    if (!employees || employees.length === 0) return;

    const deptName = formData.departmentName;
    if (!deptName) {
      // if department name empty, keep current count as is
      return;
    }

    const count = employees.filter(emp => (emp.department || "").toString() === deptName && (emp.employeeStatus || emp.employmentStatus || "") === "Active").length;
    setFormData(prev => ({ ...prev, currentEmployeeCount: count }));
  }, [employees, formData.departmentName]);

  // Employees belonging to the department (for display)
  const employeesInDept = (employees || []).filter(emp => (emp.department || "").toString() === formData.departmentName);

  const handleChangeEmployeeStatus = async (emp, newStatus) => {
    try {
      if (!emp?.id) {
        showToast("Employee record missing id", "danger");
        return;
      }
      await updateEmployee(emp.id, { employeeStatus: newStatus });
      showToast(`Status updated for ${emp.employeeName}`, "success");
    } catch (err) {
      console.error("Error updating employee status:", err);
      showToast("Failed to update employee status", "danger");
    }
  };

  const handleChange = (e) => {
    const { name, value, type } = e.target;

    if (type === "checkbox") {
      return;
    }

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    setErrors((prev) => ({
      ...prev,
      [name]: "",
    }));
  };

  // Allowed Roles Methods
  const handleAddAllowedRole = () => {
    if (!currentAllowedRole.trim()) {
      showToast("Please enter a role", "danger");
      return;
    }

    if (formData.allowedRoles.includes(currentAllowedRole)) {
      showToast("Role already added", "warning");
      return;
    }

    setFormData((prev) => ({
      ...prev,
      allowedRoles: [...prev.allowedRoles, currentAllowedRole.trim()],
    }));

    setCurrentAllowedRole("");
    showToast("Role added successfully!", "success");
  };

  const handleDeleteAllowedRole = (role) => {
    if (window.confirm(`Remove role: ${role}?`)) {
      setFormData((prev) => ({
        ...prev,
        allowedRoles: prev.allowedRoles.filter((r) => r !== role),
      }));
      showToast("Role removed successfully!", "danger");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const newErrors = {};
    const requiredFields = [
      "departmentName",
      "departmentCode",
      "departmentType",
      "departmentLocation",
    ];

    // Validate required fields
    requiredFields.forEach((field) => {
      const error = validateField(field, formData[field]);
      if (error) newErrors[field] = error;
    });

    // Validate department head email if provided
    if (formData.departmentHeadEmail) {
      const emailError = validateField("departmentHeadEmail", formData.departmentHeadEmail);
      if (emailError) newErrors.departmentHeadEmail = emailError;
    }

    // Validate dates
    if (formData.departmentEndDate && formData.departmentStartDate) {
      const dateError = validateField("departmentEndDate", formData.departmentEndDate);
      if (dateError) newErrors.departmentEndDate = dateError;
    }

    // If there are errors
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);

      // Scroll to first error
      setTimeout(() => {
        const firstError = document.querySelector(".is-invalid");
        firstError?.scrollIntoView({
          behavior: "smooth",
          block: "center",
        });
        firstError?.focus();
      }, 100);

      return;
    }

    setIsSubmitting(true);

    try {
      // Prepare final department data with uploaded files
      const finalDepartmentData = {
        ...formData,
        updatedAt: new Date().toISOString(),
        documents: {
          departmentPolicy: uploadedFiles.departmentPolicy 
            ? URL.createObjectURL(uploadedFiles.departmentPolicy) 
            : "",
          organizationChart: uploadedFiles.organizationChart 
            ? URL.createObjectURL(uploadedFiles.organizationChart) 
            : "",
        },
      };

      // If adding new department and a department head name is provided
      if (!id && formData.departmentHeadName) {
        try {
          // If no head employee id provided, create a new employee record
          if (!formData.departmentHeadEmployeeId) {
            const newEmpId = `EMP${String(Date.now()).slice(-6)}`;
            const employeePayload = {
              employeeId: newEmpId,
              employeeName: formData.departmentHeadName,
              designation: formData.reportingAuthority || "Department Head",
              department: formData.departmentName,
              officialEmail: formData.departmentHeadEmail || "",
              employeeStatus: "Active",
            };

            const created = await addEmployee(employeePayload);
            // Attach the generated employeeId to department
            finalDepartmentData.departmentHeadEmployeeId = created.employeeId || employeePayload.employeeId;
          } else {
            finalDepartmentData.departmentHeadEmployeeId = formData.departmentHeadEmployeeId;
          }
        } catch (err) {
          console.error("Error creating department head employee:", err);
          showToast("Failed to create department head employee", "danger");
        }
      }

      // If editing, update the department; otherwise add new
      if (id) {
        await updateDepartment(finalDepartmentData);
        showToast("Department updated successfully!", "success");
      } else {
        finalDepartmentData.departmentId = `DEPT${String(Date.now()).slice(-6)}`;
        await addDepartment(finalDepartmentData);
        showToast("Department added successfully!", "success");
      }

      // Navigate to departments list
      setTimeout(() => {
        navigate("/departments/all");
      }, 1500);
    } catch (error) {
      console.error("Error saving department:", error);
      showToast("Error saving department", "danger");
    } finally {
      setIsSubmitting(false);
    }
  };

  // 保持原有的JSX渲染不变
  return (
    <div style={{
      padding: "20px",
      backgroundColor: "#f8f9fa",
      minHeight: "100vh",
    }}>
      <Form onSubmit={handleSubmit}>
        <div className="d-flex justify-content-between align-items-center mb-4">
          <h2 className="text-primary fw-bold">
            🏢 {id ? "Edit Department" : "Add New Department"}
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
              {isSubmitting ? "Saving..." : "Save Department"}
            </CustomButton>
          </div>
        </div>

        {/* 1️⃣ Basic Department Information */}
        <Card className="shadow-sm border-0 mb-4">
          <Card.Header className="bg-white py-3">
            <h5 className="text-primary">🏢 Basic Department Information</h5>
          </Card.Header>
          <Card.Body>
            <Row className="mb-3">
              <Form.Group as={Col} md={3}>
                <Form.Label>Department ID</Form.Label>
                <Form.Control
                  type="text"
                  value={formData.departmentId}
                  readOnly
                  className="bg-light fw-bold"
                />
              </Form.Group>
              <Form.Group as={Col} md={3}>
                <Form.Label>Department Name *</Form.Label>
                <Form.Control
                  type="text"
                  name="departmentName"
                  value={formData.departmentName}
                  onChange={handleChange}
                  isInvalid={!!errors.departmentName}
                  placeholder="e.g., Human Resources"
                />
                <Form.Control.Feedback type="invalid">
                  {errors.departmentName}
                </Form.Control.Feedback>
              </Form.Group>
              <Form.Group as={Col} md={3}>
                <Form.Label>Department Code *</Form.Label>
                <Form.Control
                  name="departmentCode"
                  value={formData.departmentCode}
                  onChange={handleChange}
                  isInvalid={!!errors.departmentCode}
                  placeholder="e.g., HRD"
                  style={{ textTransform: 'uppercase' }}
                />
                <Form.Control.Feedback type="invalid">
                  {errors.departmentCode}
                </Form.Control.Feedback>
              </Form.Group>
              <Form.Group as={Col} md={3}>
                <Form.Label>Department Type *</Form.Label>
                <Form.Select
                  name="departmentType"
                  value={formData.departmentType}
                  onChange={handleChange}
                  isInvalid={!!errors.departmentType}
                >
                  <option value="">Select Type</option>
                  <option value="Technical">Technical</option>
                  <option value="Non-Technical">Non-Technical</option>
                  <option value="Support">Support</option>
                  <option value="Administrative">Administrative</option>
                  <option value="Medical">Medical</option>
                  <option value="Operations">Operations</option>
                </Form.Select>
                <Form.Control.Feedback type="invalid">
                  {errors.departmentType}
                </Form.Control.Feedback>
              </Form.Group>
            </Row>
            <Row className="mb-3">
              <Form.Group as={Col} md={12}>
                <Form.Label>Department Description</Form.Label>
                <Form.Control
                  as="textarea"
                  rows={3}
                  name="departmentDescription"
                  value={formData.departmentDescription}
                  onChange={handleChange}
                  placeholder="Describe department purpose, functions, and responsibilities..."
                />
              </Form.Group>
            </Row>
          </Card.Body>
        </Card>

        {/* 2️⃣ Department Head / Management */}
        <Card className="shadow-sm border-0 mb-4">
          <Card.Header className="bg-white py-3">
            <h5 className="mb-0 text-primary">👨‍💼 Department Head / Management</h5>
          </Card.Header>
          <Card.Body className="p-4">
            <Row className="mb-4">
              <Form.Group as={Col} md={4}>
                <Form.Label className="fw-semibold">
                  Department Head Name
                </Form.Label>
                <Form.Control
                  name="departmentHeadName"
                  value={formData.departmentHeadName}
                  onChange={handleChange}
                  placeholder="Full Name"
                />
              </Form.Group>
              <Form.Group as={Col} md={4}>
                <Form.Label className="fw-semibold">Head Employee</Form.Label>
                <Form.Select
                  name="departmentHeadEmployeeId"
                  value={formData.departmentHeadEmployeeId}
                  onChange={(e) => {
                    const val = e.target.value;
                    const emp = (employees || []).find(en => en.employeeId === val);
                    if (emp) {
                      setFormData(prev => ({
                        ...prev,
                        departmentHeadEmployeeId: val,
                        departmentHeadName: emp.employeeName || prev.departmentHeadName,
                        departmentHeadEmail: emp.officialEmail || emp.email || prev.departmentHeadEmail,
                      }));
                    } else {
                      setFormData(prev => ({ ...prev, departmentHeadEmployeeId: val }));
                    }
                  }}
                >
                  <option value="">-- Select existing employee --</option>
                  {(employees || []).map(emp => (
                    <option key={emp.employeeId} value={emp.employeeId}>
                      {emp.employeeName} ({emp.employeeId}) - {emp.department}
                    </option>
                  ))}
                </Form.Select>
                <Form.Text className="text-muted small">Select an existing employee to assign as department head, or leave blank to create using the Head Name field.</Form.Text>
              </Form.Group>
              <Form.Group as={Col} md={4}>
                <Form.Label className="fw-semibold">
                  Head Email
                </Form.Label>
                <Form.Control
                  type="email"
                  name="departmentHeadEmail"
                  value={formData.departmentHeadEmail}
                  onChange={handleChange}
                  isInvalid={!!errors.departmentHeadEmail}
                  placeholder="head@company.com"
                />
                <Form.Control.Feedback type="invalid">
                  {errors.departmentHeadEmail}
                </Form.Control.Feedback>
              </Form.Group>
            </Row>
            <Row className="mb-4">
              <Form.Group as={Col} md={6}>
                <Form.Label className="fw-semibold">Reporting Authority</Form.Label>
                <Form.Select
                  name="reportingAuthority"
                  value={formData.reportingAuthority}
                  onChange={handleChange}
                >
                  <option value="">Select Authority</option>
                  <option value="HR">HR</option>
                  <option value="Director">Director</option>
                  <option value="CEO">CEO</option>
                  <option value="COO">COO</option>
                  <option value="CFO">CFO</option>
                  <option value="CTO">CTO</option>
                  <option value="Board">Board</option>
                </Form.Select>
              </Form.Group>
            </Row>
          </Card.Body>
        </Card>

        {/* 3️⃣ Department Structure */}
        <Card className="shadow-sm border-0 mb-4">
          <Card.Header className="bg-white py-3">
            <h5 className="mb-0 text-primary">🏛️ Department Structure</h5>
          </Card.Header>
          <Card.Body className="p-4">
            <Row className="mb-4">
              <Form.Group as={Col} md={4}>
                <Form.Label className="fw-semibold">Parent Department</Form.Label>
                <Form.Select
                  name="parentDepartment"
                  value={formData.parentDepartment}
                  onChange={handleChange}
                >
                  <option value="">None (Top Level)</option>
                  <option value="Operations">Operations</option>
                  <option value="Administration">Administration</option>
                  <option value="Medical Services">Medical Services</option>
                  <option value="Support Services">Support Services</option>
                </Form.Select>
              </Form.Group>
              <Form.Group as={Col} md={2}>
                <Form.Label className="fw-semibold">Total Positions</Form.Label>
                <Form.Control
                  type="number"
                  name="totalPositions"
                  value={formData.totalPositions}
                  onChange={handleChange}
                  min="0"
                  placeholder="0"
                />
              </Form.Group>
              <Form.Group as={Col} md={2}>
                <Form.Label className="fw-semibold">Current Employees</Form.Label>
                <Form.Control
                  type="number"
                  name="currentEmployeeCount"
                  value={formData.currentEmployeeCount}
                  onChange={handleChange}
                  min="0"
                  readOnly
                  className="bg-light"
                  placeholder="Auto"
                />
              </Form.Group>
              <Form.Group as={Col} md={2}>
                <Form.Label className="fw-semibold">Vacant Positions</Form.Label>
                <Form.Control
                  type="number"
                  value={formData.vacantPositions}
                  readOnly
                  className="bg-light fw-bold"
                  placeholder="Auto"
                />
              </Form.Group>
            </Row>
            {employeesInDept && employeesInDept.length > 0 && (
              <Row className="mb-3">
                <Col>
                  <Card className="border-0 bg-white p-3">
                    <h6 className="fw-semibold mb-2">Employees in this Department ({employeesInDept.length})</h6>
                    <div style={{ maxHeight: 200, overflowY: "auto" }}>
                      {employeesInDept.map(emp => (
                        <div key={emp.employeeId} className="d-flex justify-content-between align-items-center py-1 border-bottom">
                          <div>
                            <div className="fw-medium">{emp.employeeName}</div>
                            <div className="small text-muted">{emp.employeeId} — {emp.designation}</div>
                          </div>
                          <div>
                            <Form.Select
                              size="sm"
                              value={emp.employeeStatus || emp.employmentStatus || "Active"}
                              onChange={(e) => handleChangeEmployeeStatus(emp, e.target.value)}
                            >
                              <option value="Active">Active</option>
                              <option value="On Hold">On Hold</option>
                              <option value="Resigned">Resigned</option>
                              <option value="Terminated">Terminated</option>
                            </Form.Select>
                          </div>
                        </div>
                      ))}
                    </div>
                  </Card>
                </Col>
              </Row>
            )}
          </Card.Body>
        </Card>

        {/* 4️⃣ Operational Details */}
        <Card className="shadow-sm border-0 mb-4">
          <Card.Header className="bg-white py-3">
            <h5 className="mb-0 text-primary">⚙️ Operational Details</h5>
          </Card.Header>
          <Card.Body className="p-4">
            <Row className="mb-4">
              <Form.Group as={Col} md={4}>
                <Form.Label className="fw-semibold">
                  Department Location *
                </Form.Label>
                <Form.Control
                  name="departmentLocation"
                  value={formData.departmentLocation}
                  onChange={handleChange}
                  isInvalid={!!errors.departmentLocation}
                  placeholder="e.g., Building A, Floor 3"
                />
                <Form.Control.Feedback type="invalid">
                  {errors.departmentLocation}
                </Form.Control.Feedback>
              </Form.Group>
              <Form.Group as={Col} md={4}>
                <Form.Label className="fw-semibold">Working Shift</Form.Label>
                <Form.Select
                  name="workingShift"
                  value={formData.workingShift}
                  onChange={handleChange}
                >
                  <option value="">Select Shift</option>
                  <option value="Morning">Morning (9 AM - 6 PM)</option>
                  <option value="Evening">Evening (2 PM - 10 PM)</option>
                  <option value="Night">Night (10 PM - 6 AM)</option>
                  <option value="Rotational">Rotational Shifts</option>
                  <option value="Flexible">Flexible Hours</option>
                </Form.Select>
              </Form.Group>
              <Form.Group as={Col} md={2}>
                <Form.Label className="fw-semibold">Working Hours From</Form.Label>
                <Form.Control
                  type="time"
                  name="workingHoursFrom"
                  value={formData.workingHoursFrom}
                  onChange={handleChange}
                />
              </Form.Group>
              <Form.Group as={Col} md={2}>
                <Form.Label className="fw-semibold">Working Hours To</Form.Label>
                <Form.Control
                  type="time"
                  name="workingHoursTo"
                  value={formData.workingHoursTo}
                  onChange={handleChange}
                />
              </Form.Group>
            </Row>
            <Row className="mb-4">
              <Form.Group as={Col} md={4}>
                <Form.Label className="fw-semibold">Working Days</Form.Label>
                <Form.Select
                  name="workingDays"
                  value={formData.workingDays}
                  onChange={handleChange}
                >
                  <option value="Mon-Fri">Monday - Friday</option>
                  <option value="Mon-Sat">Monday - Saturday</option>
                  <option value="Sun-Thu">Sunday - Thursday</option>
                  <option value="Rotational">Rotational Days</option>
                  <option value="7 Days">7 Days a Week</option>
                </Form.Select>
              </Form.Group>
              <Form.Group as={Col} md={4}>
                <Form.Label className="fw-semibold">Cost Center Code</Form.Label>
                <Form.Control
                  name="costCenterCode"
                  value={formData.costCenterCode}
                  onChange={handleChange}
                  placeholder="e.g., CC1234"
                />
              </Form.Group>
            </Row>
          </Card.Body>
        </Card>

        {/* 5️⃣ Budget & Performance */}
        <Card className="shadow-sm border-0 mb-4">
          <Card.Header className="bg-white py-3">
            <h5 className="mb-0 text-primary">💰 Budget & Performance (Optional)</h5>
          </Card.Header>
          <Card.Body className="p-4">
            <Row className="mb-4">
              <Form.Group as={Col} md={3}>
                <Form.Label className="fw-semibold">Department Budget (₹)</Form.Label>
                <Form.Control
                  type="number"
                  name="departmentBudget"
                  value={formData.departmentBudget}
                  onChange={handleChange}
                  min="0"
                  placeholder="0.00"
                />
              </Form.Group>
              <Form.Group as={Col} md={3}>
                <Form.Label className="fw-semibold">Expense Limit (₹)</Form.Label>
                <Form.Control
                  type="number"
                  name="expenseLimit"
                  value={formData.expenseLimit}
                  onChange={handleChange}
                  min="0"
                  placeholder="0.00"
                />
              </Form.Group>
              <Form.Group as={Col} md={3}>
                <Form.Label className="fw-semibold">Performance Review Cycle</Form.Label>
                <Form.Select
                  name="performanceReviewCycle"
                  value={formData.performanceReviewCycle}
                  onChange={handleChange}
                >
                  <option value="Monthly">Monthly</option>
                  <option value="Quarterly">Quarterly</option>
                  <option value="Half-Yearly">Half-Yearly</option>
                  <option value="Yearly">Yearly</option>
                </Form.Select>
              </Form.Group>
            </Row>
            <Row className="mb-4">
              <Form.Group as={Col} md={12}>
                <Form.Label className="fw-semibold">KPI Metrics</Form.Label>
                <Form.Control
                  as="textarea"
                  rows={3}
                  name="kpiMetrics"
                  value={formData.kpiMetrics}
                  onChange={handleChange}
                  placeholder="Key Performance Indicators for this department...
e.g., 
• Customer Satisfaction ≥ 90%
• Project Delivery On Time ≥ 95%
• Employee Productivity ≥ 85%"
                />
              </Form.Group>
            </Row>
          </Card.Body>
        </Card>

        {/* 6️⃣ Status & Configuration */}
        <Card className="shadow-sm border-0 mb-4">
          <Card.Header className="bg-white py-3">
            <h5 className="mb-0 text-primary">📊 Status & Configuration</h5>
          </Card.Header>
          <Card.Body className="p-4">
            <Row className="mb-4">
              <Form.Group as={Col} md={3}>
                <Form.Label className="fw-semibold">Department Status</Form.Label>
                <Form.Select
                  name="departmentStatus"
                  value={formData.departmentStatus}
                  onChange={handleChange}
                >
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                  <option value="Under Review">Under Review</option>
                  <option value="Closed">Closed</option>
                </Form.Select>
              </Form.Group>
              <Form.Group as={Col} md={3}>
                <Form.Label className="fw-semibold">Department Start Date</Form.Label>
                <Form.Control
                  type="date"
                  name="departmentStartDate"
                  value={formData.departmentStartDate}
                  onChange={handleChange}
                />
              </Form.Group>
              <Form.Group as={Col} md={3}>
                <Form.Label className="fw-semibold">Department End Date</Form.Label>
                <Form.Control
                  type="date"
                  name="departmentEndDate"
                  value={formData.departmentEndDate}
                  onChange={handleChange}
                  isInvalid={!!errors.departmentEndDate}
                  disabled={formData.departmentStatus !== "Closed"}
                />
                <Form.Control.Feedback type="invalid">
                  {errors.departmentEndDate}
                </Form.Control.Feedback>
              </Form.Group>
            </Row>
          </Card.Body>
        </Card>

        {/* 7️⃣ Permissions & Access */}
        <Card className="shadow-sm border-0 mb-4">
          <Card.Header className="bg-white py-3">
            <h5 className="mb-0 text-primary">🔐 Permissions & Access</h5>
          </Card.Header>
          <Card.Body className="p-4">
            <Row className="mb-4">
              <Form.Group as={Col} md={4}>
                <Form.Label className="fw-semibold">Add Allowed Role</Form.Label>
                <div className="d-flex gap-2">
                  <Form.Control
                    value={currentAllowedRole}
                    onChange={(e) => setCurrentAllowedRole(e.target.value)}
                    placeholder="e.g., Manager, Admin, User"
                  />
                  <CustomButton
                    variant="outline-success"
                    onClick={handleAddAllowedRole}
                  >
                    Add
                  </CustomButton>
                </div>
              </Form.Group>
              <Form.Group as={Col} md={4}>
                <Form.Label className="fw-semibold">Approval Authority</Form.Label>
                <Form.Select
                  name="approvalAuthority"
                  value={formData.approvalAuthority}
                  onChange={handleChange}
                >
                  <option value="">Select Authority</option>
                  <option value="Department Head">Department Head</option>
                  <option value="HR Manager">HR Manager</option>
                  <option value="Director">Director</option>
                  <option value="Finance">Finance Department</option>
                  <option value="System Admin">System Admin</option>
                </Form.Select>
              </Form.Group>
              <Form.Group as={Col} md={4}>
                <Form.Label className="fw-semibold">Access Level</Form.Label>
                <Form.Select
                  name="accessLevel"
                  value={formData.accessLevel}
                  onChange={handleChange}
                >
                  <option value="Standard">Standard</option>
                  <option value="Restricted">Restricted</option>
                  <option value="Confidential">Confidential</option>
                  <option value="Public">Public</option>
                </Form.Select>
              </Form.Group>
            </Row>

            {/* Allowed Roles List */}
            <Row className="mb-4">
              <Form.Group as={Col} md={12}>
                <Form.Label className="fw-semibold">Allowed Roles List</Form.Label>
                {formData.allowedRoles.length === 0 ? (
                  <p className="text-muted">No roles added yet.</p>
                ) : (
                  <div className="d-flex flex-wrap gap-2">
                    {formData.allowedRoles.map((role, index) => (
                      <div key={index} className="badge bg-primary d-flex align-items-center gap-1">
                        {role}
                        <button
                          type="button"
                          className="btn-close btn-close-white btn-sm"
                          onClick={() => handleDeleteAllowedRole(role)}
                          aria-label="Remove"
                        />
                      </div>
                    ))}
                  </div>
                )}
              </Form.Group>
            </Row>
          </Card.Body>
        </Card>

        {/* 8️⃣ Attachments */}
        <Card className="shadow-sm border-0 mb-4">
          <Card.Header className="bg-white py-3">
            <h5 className="mb-0 text-primary">📎 Attachments (Optional)</h5>
          </Card.Header>
          <Card.Body className="p-4">
            <Row className="mb-4">
              {[
                { label: "Department Policy Document", field: "departmentPolicy" },
                { label: "Organization Chart", field: "organizationChart" },
              ].map((doc, index) => (
                <Form.Group as={Col} md={6} key={index} className="mb-3">
                  <Form.Label className="fw-semibold">{doc.label}</Form.Label>
                  <Form.Control
                    type="file"
                    onChange={(e) => {
                      const file = e.target.files[0];
                      if (file) {
                        setUploadedFiles((prev) => ({
                          ...prev,
                          [doc.field]: file,
                        }));
                        showToast(`${doc.label} selected successfully!`, "success");
                      }
                    }}
                    accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
                  />
                </Form.Group>
              ))}
            </Row>
          </Card.Body>
        </Card>

        {/* 9️⃣ Remarks & Notes */}
        <Card className="shadow-sm border-0 mb-4">
          <Card.Header className="bg-white py-3">
            <h5 className="mb-0 text-primary">📝 Remarks & Notes</h5>
          </Card.Header>
          <Card.Body className="p-4">
            <Row>
              <Form.Group as={Col} md={12}>
                <Form.Label className="fw-semibold">Notes / Remarks</Form.Label>
                <Form.Control
                  as="textarea"
                  rows={4}
                  name="remarks"
                  value={formData.remarks}
                  onChange={handleChange}
                  placeholder="Additional notes, special instructions, or remarks about this department..."
                />
              </Form.Group>
            </Row>
          </Card.Body>
        </Card>

        {/* 🔟 System Information */}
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
                <Form.Label className="text-muted small">
                  Created Date
                </Form.Label>
                <Form.Control
                  type="text"
                  value={new Date(formData.createdAt).toLocaleDateString()}
                  readOnly
                  className="bg-white border-0"
                />
              </Form.Group>
              <Form.Group as={Col} md={3}>
                <Form.Label className="text-muted small">
                  Last Updated
                </Form.Label>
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

export default AddDepartment;