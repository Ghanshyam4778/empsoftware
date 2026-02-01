import React, { useState, useEffect } from "react";
import {
  Card,
  Row,
  Col,
  Form,
  Table,
  Badge,
  InputGroup,
  Modal,
  ListGroup,
  Alert,
  Button,
} from "react-bootstrap";
import {
  Search,
  User,
  Building,
  Mail,
  Phone,
  Calendar,
  Award,
  CheckCircle,
  XCircle,
  ChevronRight,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useDepartment } from "../../context/hooks";
import { useEmployee } from "../../context/hooks"; // Assuming you have employee context
import CustomButton from "../../components/buttons/CustomButton";

function AssignManager() {
  const navigate = useNavigate();
  const { departments, updateDepartment, showToast } = useDepartment();
  const { employees } = useEmployee();

  const [selectedDepartment, setSelectedDepartment] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedManager, setSelectedManager] = useState(null);
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [showUnassignModal, setShowUnassignModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [filteredEmployees, setFilteredEmployees] = useState([]);

  // Get current department
  const currentDepartment = (departments || []).find(dept => dept.departmentId === selectedDepartment);

  // Filter eligible employees (not already managers, in same department, etc.)
  useEffect(() => {
    if (employees && employees.length > 0) {
      const filtered = employees.filter(emp => {
        // Basic search filter
        const matchesSearch = 
          emp.employeeName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          emp.employeeId?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          emp.designation?.toLowerCase().includes(searchTerm.toLowerCase());

        // Check if already a manager in another department
        const isAlreadyManager = (departments || []).some(dept => 
          dept.departmentHeadEmployeeId === emp.employeeId && dept.departmentId !== selectedDepartment
        );

        return matchesSearch && !isAlreadyManager && emp.employeeStatus === "Active";
      });
      setFilteredEmployees(filtered);
    }
  }, [employees, searchTerm, selectedDepartment, departments]);

  // Suggested managers based on criteria
  const suggestedManagers = filteredEmployees
    .filter(emp => {
      const isSenior = ["Manager", "Director", "Senior Manager", "Team Lead"].some(title => 
        emp.designation?.includes(title)
      );
      const hasExperience = emp.experienceYears >= 3;
      return isSenior && hasExperience;
    })
    .slice(0, 5);

  const handleSelectManager = (employee) => {
    setSelectedManager(employee);
    setShowAssignModal(true);
  };

  const handleAssignManager = async () => {
    if (!selectedManager || !currentDepartment) return;

    setLoading(true);
    try {
      const updatedDepartment = {
        ...currentDepartment,
        departmentHeadName: selectedManager.employeeName,
        departmentHeadEmployeeId: selectedManager.employeeId,
        departmentHeadEmail: selectedManager.email,
        departmentHeadPhone: selectedManager.phone,
        updatedAt: new Date().toISOString(),
      };

      await updateDepartment(updatedDepartment);
      showToast(`Manager assigned successfully to ${currentDepartment.departmentName}`, "success");
      
      // Reset selection
      setSelectedDepartment("");
      setSelectedManager(null);
      setShowAssignModal(false);
      
      // Navigate back after a delay
      setTimeout(() => navigate("/departments/all"), 1500);
    } catch (error) {
      console.error("Error assigning manager:", error);
      showToast("Error assigning manager", "danger");
    } finally {
      setLoading(false);
    }
  };

  const handleUnassignManager = async () => {
    if (!currentDepartment) return;

    setLoading(true);
    try {
      const updatedDepartment = {
        ...currentDepartment,
        departmentHeadName: "",
        departmentHeadEmployeeId: "",
        departmentHeadEmail: "",
        departmentHeadPhone: "",
        updatedAt: new Date().toISOString(),
      };

      await updateDepartment(updatedDepartment);
      showToast("Manager unassigned successfully", "warning");
      setShowUnassignModal(false);
      setSelectedDepartment("");
    } catch (error) {
      console.error("Error unassigning manager:", error);
      showToast("Error unassigning manager", "danger");
    } finally {
      setLoading(false);
    }
  };

  const getEmployeeCard = (employee) => (
    <Card className="shadow-sm border-0 mb-2 hover-shadow" style={{ cursor: "pointer" }}>
      <Card.Body className="p-3">
        <Row className="align-items-center">
          <Col xs="auto">
            <div className="bg-primary text-white rounded-circle d-flex align-items-center justify-content-center"
                 style={{ width: "50px", height: "50px" }}>
              <User size={24} />
            </div>
          </Col>
          <Col>
            <div className="d-flex justify-content-between align-items-start">
              <div>
                <h6 className="mb-1 fw-semibold">{employee.employeeName}</h6>
                <div className="d-flex flex-wrap gap-2 mb-1">
                  <Badge bg="info" className="fw-normal">{employee.employeeId}</Badge>
                  <Badge bg="secondary" className="fw-normal">{employee.designation}</Badge>
                  {employee.experienceYears && (
                    <Badge bg="warning" className="fw-normal">
                      {employee.experienceYears} yrs exp
                    </Badge>
                  )}
                </div>
                <div className="text-muted small">
                  <Mail size={12} className="me-1" /> {employee.email}
                  {employee.phone && (
                    <span className="ms-3">
                      <Phone size={12} className="me-1" /> {employee.phone}
                    </span>
                  )}
                </div>
              </div>
              <CustomButton
                variant="outline-primary"
                size="sm"
                onClick={() => handleSelectManager(employee)}
              >
                Select
              </CustomButton>
            </div>
          </Col>
        </Row>
      </Card.Body>
    </Card>
  );

  return (
    <div style={{ padding: "20px", backgroundColor: "#f8f9fa", minHeight: "100vh" }}>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="text-primary fw-bold">👨‍💼 Assign Department Manager</h2>
          <p className="text-muted mb-0">
            Assign or change managers for departments
          </p>
        </div>
        <CustomButton
          variant="outline-secondary"
          onClick={() => navigate("/departments/all")}
        >
          Back to Departments
        </CustomButton>
      </div>

      {/* Department Selection */}
      <Card className="shadow-sm border-0 mb-4">
        <Card.Header className="bg-white py-3">
          <h5 className="text-primary mb-0">🏢 Select Department</h5>
        </Card.Header>
        <Card.Body>
          <Row className="g-3">
            <Col md={6}>
              <Form.Group>
                <Form.Label className="fw-semibold">Select Department *</Form.Label>
                <Form.Select
                  value={selectedDepartment}
                  onChange={(e) => setSelectedDepartment(e.target.value)}
                  size="lg"
                >
                  <option value="">Choose a department...</option>
                  {departments
                    .filter(dept => dept.departmentStatus === "Active")
                    .sort((a, b) => a.departmentName.localeCompare(b.departmentName))
                    .map(dept => (
                      <option key={dept.departmentId} value={dept.departmentId}>
                        {dept.departmentName} ({dept.departmentCode})
                        {dept.departmentHeadName && ` - Current: ${dept.departmentHeadName}`}
                      </option>
                    ))}
                </Form.Select>
              </Form.Group>
            </Col>
            <Col md={6} className="d-flex align-items-end">
              {currentDepartment && currentDepartment.departmentHeadName && (
                <div className="w-100">
                  <Alert variant="info" className="mb-0">
                    <div className="d-flex justify-content-between align-items-center">
                      <div>
                        <strong>Current Manager:</strong> {currentDepartment.departmentHeadName}
                        <div className="small">
                          {currentDepartment.departmentHeadEmail} | {currentDepartment.departmentHeadEmployeeId}
                        </div>
                      </div>
                      <CustomButton
                        variant="outline-danger"
                        size="sm"
                        onClick={() => setShowUnassignModal(true)}
                      >
                        <XCircle className="me-1" size={16} />
                        Unassign
                      </CustomButton>
                    </div>
                  </Alert>
                </div>
              )}
            </Col>
          </Row>

          {selectedDepartment && (
            <div className="mt-4">
              <Row>
                <Col md={6}>
                  <Card className="border-0 bg-light">
                    <Card.Body>
                      <h6 className="fw-semibold">Department Information</h6>
                      <div className="small">
                        <div><strong>Department:</strong> {currentDepartment?.departmentName}</div>
                        <div><strong>Code:</strong> {currentDepartment?.departmentCode}</div>
                        <div><strong>Type:</strong> {currentDepartment?.departmentType}</div>
                        <div><strong>Location:</strong> {currentDepartment?.departmentLocation}</div>
                        <div><strong>Employees:</strong> {currentDepartment?.currentEmployeeCount} / {currentDepartment?.totalPositions}</div>
                      </div>
                    </Card.Body>
                  </Card>
                </Col>
                <Col md={6}>
                  <Card className="border-0 bg-light">
                    <Card.Body>
                      <h6 className="fw-semibold">Manager Requirements</h6>
                      <ListGroup variant="flush" className="small">
                        <ListGroup.Item className="bg-transparent">
                          <CheckCircle size={16} className="text-success me-2" />
                          Minimum 3 years of experience
                        </ListGroup.Item>
                        <ListGroup.Item className="bg-transparent">
                          <CheckCircle size={16} className="text-success me-2" />
                          Manager-level designation
                        </ListGroup.Item>
                        <ListGroup.Item className="bg-transparent">
                          <CheckCircle size={16} className="text-success me-2" />
                          Active employment status
                        </ListGroup.Item>
                        <ListGroup.Item className="bg-transparent">
                          <CheckCircle size={16} className="text-success me-2" />
                          Not currently managing another department
                        </ListGroup.Item>
                      </ListGroup>
                    </Card.Body>
                  </Card>
                </Col>
              </Row>
            </div>
          )}
        </Card.Body>
      </Card>

      {/* Employee Search and Selection */}
      {selectedDepartment && (
        <>
          <Card className="shadow-sm border-0 mb-4">
            <Card.Header className="bg-white py-3">
              <div className="d-flex justify-content-between align-items-center">
                <h5 className="text-primary mb-0">👥 Select New Manager</h5>
                <div className="text-muted small">
                  {filteredEmployees.length} eligible employees found
                </div>
              </div>
            </Card.Header>
            <Card.Body>
              {/* Search Bar */}
              <Row className="mb-4">
                <Col md={8}>
                  <InputGroup>
                    <InputGroup.Text>
                      <Search size={18} />
                    </InputGroup.Text>
                    <Form.Control
                      placeholder="Search employees by name, ID, or designation..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                    />
                  </InputGroup>
                </Col>
                <Col md={4}>
                  <div className="d-flex gap-2">
                    <CustomButton
                      variant="outline-secondary"
                      onClick={() => setSearchTerm("")}
                      className="w-100"
                    >
                      Clear Search
                    </CustomButton>
                  </div>
                </Col>
              </Row>

              {/* Suggested Managers */}
              {suggestedManagers.length > 0 && (
                <div className="mb-4">
                  <h6 className="fw-semibold mb-3">
                    <Award className="me-2 text-warning" size={20} />
                    Suggested Managers
                    <small className="text-muted ms-2">(Based on seniority and experience)</small>
                  </h6>
                  {suggestedManagers.map(emp => getEmployeeCard(emp))}
                </div>
              )}

              {/* All Eligible Employees */}
              <h6 className="fw-semibold mb-3">All Eligible Employees</h6>
              {filteredEmployees.length > 0 ? (
                <div style={{ maxHeight: "500px", overflowY: "auto" }}>
                  {filteredEmployees
                    .filter(emp => !suggestedManagers.includes(emp))
                    .map(emp => getEmployeeCard(emp))}
                </div>
              ) : (
                <Alert variant="light" className="text-center py-5">
                  <User size={48} className="mb-3 text-muted" />
                  <h5>No eligible employees found</h5>
                  <p className="text-muted">
                    Try adjusting your search criteria or check employee status
                  </p>
                </Alert>
              )}
            </Card.Body>
          </Card>
        </>
      )}

      {/* Assign Manager Modal */}
      <Modal show={showAssignModal} onHide={() => setShowAssignModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title className="text-primary">
            <User className="me-2" size={24} />
            Assign Manager
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {selectedManager && currentDepartment && (
            <div>
              <Alert variant="info" className="mb-4">
                <div className="d-flex">
                  <Building className="me-3 mt-1" size={24} />
                  <div>
                    <h6 className="fw-semibold">{currentDepartment.departmentName}</h6>
                    <div className="small">
                      {currentDepartment.departmentCode} | {currentDepartment.departmentLocation}
                    </div>
                  </div>
                </div>
              </Alert>

              <div className="d-flex align-items-center mb-4">
                <div className="bg-primary text-white rounded-circle d-flex align-items-center justify-content-center me-3"
                     style={{ width: "60px", height: "60px" }}>
                  <User size={28} />
                </div>
                <div>
                  <h5 className="mb-1">{selectedManager.employeeName}</h5>
                  <div className="d-flex flex-wrap gap-2">
                    <Badge bg="info">{selectedManager.employeeId}</Badge>
                    <Badge bg="secondary">{selectedManager.designation}</Badge>
                    <Badge bg="warning">{selectedManager.experienceYears || "0"} years exp</Badge>
                    <Badge bg="success">Active</Badge>
                  </div>
                </div>
              </div>

              <Row className="mb-4">
                <Col md={6}>
                  <div className="mb-3">
                    <strong>Email:</strong>
                    <div className="text-muted">{selectedManager.email}</div>
                  </div>
                  <div className="mb-3">
                    <strong>Phone:</strong>
                    <div className="text-muted">{selectedManager.phone || "N/A"}</div>
                  </div>
                </Col>
                <Col md={6}>
                  <div className="mb-3">
                    <strong>Department:</strong>
                    <div className="text-muted">{selectedManager.departmentName || "N/A"}</div>
                  </div>
                  <div className="mb-3">
                    <strong>Join Date:</strong>
                    <div className="text-muted">
                      {selectedManager.joiningDate ? new Date(selectedManager.joiningDate).toLocaleDateString() : "N/A"}
                    </div>
                  </div>
                </Col>
              </Row>

              <Alert variant="warning">
                <strong>Note:</strong> Assigning this manager will replace any existing manager for this department.
                The manager will receive email notification about this assignment.
              </Alert>
            </div>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowAssignModal(false)}>
            Cancel
          </Button>
          <Button 
            variant="primary" 
            onClick={handleAssignManager}
            disabled={loading}
          >
            {loading ? "Assigning..." : "Confirm Assignment"}
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Unassign Manager Modal */}
      <Modal show={showUnassignModal} onHide={() => setShowUnassignModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title className="text-danger">
            <XCircle className="me-2" size={24} />
            Unassign Manager
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {currentDepartment && currentDepartment.departmentHeadName && (
            <div>
              <p>Are you sure you want to unassign the current manager?</p>
              <Alert variant="danger">
                <strong>{currentDepartment.departmentHeadName}</strong>
                <div className="small">
                  {currentDepartment.departmentHeadEmployeeId} | {currentDepartment.departmentHeadEmail}
                </div>
              </Alert>
              <p className="text-muted small">
                This will remove the manager assignment from {currentDepartment.departmentName}.
                The department will not have a manager until a new one is assigned.
              </p>
            </div>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowUnassignModal(false)}>
            Cancel
          </Button>
          <Button 
            variant="danger" 
            onClick={handleUnassignManager}
            disabled={loading}
          >
            {loading ? "Unassigning..." : "Unassign Manager"}
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
}

export default AssignManager;