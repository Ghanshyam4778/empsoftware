import React, { useState, useEffect } from "react";
import { Form, Row, Col, Card, Alert } from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import { useProject } from "../../context/hooks";
import { useEmployee } from "../../context/hooks";
import { useDepartment } from "../../context/hooks";
import CustomButton from "../../components/buttons/CustomButton";
import {
  FolderPlus,
  Calendar,
  DollarSign,
  Users,
  Clock,
  Target,
  ChevronDown,
  ChevronUp,
} from "lucide-react";

function CreateProject() {
  const navigate = useNavigate();
  const { showToast, addProject } = useProject();
  const { employees } = useEmployee();
  const { departments } = useDepartment();

  const [formData, setFormData] = useState({
    // Basic Project Details
    projectId: `PROJ${String(Date.now()).slice(-6)}`,
    projectName: "",
    projectCode: "",
    projectDescription: "",
    
    // Client Information
    clientName: "",
    clientCompany: "",
    clientEmail: "",
    clientContactNumber: "",
    
    // Project Timeline
    projectStartDate: new Date().toISOString().split("T")[0],
    expectedEndDate: "",
    projectDuration: 0,
    
    // Project Configuration
    projectType: "Internal",
    projectPriority: "Medium",
    technologyStack: [],
    projectBudget: "",
    budgetCurrency: "USD",
    
    // Project Manager
    projectManagerId: "",
    projectManagerName: "",
    projectManagerEmail: "",
    
    // Team & Resources
    estimatedTeamSize: 0,
    requiredSkills: [],
    projectLocation: "Remote",
    
    // Status
    projectStatus: "Not Started",
    projectPhase: "Planning",
    
    // Attachments
    documents: {
      proposal: "",
      contract: "",
      specifications: "",
    },
    
    // Notes
    projectNotes: "",
    
    // System Information
    createdBy: "Admin",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  });

  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [currentTechnology, setCurrentTechnology] = useState("");
  const [currentSkill, setCurrentSkill] = useState("");
  const [showAdvanced, setShowAdvanced] = useState(false);

  // Calculate project duration
  useEffect(() => {
    if (formData.projectStartDate && formData.expectedEndDate) {
      const start = new Date(formData.projectStartDate);
      const end = new Date(formData.expectedEndDate);
      const duration = Math.max(0, Math.ceil((end - start) / (1000 * 60 * 60 * 24)));
      setFormData(prev => ({
        ...prev,
        projectDuration: duration,
      }));
    }
  }, [formData.projectStartDate, formData.expectedEndDate]);

  // Validation logic
  const validateField = (name, value) => {
    let error = "";
    const stringValue = value ? value.toString().trim() : "";

    const requiredFields = ["projectName", "projectCode", "projectStartDate", "expectedEndDate"];

    if (requiredFields.includes(name) && stringValue === "") {
      return "This field is required";
    }

    switch (name) {
      case "projectName":
        if (stringValue && stringValue.length < 3)
          error = "Project name must be at least 3 characters";
        break;
      
      case "projectCode":
        if (stringValue && !/^[A-Z]{3,6}-\d{3}$/.test(stringValue))
          error = "Must be in format ABC-123 (3-6 letters, dash, 3 digits)";
        break;
      
      case "clientEmail":
        if (stringValue && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(stringValue))
          error = "Invalid email address";
        break;
      
      case "clientContactNumber":
        if (stringValue && !/^[\d\s\-+()]{10,15}$/.test(stringValue))
          error = "Invalid phone number format";
        break;
      
      case "expectedEndDate":
        if (stringValue && formData.projectStartDate) {
          const startDate = new Date(formData.projectStartDate);
          const endDate = new Date(value);
          if (endDate <= startDate) error = "End date must be after start date";
          if (endDate < new Date()) error = "End date cannot be in the past";
        }
        break;
      
      case "projectBudget":
        if (stringValue && Number(value) < 0)
          error = "Budget cannot be negative";
        break;
      
      case "estimatedTeamSize":
        if (value < 1) error = "Team size must be at least 1";
        if (value > 100) error = "Team size cannot exceed 100";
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

    setErrors((prev) => ({
      ...prev,
      [name]: "",
    }));
  };

  // Technology Stack Methods
  const handleAddTechnology = () => {
    if (!currentTechnology.trim()) {
      showToast("Please enter a technology", "warning");
      try { window.dispatchEvent(new CustomEvent('app:addNotification',{ detail: { title: 'Project', body: 'Please enter a technology', type: 'warning' } })); } catch(e){console.error(e)}
      return;
    }

    if (formData.technologyStack.includes(currentTechnology)) {
      showToast("Technology already added", "info");
      try { window.dispatchEvent(new CustomEvent('app:addNotification',{ detail: { title: 'Project', body: 'Technology already added', type: 'info' } })); } catch(e){console.error(e)}
      return;
    }

    setFormData((prev) => ({
      ...prev,
      technologyStack: [...prev.technologyStack, currentTechnology.trim()],
    }));

    setCurrentTechnology("");
    showToast("Technology added", "success");
    try { window.dispatchEvent(new CustomEvent('app:addNotification',{ detail: { title: 'Project', body: 'Technology added', type: 'success' } })); } catch(e){console.error(e)}
  };

  const handleDeleteTechnology = (tech) => {
    setFormData((prev) => ({
      ...prev,
      technologyStack: prev.technologyStack.filter(t => t !== tech),
    }));
      showToast("Technology removed", "danger");
      try { window.dispatchEvent(new CustomEvent('app:addNotification',{ detail: { title: 'Project', body: 'Technology removed', type: 'danger' } })); } catch(e){console.error(e)}
  };

  // Required Skills Methods
  const handleAddSkill = () => {
    if (!currentSkill.trim()) {
      showToast("Please enter a skill", "warning");
      try { window.dispatchEvent(new CustomEvent('app:addNotification',{ detail: { title: 'Project', body: 'Please enter a skill', type: 'warning' } })); } catch(e){console.error(e)}
      return;
    }

    if (formData.requiredSkills.includes(currentSkill)) {
      showToast("Skill already added", "info");
      try { window.dispatchEvent(new CustomEvent('app:addNotification',{ detail: { title: 'Project', body: 'Skill already added', type: 'info' } })); } catch(e){console.error(e)}
      return;
    }

    setFormData((prev) => ({
      ...prev,
      requiredSkills: [...prev.requiredSkills, currentSkill.trim()],
    }));

    setCurrentSkill("");
    showToast("Skill added", "success");
    try { window.dispatchEvent(new CustomEvent('app:addNotification',{ detail: { title: 'Project', body: 'Skill added', type: 'success' } })); } catch(e){console.error(e)}
  };

  const handleDeleteSkill = (skill) => {
    setFormData((prev) => ({
      ...prev,
      requiredSkills: prev.requiredSkills.filter(s => s !== skill),
    }));
    showToast("Skill removed", "danger");
    try { window.dispatchEvent(new CustomEvent('app:addNotification',{ detail: { title: 'Project', body: 'Skill removed', type: 'danger' } })); } catch(e){console.error(e)}
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const newErrors = {};
    const requiredFields = ["projectName", "projectCode", "projectStartDate", "expectedEndDate"];

    // Validate required fields
    requiredFields.forEach((field) => {
      const error = validateField(field, formData[field]);
      if (error) newErrors[field] = error;
    });

    // Validate client email if provided
    if (formData.clientEmail) {
      const emailError = validateField("clientEmail", formData.clientEmail);
      if (emailError) newErrors.clientEmail = emailError;
    }

    // Validate dates
    if (formData.expectedEndDate) {
      const dateError = validateField("expectedEndDate", formData.expectedEndDate);
      if (dateError) newErrors.expectedEndDate = dateError;
    }

    // Validate team size
    if (formData.estimatedTeamSize) {
      const sizeError = validateField("estimatedTeamSize", formData.estimatedTeamSize);
      if (sizeError) newErrors.estimatedTeamSize = sizeError;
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
      const projectData = {
        ...formData,
        projectId: `PROJ${String(Date.now()).slice(-6)}`,
        updatedAt: new Date().toISOString(),
      };

      await addProject(projectData);
      showToast("Project created successfully!", "success");
      try { window.dispatchEvent(new CustomEvent('app:addNotification',{ detail: { title: 'Project', body: 'Project created successfully!', type: 'success' } })); } catch(e){console.error(e)}

      setTimeout(() => {
        navigate("/projects/all");
      }, 1500);
    } catch (error) {
      console.error("Error creating project:", error);
      showToast("Error creating project", "danger");
      try { window.dispatchEvent(new CustomEvent('app:addNotification',{ detail: { title: 'Project', body: 'Error creating project', type: 'danger' } })); } catch(e){console.error(e)}
    } finally {
      setIsSubmitting(false);
    }
  };

  const priorityColors = {
    "Low": "success",
    "Medium": "warning",
    "High": "danger",
    "Critical": "dark"
  };

  return (
    <div style={{ padding: "20px", backgroundColor: "#f8f9fa", minHeight: "100vh" }}>
      <Form onSubmit={handleSubmit}>
        <div className="d-flex justify-content-between align-items-center mb-4">
          <h2 className="text-primary fw-bold">
            <FolderPlus className="me-2" /> Create New Project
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
              {isSubmitting ? "Creating..." : "Create Project"}
            </CustomButton>
          </div>
        </div>

        {/* 1️⃣ Basic Project Information */}
        <Card className="shadow-sm border-0 mb-4">
          <Card.Header className="bg-white py-3">
            <h5 className="text-primary">📋 Basic Project Information</h5>
          </Card.Header>
          <Card.Body>
            <Row className="mb-3">
              <Form.Group as={Col} md={3}>
                <Form.Label>Project ID</Form.Label>
                <Form.Control
                  type="text"
                  value={formData.projectId}
                  readOnly
                  className="bg-light fw-bold"
                />
              </Form.Group>
              <Form.Group as={Col} md={3}>
                <Form.Label>Project Name *</Form.Label>
                <Form.Control
                  type="text"
                  name="projectName"
                  value={formData.projectName}
                  onChange={handleChange}
                  isInvalid={!!errors.projectName}
                  placeholder="e.g., Employee Management System"
                />
                <Form.Control.Feedback type="invalid">
                  {errors.projectName}
                </Form.Control.Feedback>
              </Form.Group>
              <Form.Group as={Col} md={3}>
                <Form.Label>Project Code *</Form.Label>
                <Form.Control
                  type="text"
                  name="projectCode"
                  value={formData.projectCode}
                  onChange={handleChange}
                  isInvalid={!!errors.projectCode}
                  placeholder="e.g., EMS-001"
                  style={{ textTransform: "uppercase" }}
                />
                <Form.Control.Feedback type="invalid">
                  {errors.projectCode}
                </Form.Control.Feedback>
                <Form.Text className="text-muted">
                  Format: ABC-123 (3-6 letters, dash, 3 digits)
                </Form.Text>
              </Form.Group>
              <Form.Group as={Col} md={3}>
                <Form.Label>Project Type</Form.Label>
                <Form.Select
                  name="projectType"
                  value={formData.projectType}
                  onChange={handleChange}
                >
                  <option value="Internal">Internal Project</option>
                  <option value="Client Based">Client Project</option>
                  <option value="Research">Research & Development</option>
                  <option value="Maintenance">Maintenance</option>
                  <option value="Support">Support Project</option>
                </Form.Select>
              </Form.Group>
            </Row>

            <Row className="mb-3">
              <Form.Group as={Col} md={12}>
                <Form.Label>Project Description</Form.Label>
                <Form.Control
                  as="textarea"
                  rows={3}
                  name="projectDescription"
                  value={formData.projectDescription}
                  onChange={handleChange}
                  placeholder="Describe project objectives, scope, and deliverables..."
                />
              </Form.Group>
            </Row>
          </Card.Body>
        </Card>

        {/* 2️⃣ Client Information */}
        <Card className="shadow-sm border-0 mb-4">
          <Card.Header className="bg-white py-3">
            <h5 className="text-primary">👥 Client Information (Optional)</h5>
          </Card.Header>
          <Card.Body>
            <Row className="mb-3">
              <Form.Group as={Col} md={4}>
                <Form.Label>Client Name</Form.Label>
                <Form.Control
                  type="text"
                  name="clientName"
                  value={formData.clientName}
                  onChange={handleChange}
                  placeholder="Client full name"
                />
              </Form.Group>
              <Form.Group as={Col} md={4}>
                <Form.Label>Client Company</Form.Label>
                <Form.Control
                  type="text"
                  name="clientCompany"
                  value={formData.clientCompany}
                  onChange={handleChange}
                  placeholder="Company name"
                />
              </Form.Group>
              <Form.Group as={Col} md={4}>
                <Form.Label>Client Email</Form.Label>
                <Form.Control
                  type="email"
                  name="clientEmail"
                  value={formData.clientEmail}
                  onChange={handleChange}
                  isInvalid={!!errors.clientEmail}
                  placeholder="client@company.com"
                />
                <Form.Control.Feedback type="invalid">
                  {errors.clientEmail}
                </Form.Control.Feedback>
              </Form.Group>
            </Row>

            <Row className="mb-3">
              <Form.Group as={Col} md={4}>
                <Form.Label>Client Contact Number</Form.Label>
                <Form.Control
                  type="tel"
                  name="clientContactNumber"
                  value={formData.clientContactNumber}
                  onChange={handleChange}
                  isInvalid={!!errors.clientContactNumber}
                  placeholder="+1 (123) 456-7890"
                />
                <Form.Control.Feedback type="invalid">
                  {errors.clientContactNumber}
                </Form.Control.Feedback>
              </Form.Group>
            </Row>
          </Card.Body>
        </Card>

        {/* 3️⃣ Project Manager & Team */}
        <Card className="shadow-sm border-0 mb-4">
          <Card.Header className="bg-white py-3">
            <h5 className="text-primary">
              <Users className="me-2" /> Project Manager & Team
            </h5>
          </Card.Header>
          <Card.Body>
            <Row className="mb-3">
              <Form.Group as={Col} md={6}>
                <Form.Label>Project Manager</Form.Label>
                <Form.Select
                  name="projectManagerId"
                  value={formData.projectManagerId}
                  onChange={(e) => {
                    const selectedEmployee = employees.find(emp => emp.employeeId === e.target.value);
                    setFormData(prev => ({
                      ...prev,
                      projectManagerId: e.target.value,
                      projectManagerName: selectedEmployee?.fullName || "",
                      projectManagerEmail: selectedEmployee?.officialEmail || ""
                    }));
                  }}
                >
                  <option value="">-- Select Project Manager --</option>
                  {employees.map(emp => (
                    <option key={emp.employeeId} value={emp.employeeId}>
                      {emp.fullName} ({emp.employeeId})
                    </option>
                  ))}
                </Form.Select>
              </Form.Group>
              <Form.Group as={Col} md={6}>
                <Form.Label>PM Email</Form.Label>
                <Form.Control
                  type="email"
                  value={formData.projectManagerEmail}
                  readOnly
                  className="bg-light"
                  placeholder="Auto-filled"
                />
              </Form.Group>
            </Row>
            <Row className="mb-3">
              <Form.Group as={Col} md={4}>
                <Form.Label>Estimated Team Size</Form.Label>
                <Form.Control
                  type="number"
                  name="estimatedTeamSize"
                  value={formData.estimatedTeamSize}
                  onChange={handleChange}
                  isInvalid={!!errors.estimatedTeamSize}
                  min={1}
                  max={100}
                />
                <Form.Control.Feedback type="invalid">
                  {errors.estimatedTeamSize}
                </Form.Control.Feedback>
              </Form.Group>
              <Form.Group as={Col} md={4}>
                <Form.Label>Project Location</Form.Label>
                <Form.Select
                  name="projectLocation"
                  value={formData.projectLocation}
                  onChange={handleChange}
                >
                  <option value="Remote">Remote</option>
                  <option value="On-Site">On-Site</option>
                  <option value="Hybrid">Hybrid</option>
                </Form.Select>
              </Form.Group>
              <Form.Group as={Col} md={4}>
                <Form.Label>Department (Optional)</Form.Label>
                <Form.Select
                  defaultValue=""
                  onChange={() => {
                    // Optional: can add department selection logic
                  }}
                >
                  <option value="">-- Select Department --</option>
                  {departments && departments.map(dept => (
                    <option key={dept.id || dept.departmentId} value={dept.departmentId || dept.id}>
                      {dept.departmentName}
                    </option>
                  ))}
                </Form.Select>
              </Form.Group>
            </Row>
          </Card.Body>
        </Card>

        {/* 4️⃣ Project Timeline */}
        <Card className="shadow-sm border-0 mb-4">
          <Card.Header className="bg-white py-3">
            <h5 className="text-primary">
              <Calendar className="me-2" /> Project Timeline
            </h5>
          </Card.Header>
          <Card.Body>
            <Row className="mb-3">
              <Form.Group as={Col} md={3}>
                <Form.Label>Project Start Date *</Form.Label>
                <Form.Control
                  type="date"
                  name="projectStartDate"
                  value={formData.projectStartDate}
                  onChange={handleChange}
                  isInvalid={!!errors.projectStartDate}
                />
                <Form.Control.Feedback type="invalid">
                  {errors.projectStartDate}
                </Form.Control.Feedback>
              </Form.Group>
              <Form.Group as={Col} md={3}>
                <Form.Label>Expected End Date *</Form.Label>
                <Form.Control
                  type="date"
                  name="expectedEndDate"
                  value={formData.expectedEndDate}
                  onChange={handleChange}
                  isInvalid={!!errors.expectedEndDate}
                  min={formData.projectStartDate}
                />
                <Form.Control.Feedback type="invalid">
                  {errors.expectedEndDate}
                </Form.Control.Feedback>
              </Form.Group>
              <Form.Group as={Col} md={3}>
                <Form.Label>Project Duration</Form.Label>
                <Form.Control
                  type="text"
                  value={`${formData.projectDuration} days`}
                  readOnly
                  className="bg-light fw-bold"
                />
              </Form.Group>
              <Form.Group as={Col} md={3}>
                <Form.Label>Project Priority</Form.Label>
                <Form.Select
                  name="projectPriority"
                  value={formData.projectPriority}
                  onChange={handleChange}
                >
                  <option value="Low">Low Priority</option>
                  <option value="Medium">Medium Priority</option>
                  <option value="High">High Priority</option>
                  <option value="Critical">Critical Priority</option>
                </Form.Select>
                <div className={`mt-2 text-${priorityColors[formData.projectPriority]}`}>
                  <small>
                    {formData.projectPriority === "Critical" && "⚠️ Immediate attention required"}
                    {formData.projectPriority === "High" && "⚠️ High priority project"}
                    {formData.projectPriority === "Medium" && "✅ Normal priority"}
                    {formData.projectPriority === "Low" && "ℹ️ Low priority"}
                  </small>
                </div>
              </Form.Group>
            </Row>
          </Card.Body>
        </Card>

        {/* 5️⃣ Project Configuration */}
        <Card className="shadow-sm border-0 mb-4">
          <Card.Header className="bg-white py-3">
            <h5 className="text-primary">⚙️ Project Configuration</h5>
          </Card.Header>
          <Card.Body>
            <Row className="mb-3">
              <Form.Group as={Col} md={6}>
                <Form.Label>Technology Stack</Form.Label>
                <div className="d-flex gap-2 mb-2">
                  <Form.Control
                    value={currentTechnology}
                    onChange={(e) => setCurrentTechnology(e.target.value)}
                    placeholder="e.g., React, Node.js, MongoDB"
                  />
                  <CustomButton
                    variant="outline-success"
                    onClick={handleAddTechnology}
                  >
                    Add
                  </CustomButton>
                </div>
                {formData.technologyStack.length > 0 ? (
                  <div className="d-flex flex-wrap gap-2 mt-2">
                    {formData.technologyStack.map((tech, index) => (
                      <span key={index} className="badge bg-primary d-flex align-items-center gap-1">
                        {tech}
                        <button
                          type="button"
                          className="btn-close btn-close-white btn-sm"
                          onClick={() => handleDeleteTechnology(tech)}
                          aria-label="Remove"
                        />
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="text-muted small mt-2">No technologies added yet</p>
                )}
              </Form.Group>
              <Form.Group as={Col} md={3}>
                <Form.Label>Estimated Team Size</Form.Label>
                <Form.Control
                  type="number"
                  name="estimatedTeamSize"
                  value={formData.estimatedTeamSize}
                  onChange={handleChange}
                  min="1"
                  max="100"
                  isInvalid={!!errors.estimatedTeamSize}
                  placeholder="0"
                />
                <Form.Control.Feedback type="invalid">
                  {errors.estimatedTeamSize}
                </Form.Control.Feedback>
              </Form.Group>
              <Form.Group as={Col} md={3}>
                <Form.Label>Project Location</Form.Label>
                <Form.Select
                  name="projectLocation"
                  value={formData.projectLocation}
                  onChange={handleChange}
                >
                  <option value="Remote">Remote</option>
                  <option value="Onsite">Onsite</option>
                  <option value="Hybrid">Hybrid</option>
                  <option value="Offshore">Offshore</option>
                </Form.Select>
              </Form.Group>
            </Row>

            <Row className="mb-3">
              <Form.Group as={Col} md={3}>
                <Form.Label>Project Budget</Form.Label>
                <div className="d-flex gap-2">
                  <Form.Control
                    type="number"
                    name="projectBudget"
                    value={formData.projectBudget}
                    onChange={handleChange}
                    min="0"
                    placeholder="0.00"
                  />
                  <Form.Select
                    name="budgetCurrency"
                    value={formData.budgetCurrency}
                    onChange={handleChange}
                    style={{ width: "100px" }}
                  >
                    <option value="USD">USD</option>
                    <option value="EUR">EUR</option>
                    <option value="GBP">GBP</option>
                    <option value="INR">INR</option>
                    <option value="JPY">JPY</option>
                  </Form.Select>
                </div>
              </Form.Group>
              <Form.Group as={Col} md={9}>
                <Form.Label>Required Skills</Form.Label>
                <div className="d-flex gap-2 mb-2">
                  <Form.Control
                    value={currentSkill}
                    onChange={(e) => setCurrentSkill(e.target.value)}
                    placeholder="e.g., JavaScript, Project Management, UI/UX"
                  />
                  <CustomButton
                    variant="outline-info"
                    onClick={handleAddSkill}
                  >
                    Add Skill
                  </CustomButton>
                </div>
                {formData.requiredSkills.length > 0 ? (
                  <div className="d-flex flex-wrap gap-2 mt-2">
                    {formData.requiredSkills.map((skill, index) => (
                      <span key={index} className="badge bg-info d-flex align-items-center gap-1">
                        {skill}
                        <button
                          type="button"
                          className="btn-close btn-close-white btn-sm"
                          onClick={() => handleDeleteSkill(skill)}
                          aria-label="Remove"
                        />
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="text-muted small mt-2">No skills specified yet</p>
                )}
              </Form.Group>
            </Row>
          </Card.Body>
        </Card>

        {/* 5️⃣ Advanced Settings */}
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
                <Form.Group as={Col} md={4}>
                  <Form.Label>Project Phase</Form.Label>
                  <Form.Select
                    name="projectPhase"
                    value={formData.projectPhase}
                    onChange={handleChange}
                  >
                    <option value="Planning">Planning</option>
                    <option value="Initiation">Initiation</option>
                    <option value="Execution">Execution</option>
                    <option value="Monitoring">Monitoring</option>
                    <option value="Closure">Closure</option>
                  </Form.Select>
                </Form.Group>
                <Form.Group as={Col} md={4}>
                  <Form.Label>Project Status</Form.Label>
                  <Form.Select
                    name="projectStatus"
                    value={formData.projectStatus}
                    onChange={handleChange}
                  >
                    <option value="Not Started">Not Started</option>
                    <option value="Planning">Planning</option>
                    <option value="In Progress">In Progress</option>
                    <option value="On Hold">On Hold</option>
                    <option value="Completed">Completed</option>
                    <option value="Cancelled">Cancelled</option>
                  </Form.Select>
                </Form.Group>
              </Row>

              <Row className="mb-3">
                <Form.Group as={Col} md={12}>
                  <Form.Label>Project Notes / Special Instructions</Form.Label>
                  <Form.Control
                    as="textarea"
                    rows={3}
                    name="projectNotes"
                    value={formData.projectNotes}
                    onChange={handleChange}
                    placeholder="Additional notes, assumptions, constraints, or special instructions..."
                  />
                </Form.Group>
              </Row>
            </Card.Body>
          )}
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

export default CreateProject;