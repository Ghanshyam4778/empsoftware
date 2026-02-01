import React, { useState, useEffect } from "react";
import {
  Card,
  Row,
  Col,
  Form,
  Alert,
  Badge,
  Modal,
  ListGroup,
  Button,
  Table,
} from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import { useProject } from "../../context/hooks";
import { useEmployee } from "../../context/hooks"; // Assuming employee context exists
import CustomButton from "../../components/buttons/CustomButton";
import {
  UserCheck,
  Users,
  Target,
  Calendar,
  Award,
  CheckCircle,
  XCircle,
  Search,
  Filter,
  ChevronRight,
} from "lucide-react";

function AssignProjectManager() {
  const navigate = useNavigate();
  const { projects, updateProject, showToast } = useProject();
  const { employees } = useEmployee();

  const [selectedProjectId, setSelectedProjectId] = useState("");
  const [selectedManagerId, setSelectedManagerId] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [managerResponsibility, setManagerResponsibility] = useState("");
  const [assignmentDate] = useState(new Date().toISOString().split("T")[0]);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [filteredManagers, setFilteredManagers] = useState([]);
  const [recentAssignments, setRecentAssignments] = useState([]);
  const [showManagersModal, setShowManagersModal] = useState(false);

  // Show all projects (previously filtered to active projects without managers)
  // Keep them sorted by project name for easier selection
  const activeProjects = (projects || []).slice().sort((a, b) => {
    const aName = (a.projectName || "").toLowerCase();
    const bName = (b.projectName || "").toLowerCase();
    return aName.localeCompare(bName);
  });

  // Get current project
  const currentProject = projects.find(proj => proj.projectId === selectedProjectId);

  // Get managers (employees with manager roles)
  const managerCandidates = employees.filter(emp => {
    const isManager = ["Manager", "Project Manager", "Team Lead", "Senior Manager", "Director"]
      .some(title => emp.designation?.includes(title));
    return isManager && emp.employeeStatus === "Active";
  });

  // Filter managers based on search
  useEffect(() => {
    // If a project is selected and there's no search term, show all managers
    if (selectedProjectId && !searchTerm) {
      setFilteredManagers(managerCandidates);
      return;
    }

    if (searchTerm) {
      const filtered = managerCandidates.filter(manager =>
        manager.employeeName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        manager.designation?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        manager.department?.toLowerCase().includes(searchTerm.toLowerCase())
      );
      setFilteredManagers(filtered);
    } else {
      setFilteredManagers(managerCandidates);
    }
  }, [searchTerm, employees]);

  // Load recent assignments
  useEffect(() => {
    const recent = projects
      .filter(proj => proj.projectManagerId && proj.managerAssignedDate)
      .sort((a, b) => new Date(b.managerAssignedDate) - new Date(a.managerAssignedDate))
      .slice(0, 5);
    setRecentAssignments(recent);
  }, [projects]);

  // Suggested managers based on project requirements
  const suggestedManagers = filteredManagers
    .filter(manager => {
      // Check if manager has skills matching project requirements
      if (currentProject?.requiredSkills && manager.skills) {
        const matchingSkills = currentProject.requiredSkills.filter(skill =>
          manager.skills.includes(skill)
        );
        return matchingSkills.length > 0;
      }
      return true;
    })
    .slice(0, 3);

  const handleAssignManager = async () => {
    if (!selectedProjectId || !selectedManagerId) {
      showToast("Please select both project and manager", "warning");
      return;
    }

    setLoading(true);
    try {
      const selectedManager = managerCandidates.find(emp => emp.employeeId === selectedManagerId);
      if (!selectedManager) throw new Error("Manager not found");

      const updatedProject = {
        ...currentProject,
        projectManagerId: selectedManagerId,
        projectManagerName: selectedManager.employeeName,
        projectManagerEmail: selectedManager.email,
        managerAssignedDate: new Date().toISOString(),
        managerResponsibility: managerResponsibility,
        updatedAt: new Date().toISOString(),
      };

      await updateProject(updatedProject);
      showToast(`Manager assigned successfully to ${currentProject.projectName}`, "success");
      
      // Reset form
      setSelectedProjectId("");
      setSelectedManagerId("");
      setManagerResponsibility("");
      setShowConfirmModal(false);
      
      // Navigate back after delay
      setTimeout(() => navigate("/projects/all"), 1500);
    } catch (error) {
      console.error("Error assigning manager:", error);
      showToast("Error assigning manager", "danger");
    } finally {
      setLoading(false);
    }
  };

  const handleUnassignManager = async () => {
    if (!currentProject || !currentProject.projectManagerId) return;

    if (window.confirm(`Unassign manager from ${currentProject.projectName}?`)) {
      setLoading(true);
      try {
        const updatedProject = {
          ...currentProject,
          projectManagerId: "",
          projectManagerName: "",
          projectManagerEmail: "",
          managerAssignedDate: "",
          managerResponsibility: "",
          updatedAt: new Date().toISOString(),
        };

        await updateProject(updatedProject);
        showToast("Manager unassigned successfully", "warning");
        setSelectedProjectId("");
      } catch (error) {
        console.error("Error unassigning manager:", error);
        showToast("Error unassigning manager", "danger");
      } finally {
        setLoading(false);
      }
    }
  };

  const getManagerCard = (manager) => (
    <Card 
      className={`shadow-sm border-0 mb-3 hover-shadow ${selectedManagerId === manager.employeeId ? 'border-primary border-2' : ''}`}
      style={{ cursor: "pointer" }}
      onClick={() => setSelectedManagerId(manager.employeeId)}
    >
      <Card.Body className="p-3">
        <Row className="align-items-center">
          <Col xs="auto">
            <div className="bg-primary text-white rounded-circle d-flex align-items-center justify-content-center"
                 style={{ width: "50px", height: "50px" }}>
              <UserCheck size={24} />
            </div>
          </Col>
          <Col>
            <div className="d-flex justify-content-between align-items-start">
              <div>
                <h6 className="mb-1 fw-semibold">{manager.employeeName}</h6>
                <div className="d-flex flex-wrap gap-2 mb-1">
                  <Badge bg="info" className="fw-normal">{manager.employeeId}</Badge>
                  <Badge bg="secondary" className="fw-normal">{manager.designation}</Badge>
                  <Badge bg="success" className="fw-normal">{manager.department}</Badge>
                  {manager.experienceYears && (
                    <Badge bg="warning" className="fw-normal">
                      {manager.experienceYears} yrs exp
                    </Badge>
                  )}
                </div>
                <div className="text-muted small">
                  <span className="me-3">📧 {manager.email}</span>
                  {manager.phone && <span>📞 {manager.phone}</span>}
                </div>
                {manager.skills && manager.skills.length > 0 && (
                  <div className="mt-2">
                    <small className="fw-semibold">Skills:</small>
                    <div className="d-flex flex-wrap gap-1 mt-1">
                      {manager.skills.slice(0, 3).map((skill, index) => (
                        <span key={index} className="badge bg-light text-dark border">
                          {skill}
                        </span>
                      ))}
                      {manager.skills.length > 3 && (
                        <span className="badge bg-light text-dark border">
                          +{manager.skills.length - 3} more
                        </span>
                      )}
                    </div>
                  </div>
                )}
              </div>
              {selectedManagerId === manager.employeeId && (
                <CheckCircle size={24} className="text-success" />
              )}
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
          <h2 className="text-primary fw-bold">
            <UserCheck className="me-2" /> Assign Project Manager
          </h2>
          <p className="text-muted mb-0">
            Assign responsible managers to projects
          </p>
        </div>
        <CustomButton
          variant="outline-secondary"
          onClick={() => navigate("/projects/all")}
        >
          Back to Projects
        </CustomButton>
      </div>

      {/* Project Selection */}
      <Card className="shadow-sm border-0 mb-4">
        <Card.Header className="bg-white py-3">
          <h5 className="text-primary mb-0">🎯 Select Project</h5>
        </Card.Header>
        <Card.Body>
          <Row className="g-3">
            <Col md={8}>
              <Form.Group>
                <Form.Label className="fw-semibold">Select Project *</Form.Label>
                <Form.Select
                  value={selectedProjectId}
                  onChange={(e) => setSelectedProjectId(e.target.value)}
                  size="lg"
                >
                  <option value="">Choose a project...</option>
                  {activeProjects.map(project => (
                    <option key={project.projectId} value={project.projectId}>
                      {project.projectName} ({project.projectCode})
                      {project.projectManagerName && ` - Current: ${project.projectManagerName}`}
                    </option>
                  ))}
                </Form.Select>
                <Form.Text className="text-muted">
                  Shows all projects (sorted alphabetically)
                </Form.Text>
              </Form.Group>
            </Col>
            <Col md={4} className="d-flex align-items-end">
              <div className="w-100 d-flex justify-content-end">
                <CustomButton
                  variant="outline-info"
                  size="sm"
                  onClick={() => setShowManagersModal(true)}
                  className="me-2"
                >
                  View Managers
                </CustomButton>
              </div>
              {currentProject && currentProject.projectManagerName && (
                <Alert variant="warning" className="w-100 mb-0">
                  <div className="d-flex justify-content-between align-items-center">
                    <div>
                      <strong>Current Manager:</strong> {currentProject.projectManagerName}
                      <div className="small">
                        Assigned: {new Date(currentProject.managerAssignedDate).toLocaleDateString()}
                      </div>
                    </div>
                    <CustomButton
                      variant="outline-danger"
                      size="sm"
                      onClick={handleUnassignManager}
                    >
                      <XCircle className="me-1" size={16} />
                      Unassign
                    </CustomButton>
                  </div>
                </Alert>
              )}
            </Col>
          </Row>

          {selectedProjectId && (
            <div className="mt-4">
              <Row>
                <Col md={6}>
                  <Card className="border-0 bg-light">
                    <Card.Body>
                      <h6 className="fw-semibold">Project Information</h6>
                      <div className="small">
                        <div><strong>Project:</strong> {currentProject?.projectName}</div>
                        <div><strong>Code:</strong> {currentProject?.projectCode}</div>
                        <div><strong>Type:</strong> {currentProject?.projectType}</div>
                        <div><strong>Priority:</strong> 
                          <Badge bg={currentProject?.projectPriority === "Critical" ? "danger" : 
                                  currentProject?.projectPriority === "High" ? "warning" : 
                                  currentProject?.projectPriority === "Medium" ? "info" : "success"}
                                  className="ms-2">
                            {currentProject?.projectPriority}
                          </Badge>
                        </div>
                        <div><strong>Timeline:</strong> {currentProject?.projectDuration} days</div>
                        <div><strong>Start Date:</strong> {new Date(currentProject?.projectStartDate).toLocaleDateString()}</div>
                        <div><strong>Status:</strong> {currentProject?.projectStatus}</div>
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
                          Manager-level designation required
                        </ListGroup.Item>
                        <ListGroup.Item className="bg-transparent">
                          <CheckCircle size={16} className="text-success me-2" />
                          Active employment status
                        </ListGroup.Item>
                        <ListGroup.Item className="bg-transparent">
                          <CheckCircle size={16} className="text-success me-2" />
                          Not overloaded with existing projects
                        </ListGroup.Item>
                        {currentProject?.requiredSkills && currentProject.requiredSkills.length > 0 && (
                          <ListGroup.Item className="bg-transparent">
                            <CheckCircle size={16} className="text-success me-2" />
                            Preferred skills: {currentProject.requiredSkills.slice(0, 3).join(", ")}
                          </ListGroup.Item>
                        )}
                      </ListGroup>
                    </Card.Body>
                  </Card>
                </Col>
              </Row>
            </div>
          )}
        </Card.Body>
      </Card>

      {/* Manager Selection */}
      {selectedProjectId && (
        <>
          <Card className="shadow-sm border-0 mb-4">
            <Card.Header className="bg-white py-3">
              <div className="d-flex justify-content-between align-items-center">
                <h5 className="text-primary mb-0">👥 Select Project Manager</h5>
                <div className="text-muted small">
                  {filteredManagers.length} eligible managers found
                </div>
              </div>
            </Card.Header>
            <Card.Body>
              {/* Search Bar */}
              <Row className="mb-4">
                <Col md={8}>
                  <div className="d-flex gap-2">
                    <Form.Control
                      placeholder="Search managers by name, designation, or department..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                    />
                    <CustomButton
                      variant="outline-secondary"
                      onClick={() => setSearchTerm("")}
                    >
                      Clear
                    </CustomButton>
                  </div>
                </Col>
              </Row>

              {/* Suggested Managers */}
              {suggestedManagers.length > 0 && (
                <div className="mb-4">
                  <h6 className="fw-semibold mb-3">
                    <Award className="me-2 text-warning" size={20} />
                    Recommended Managers
                    <small className="text-muted ms-2">(Skills match project requirements)</small>
                  </h6>
                  {suggestedManagers.map(manager => getManagerCard(manager))}
                </div>
              )}

              {/* All Managers */}
              <h6 className="fw-semibold mb-3">All Available Managers</h6>
              {filteredManagers.length > 0 ? (
                <div style={{ maxHeight: "500px", overflowY: "auto" }}>
                  {filteredManagers
                    .filter(manager => !suggestedManagers.includes(manager))
                    .map(manager => getManagerCard(manager))}
                </div>
              ) : (
                <Alert variant="light" className="text-center py-5">
                  <Users size={48} className="mb-3 text-muted" />
                  <h5>No managers found</h5>
                  <p className="text-muted">
                    Try adjusting your search criteria
                  </p>
                </Alert>
              )}

              {/* Manager Responsibility */}
              {selectedManagerId && (
                <div className="mt-4">
                  <Form.Group>
                    <Form.Label className="fw-semibold">
                      Manager Responsibility Note
                    </Form.Label>
                    <Form.Control
                      as="textarea"
                      rows={3}
                      value={managerResponsibility}
                      onChange={(e) => setManagerResponsibility(e.target.value)}
                      placeholder="Describe the manager's responsibilities, authority, and expectations for this project..."
                    />
                    <Form.Text className="text-muted">
                      This note will be visible to the assigned manager
                    </Form.Text>
                  </Form.Group>
                </div>
              )}
            </Card.Body>
          </Card>

          {/* Assignment Button */}
          {selectedManagerId && (
            <Card className="shadow-sm border-0 mb-4 border-primary">
              <Card.Body className="text-center py-4">
                <div className="d-flex justify-content-center align-items-center gap-3 mb-3">
                  <div className="text-end" style={{ minWidth: "200px" }}>
                    <div className="fw-bold">{currentProject?.projectName}</div>
                    <div className="text-muted small">{currentProject?.projectCode}</div>
                  </div>
                  <ChevronRight size={24} className="text-primary" />
                  <div className="text-start" style={{ minWidth: "200px" }}>
                    <div className="fw-bold">
                      {managerCandidates.find(m => m.employeeId === selectedManagerId)?.employeeName}
                    </div>
                    <div className="text-muted small">
                      {managerCandidates.find(m => m.employeeId === selectedManagerId)?.designation}
                    </div>
                  </div>
                </div>
                <CustomButton
                  variant="primary"
                  size="lg"
                  onClick={() => setShowConfirmModal(true)}
                  disabled={!managerResponsibility.trim()}
                >
                  <UserCheck className="me-2" />
                  Assign Manager to Project
                </CustomButton>
                <div className="mt-2 text-muted small">
                  Assignment Date: {new Date(assignmentDate).toLocaleDateString()}
                </div>
              </Card.Body>
            </Card>
          )}
        </>
      )}

      {/* Recent Assignments */}
      {recentAssignments.length > 0 && (
        <Card className="shadow-sm border-0 mt-4">
          <Card.Header className="bg-white py-3">
            <h6 className="mb-0 fw-semibold">🕒 Recent Manager Assignments</h6>
          </Card.Header>
          <Card.Body className="p-0">
            <div className="table-responsive">
              <Table hover>
                <thead className="bg-light">
                  <tr>
                    <th>Project</th>
                    <th>Manager</th>
                    <th>Assigned Date</th>
                    <th>Project Status</th>
                  </tr>
                </thead>
                <tbody>
                  {recentAssignments.map((assignment, index) => (
                    <tr key={index}>
                      <td>
                        <div className="fw-medium">{assignment.projectName}</div>
                        <div className="text-muted small">{assignment.projectCode}</div>
                      </td>
                      <td>
                        <div className="fw-medium">{assignment.projectManagerName}</div>
                        <div className="text-muted small">{assignment.projectManagerEmail}</div>
                      </td>
                      <td>
                        {new Date(assignment.managerAssignedDate).toLocaleDateString()}
                      </td>
                      <td>
                        <Badge bg={
                          assignment.projectStatus === "Completed" ? "success" :
                          assignment.projectStatus === "In Progress" ? "primary" :
                          assignment.projectStatus === "On Hold" ? "warning" : "secondary"
                        }>
                          {assignment.projectStatus}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </div>
          </Card.Body>
        </Card>
      )}

      {/* Confirmation Modal */}
      <Modal show={showConfirmModal} onHide={() => setShowConfirmModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title className="text-primary">
            <UserCheck className="me-2" size={24} />
            Confirm Manager Assignment
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Alert variant="info" className="mb-4">
            <div className="d-flex">
              <Target className="me-3 mt-1" size={24} />
              <div>
                <h6 className="fw-semibold">{currentProject?.projectName}</h6>
                <div className="small">
                  {currentProject?.projectCode} | {currentProject?.projectType}
                </div>
              </div>
            </div>
          </Alert>

          <div className="d-flex align-items-center mb-4">
            <div className="bg-primary text-white rounded-circle d-flex align-items-center justify-content-center me-3"
                 style={{ width: "60px", height: "60px" }}>
              <UserCheck size={28} />
            </div>
            <div>
              <h5 className="mb-0">
                {managerCandidates.find(m => m.employeeId === selectedManagerId)?.employeeName}
              </h5>
              <div className="d-flex flex-wrap gap-2">
                <Badge bg="info">
                  {managerCandidates.find(m => m.employeeId === selectedManagerId)?.employeeId}
                </Badge>
                <Badge bg="secondary">
                  {managerCandidates.find(m => m.employeeId === selectedManagerId)?.designation}
                </Badge>
                <Badge bg="success">
                  {managerCandidates.find(m => m.employeeId === selectedManagerId)?.department}
                </Badge>
              </div>
            </div>
          </div>

          <div className="mb-4">
            <h6 className="fw-semibold">Responsibility Note:</h6>
            <div className="border rounded p-3 bg-light">
              {managerResponsibility || "No responsibility note provided"}
            </div>
          </div>

          <Alert variant="warning">
            <strong>Note:</strong> Assigning this manager will make them responsible for:
            <ul className="mb-0 mt-2">
              <li>Task creation and assignment</li>
              <li>Project progress tracking</li>
              <li>Team coordination</li>
              <li>Client communication (if applicable)</li>
            </ul>
          </Alert>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowConfirmModal(false)}>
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

      {/* Managers List Modal */}
      <Modal show={showManagersModal} onHide={() => setShowManagersModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>All Available Managers</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {managerCandidates && managerCandidates.length > 0 ? (
            <div style={{ maxHeight: "60vh", overflowY: "auto" }}>
              {managerCandidates.map((m) => (
                <Card key={m.employeeId} className="mb-2">
                  <Card.Body className="p-2 d-flex justify-content-between align-items-center">
                    <div>
                      <div className="fw-semibold">{m.employeeName}</div>
                      <div className="small text-muted">{m.designation} — {m.department}</div>
                      <div className="small text-muted">{m.email}</div>
                    </div>
                    <div>
                      <CustomButton size="sm" variant="outline-primary" onClick={() => { setSelectedManagerId(m.employeeId); setShowManagersModal(false); }}>
                        Select
                      </CustomButton>
                    </div>
                  </Card.Body>
                </Card>
              ))}
            </div>
          ) : (
            <Alert variant="light">No managers available</Alert>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowManagersModal(false)}>Close</Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
}

export default AssignProjectManager;