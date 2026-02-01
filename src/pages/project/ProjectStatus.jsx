import React, { useState } from "react";
import {
  Card,
  Row,
  Col,
  Table,
  Badge,
  ProgressBar,
  Alert,
  Form,
  Dropdown,
  Modal,
  Button,
} from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import { useProject } from "../../context/hooks";
import { useTask } from "../../context/hooks"; // Assuming task context exists
import CustomButton from "../../components/buttons/CustomButton";
import {
  TrendingUp,
  AlertCircle,
  CheckCircle,
  Clock,
  Calendar,
  Users,
  Target,
  Filter,
  Search,
  Download,
  RefreshCw,
  Eye,
  Edit,
  Trash2,
  ChevronDown,
  ChevronUp,
} from "lucide-react";

function ProjectStatus() {
  const navigate = useNavigate();
  const { projects: contextProjects, updateProject, deleteProject, showToast } = useProject();
  const { tasks } = useTask();
  
  // Ensure projects is always an array
  const projects = Array.isArray(contextProjects) ? contextProjects : [];

  const [searchTerm, setSearchTerm] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("All");
  const [selectedPriority, setSelectedPriority] = useState("All");
  const [expandedProject, setExpandedProject] = useState(null);
  const [showUpdateModal, setShowUpdateModal] = useState(null);
  const [statusUpdate, setStatusUpdate] = useState("");
  const [statusRemarks, setStatusRemarks] = useState("");
  const [loading, setLoading] = useState(false);
  const [sortConfig, setSortConfig] = useState({ key: "progress", direction: "desc" });
  const [showDeleteModal, setShowDeleteModal] = useState(null);

  // Calculate project statistics
  const projectStats = projects.reduce((stats, project) => {
    const projectTasks = tasks.filter(task => task.projectId === project.projectId);
    const completedTasks = projectTasks.filter(task => task.status === "Completed");
    const progress = projectTasks.length > 0 ? (completedTasks.length / projectTasks.length) * 100 : 0;
    
    // Update project with calculated values
    if (project.tasks !== projectTasks.length || project.progress !== progress) {
      // This would typically be done via API
    }
    
    return {
      totalProjects: stats.totalProjects + 1,
      totalTasks: stats.totalTasks + projectTasks.length,
      completedTasks: stats.completedTasks + completedTasks.length,
      inProgress: stats.inProgress + (project.projectStatus === "In Progress" ? 1 : 0),
      delayed: stats.delayed + (project.projectStatus === "Delayed" ? 1 : 0),
      completed: stats.completed + (project.projectStatus === "Completed" ? 1 : 0),
    };
  }, {
    totalProjects: 0,
    totalTasks: 0,
    completedTasks: 0,
    inProgress: 0,
    delayed: 0,
    completed: 0,
  });

  // Calculate project progress with tasks
  const projectsWithProgress = projects.map(project => {
    const projectTasks = tasks.filter(task => task.projectId === project.projectId);
    const completedTasks = projectTasks.filter(task => task.status === "Completed");
    const pendingTasks = projectTasks.filter(task => task.status !== "Completed");
    const progress = projectTasks.length > 0 ? (completedTasks.length / projectTasks.length) * 100 : 0;
    
    // Determine status color
    let statusColor = "secondary";
    let statusLabel = project.projectStatus;
    
    if (project.projectStatus === "Completed") {
      statusColor = "success";
    } else if (project.projectStatus === "In Progress") {
      if (progress >= 80) statusColor = "success";
      else if (progress >= 50) statusColor = "primary";
      else if (progress >= 25) statusColor = "warning";
      else statusColor = "danger";
    } else if (project.projectStatus === "Delayed" || project.projectStatus === "On Hold") {
      statusColor = "danger";
      statusLabel = "Delayed";
    } else if (project.projectStatus === "Not Started") {
      statusColor = "secondary";
    }
    
    // Check if project is at risk (close to deadline with low progress)
    const today = new Date();
    const endDate = new Date(project.expectedEndDate);
    const daysRemaining = Math.ceil((endDate - today) / (1000 * 60 * 60 * 24));
    const isAtRisk = daysRemaining < 7 && progress < 80;
    
    return {
      ...project,
      totalTasks: projectTasks.length,
      completedTasks: completedTasks.length,
      pendingTasks: pendingTasks.length,
      progress: Math.round(progress),
      statusColor,
      statusLabel,
      isAtRisk,
      daysRemaining: Math.max(0, daysRemaining),
      overdue: daysRemaining < 0 ? Math.abs(daysRemaining) : 0,
    };
  });

  // Filter projects
  const filteredProjects = projectsWithProgress
    .filter(project => {
      const matchesSearch = 
        project.projectName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        project.projectCode.toLowerCase().includes(searchTerm.toLowerCase()) ||
        project.projectManagerName?.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesStatus = selectedStatus === "All" || project.statusLabel === selectedStatus;
      const matchesPriority = selectedPriority === "All" || project.projectPriority === selectedPriority;
      
      return matchesSearch && matchesStatus && matchesPriority;
    })
    .sort((a, b) => {
      const aValue = a[sortConfig.key];
      const bValue = b[sortConfig.key];
      
      if (sortConfig.key === "progress" || sortConfig.key === "daysRemaining") {
        return sortConfig.direction === "asc" ? aValue - bValue : bValue - aValue;
      }
      
      if (aValue < bValue) return sortConfig.direction === "asc" ? -1 : 1;
      if (aValue > bValue) return sortConfig.direction === "asc" ? 1 : -1;
      return 0;
    });

  const handleSort = (key) => {
    setSortConfig(prev => ({
      key,
      direction: prev.key === key && prev.direction === "asc" ? "desc" : "asc"
    }));
  };

  const handleStatusUpdate = async () => {
    if (!showUpdateModal || !statusUpdate) return;

    setLoading(true);
    try {
      const projectDocId = showUpdateModal.id || showUpdateModal.projectId;
      if (!projectDocId) {
        showToast("Project ID not found", "danger");
        try { window.dispatchEvent(new CustomEvent('app:addNotification',{ detail: { title: 'Project', body: 'Project ID not found', type: 'danger' } })); } catch(e){console.error(e)}
        return;
      }

      const updates = {
        projectStatus: statusUpdate,
        statusRemarks: statusRemarks,
        statusUpdatedAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      await updateProject(projectDocId, updates);
      showToast(`Project status updated to ${statusUpdate}`, "success");
      try { window.dispatchEvent(new CustomEvent('app:addNotification',{ detail: { title: 'Project', body: `Project status updated to ${statusUpdate}`, type: 'success' } })); } catch(e){console.error(e)}
      setShowUpdateModal(null);
      setStatusUpdate("");
      setStatusRemarks("");
    } catch (error) {
      console.error("Error updating project status:", error);
      showToast(error.message || "Error updating project status", "danger");
      try { window.dispatchEvent(new CustomEvent('app:addNotification',{ detail: { title: 'Project', body: error.message || 'Error updating project status', type: 'danger' } })); } catch(e){console.error(e)}
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteProject = async () => {
    if (!showDeleteModal) return;

    setLoading(true);
    try {
      const projectDocId = showDeleteModal.id || showDeleteModal.projectId;
      if (!projectDocId) {
          showToast("Project ID not found", "danger");
          try { window.dispatchEvent(new CustomEvent('app:addNotification',{ detail: { title: 'Project', body: 'Project ID not found', type: 'danger' } })); } catch(e){console.error(e)}
          return;
        }

      // Call deleteProject with the correct ID
      if (deleteProject) {
        await deleteProject(projectDocId);
      } else {
        // Fallback: update project with deleted status
        const updates = {
          projectStatus: "Deleted",
          isDeleted: true,
          deletedAt: new Date().toISOString(),
        };
        await updateProject(projectDocId, updates);
      }

      showToast(`Project "${showDeleteModal.projectName}" deleted successfully`, "success");
      try { window.dispatchEvent(new CustomEvent('app:addNotification',{ detail: { title: 'Project', body: `Project "${showDeleteModal.projectName}" deleted`, type: 'success' } })); } catch(e){console.error(e)}
      setShowDeleteModal(null);
    } catch (error) {
      console.error("Error deleting project:", error);
      showToast(error.message || "Error deleting project", "danger");
      try { window.dispatchEvent(new CustomEvent('app:addNotification',{ detail: { title: 'Project', body: error.message || 'Error deleting project', type: 'danger' } })); } catch(e){console.error(e)}
    } finally {
      setLoading(false);
    }
  };

  const handleExportReport = () => {
    const csvContent = [
      ["Project Code", "Project Name", "Manager", "Priority", "Status", "Progress", "Total Tasks", "Completed", "Start Date", "End Date", "Days Remaining"],
      ...filteredProjects.map(project => [
        project.projectCode,
        project.projectName,
        project.projectManagerName || "Not Assigned",
        project.projectPriority,
        project.statusLabel,
        `${project.progress}%`,
        project.totalTasks,
        project.completedTasks,
        new Date(project.projectStartDate).toLocaleDateString(),
        new Date(project.expectedEndDate).toLocaleDateString(),
        project.daysRemaining
      ])
    ].map(row => row.join(",")).join("\n");

    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `project_status_report_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    
    showToast("Project report exported successfully!", "success");
    try { window.dispatchEvent(new CustomEvent('app:addNotification',{ detail: { title: 'Project', body: 'Project report exported', type: 'success' } })); } catch(e){console.error(e)}
  };

  const getProgressVariant = (progress) => {
    if (progress >= 80) return "success";
    if (progress >= 50) return "info";
    if (progress >= 25) return "warning";
    return "danger";
  };

  const getStatusOptions = () => [
    "All", "Not Started", "In Progress", "On Hold", "Delayed", "Completed", "Cancelled"
  ];

  const getPriorityOptions = () => [
    "All", "Low", "Medium", "High", "Critical"
  ];

  return (
    <div style={{ padding: "20px", backgroundColor: "#f8f9fa", minHeight: "100vh" }}>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="text-primary fw-bold">
            <TrendingUp className="me-2" /> Project Status Tracking
          </h2>
          <p className="text-muted mb-0">
            Real-time monitoring of project progress and status
          </p>
        </div>
        <div className="d-flex gap-2">
          <CustomButton
            variant="outline-primary"
            onClick={handleExportReport}
          >
            <Download className="me-2" size={18} />
            Export Report
          </CustomButton>
          <CustomButton
            variant="primary"
            onClick={() => navigate("/projects/create")}
          >
            + New Project
          </CustomButton>
        </div>
      </div>

      {/* Statistics Cards */}
      <Row className="mb-4">
        <Col md={2}>
          <Card className="shadow-sm border-0 h-100">
            <Card.Body className="text-center">
              <div className="text-primary fw-bold fs-3">{projectStats.totalProjects}</div>
              <div className="text-muted small">Total Projects</div>
            </Card.Body>
          </Card>
        </Col>
        <Col md={2}>
          <Card className="shadow-sm border-0 h-100">
            <Card.Body className="text-center">
              <div className="text-success fw-bold fs-3">{projectStats.completed}</div>
              <div className="text-muted small">Completed</div>
            </Card.Body>
          </Card>
        </Col>
        <Col md={2}>
          <Card className="shadow-sm border-0 h-100">
            <Card.Body className="text-center">
              <div className="text-primary fw-bold fs-3">{projectStats.inProgress}</div>
              <div className="text-muted small">In Progress</div>
            </Card.Body>
          </Card>
        </Col>
        <Col md={2}>
          <Card className="shadow-sm border-0 h-100">
            <Card.Body className="text-center">
              <div className="text-warning fw-bold fs-3">{projectStats.delayed}</div>
              <div className="text-muted small">Delayed</div>
            </Card.Body>
          </Card>
        </Col>
        <Col md={2}>
          <Card className="shadow-sm border-0 h-100">
            <Card.Body className="text-center">
              <div className="text-info fw-bold fs-3">{projectStats.totalTasks}</div>
              <div className="text-muted small">Total Tasks</div>
            </Card.Body>
          </Card>
        </Col>
        <Col md={2}>
          <Card className="shadow-sm border-0 h-100">
            <Card.Body className="text-center">
              <div className="text-success fw-bold fs-3">{projectStats.completedTasks}</div>
              <div className="text-muted small">Tasks Completed</div>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Filters */}
      <Card className="shadow-sm border-0 mb-4">
        <Card.Body>
          <Row className="g-3">
            <Col md={4}>
              <Form.Group>
                <Form.Label>Search Projects</Form.Label>
                <div className="d-flex gap-2">
                  <Form.Control
                    placeholder="Search by project name, code, or manager..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
              </Form.Group>
            </Col>
            <Col md={3}>
              <Form.Group>
                <Form.Label>Status Filter</Form.Label>
                <Form.Select
                  value={selectedStatus}
                  onChange={(e) => setSelectedStatus(e.target.value)}
                >
                  {getStatusOptions().map(status => (
                    <option key={status} value={status}>{status}</option>
                  ))}
                </Form.Select>
              </Form.Group>
            </Col>
            <Col md={3}>
              <Form.Group>
                <Form.Label>Priority Filter</Form.Label>
                <Form.Select
                  value={selectedPriority}
                  onChange={(e) => setSelectedPriority(e.target.value)}
                >
                  {getPriorityOptions().map(priority => (
                    <option key={priority} value={priority}>{priority}</option>
                  ))}
                </Form.Select>
              </Form.Group>
            </Col>
            <Col md={2} className="d-flex align-items-end">
              <CustomButton
                variant="outline-secondary"
                onClick={() => {
                  setSearchTerm("");
                  setSelectedStatus("All");
                  setSelectedPriority("All");
                }}
                className="w-100"
              >
                Clear Filters
              </CustomButton>
            </Col>
          </Row>
        </Card.Body>
      </Card>

      {/* Projects Table */}
      <Card className="shadow-sm border-0">
        <Card.Header className="bg-white py-3">
          <div className="d-flex justify-content-between align-items-center">
            <h5 className="text-primary mb-0">📊 Project Status Dashboard</h5>
            <div className="text-muted small">
              Showing {filteredProjects.length} of {projects.length} projects
            </div>
          </div>
        </Card.Header>
        <Card.Body className="p-0">
          <div className="table-responsive">
            <Table hover className="mb-0">
              <thead className="bg-light">
                <tr>
                  <th style={{ width: "300px" }}>Project</th>
                  <th>Manager</th>
                  <th onClick={() => handleSort("progress")} style={{ cursor: "pointer" }}>
                    Progress {sortConfig.key === "progress" && (
                      sortConfig.direction === "asc" ? <ChevronUp size={16} /> : <ChevronDown size={16} />
                    )}
                  </th>
                  <th>Tasks</th>
                  <th onClick={() => handleSort("daysRemaining")} style={{ cursor: "pointer" }}>
                    Timeline {sortConfig.key === "daysRemaining" && (
                      sortConfig.direction === "asc" ? <ChevronUp size={16} /> : <ChevronDown size={16} />
                    )}
                  </th>
                  <th>Priority</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredProjects.map((project) => (
                  <React.Fragment key={project.projectId}>
                    <tr className={expandedProject === project.projectId ? "table-active" : ""}>
                      <td>
                        <div className="d-flex align-items-center">
                          <Target className="me-2 text-primary" size={20} />
                          <div>
                            <div className="fw-bold">{project.projectName}</div>
                            <div className="text-muted small">
                              {project.projectCode} | {project.projectType}
                              {project.isAtRisk && (
                                <Badge bg="danger" className="ms-2">At Risk</Badge>
                              )}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td>
                        {project.projectManagerName ? (
                          <div>
                            <div className="fw-medium">{project.projectManagerName}</div>
                            <div className="text-muted small">{project.projectManagerEmail}</div>
                          </div>
                        ) : (
                          <span className="text-muted">Not assigned</span>
                        )}
                      </td>
                      <td>
                        <div className="d-flex align-items-center">
                          <div className="me-3" style={{ width: "100px" }}>
                            <ProgressBar 
                              now={project.progress} 
                              variant={getProgressVariant(project.progress)}
                              label={`${project.progress}%`}
                            />
                          </div>
                          <div className="fw-bold">{project.progress}%</div>
                        </div>
                      </td>
                      <td>
                        <div className="d-flex flex-column">
                          <div className="fw-medium">
                            {project.completedTasks}/{project.totalTasks}
                          </div>
                          <div className="text-muted small">
                            {project.pendingTasks} pending
                          </div>
                        </div>
                      </td>
                      <td>
                        <div>
                          <div className="fw-medium">
                            {project.daysRemaining > 0 ? (
                              <span className="text-success">{project.daysRemaining} days left</span>
                            ) : project.overdue > 0 ? (
                              <span className="text-danger">{project.overdue} days overdue</span>
                            ) : (
                              <span className="text-success">Today</span>
                            )}
                          </div>
                          <div className="text-muted small">
                            Ends: {new Date(project.expectedEndDate).toLocaleDateString()}
                          </div>
                        </div>
                      </td>
                      <td>
                        <Badge bg={
                          project.projectPriority === "Critical" ? "danger" :
                          project.projectPriority === "High" ? "warning" :
                          project.projectPriority === "Medium" ? "info" : "success"
                        }>
                          {project.projectPriority}
                        </Badge>
                      </td>
                      <td>
                        <Badge bg={project.statusColor}>
                          {project.statusLabel}
                        </Badge>
                        {project.overdue > 0 && (
                          <div className="text-danger small mt-1">
                            <AlertCircle size={12} className="me-1" />
                            {project.overdue} days overdue
                          </div>
                        )}
                      </td>
                      <td>
                        <div className="d-flex gap-1">
                          <CustomButton
                            variant="outline-primary"
                            size="sm"
                            onClick={() => navigate(`/projects/${project.projectId}`)}
                            title="View Details"
                          >
                            <Eye size={14} />
                          </CustomButton>
                          <CustomButton
                            variant="outline-warning"
                            size="sm"
                            onClick={() => {
                              setShowUpdateModal(project);
                              setStatusUpdate(project.projectStatus);
                            }}
                            title="Update Status"
                          >
                            <Edit size={14} />
                          </CustomButton>
                          <CustomButton
                            variant="outline-danger"
                            size="sm"
                            onClick={() => setShowDeleteModal(project)}
                            title="Delete Project"
                          >
                            <Trash2 size={14} />
                          </CustomButton>
                          <CustomButton
                            variant="outline-secondary"
                            size="sm"
                            onClick={() => setExpandedProject(
                              expandedProject === project.projectId ? null : project.projectId
                            )}
                            title="More Details"
                          >
                            {expandedProject === project.projectId ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                          </CustomButton>
                        </div>
                      </td>
                    </tr>
                    {expandedProject === project.projectId && (
                      <tr>
                        <td colSpan="7" className="bg-light">
                          <Row className="p-3">
                            <Col md={4}>
                              <h6 className="fw-semibold">Project Details</h6>
                              <div className="small">
                                <div><strong>Start Date:</strong> {new Date(project.projectStartDate).toLocaleDateString()}</div>
                                <div><strong>Duration:</strong> {project.projectDuration} days</div>
                                <div><strong>Technology:</strong> {project.technologyStack?.slice(0, 3).join(", ")}</div>
                                <div><strong>Budget:</strong> {project.projectBudget ? `${project.budgetCurrency} ${project.projectBudget.toLocaleString()}` : "Not set"}</div>
                              </div>
                            </Col>
                            <Col md={4}>
                              <h6 className="fw-semibold">Task Breakdown</h6>
                              <div className="small">
                                <div><strong>Total Tasks:</strong> {project.totalTasks}</div>
                                <div><strong>Completed:</strong> {project.completedTasks}</div>
                                <div><strong>Pending:</strong> {project.pendingTasks}</div>
                                <div><strong>Completion Rate:</strong> {project.progress}%</div>
                              </div>
                              <div className="mt-2">
                                <ProgressBar className="mt-1">
                                  <ProgressBar 
                                    variant="success" 
                                    now={project.completedTasks} 
                                    max={project.totalTasks || 1}
                                    label={`${project.completedTasks} done`}
                                  />
                                  <ProgressBar 
                                    variant="warning" 
                                    now={project.pendingTasks} 
                                    max={project.totalTasks || 1}
                                    label={`${project.pendingTasks} pending`}
                                  />
                                </ProgressBar>
                              </div>
                            </Col>
                            <Col md={4}>
                              <h6 className="fw-semibold">Timeline Analysis</h6>
                              <div className="small">
                                <div><strong>Days Remaining:</strong> {project.daysRemaining}</div>
                                <div><strong>Overdue Days:</strong> {project.overdue}</div>
                                <div><strong>Progress vs Timeline:</strong> 
                                  {project.progress < (100 - (project.daysRemaining / project.projectDuration) * 100) ? 
                                    <Badge bg="danger" className="ms-2">Behind Schedule</Badge> : 
                                    <Badge bg="success" className="ms-2">On Track</Badge>
                                  }
                                </div>
                                <div><strong>Last Updated:</strong> {new Date(project.updatedAt).toLocaleDateString()}</div>
                              </div>
                            </Col>
                          </Row>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                ))}
                
                {filteredProjects.length === 0 && (
                  <tr>
                    <td colSpan="7" className="text-center py-5">
                      <div className="text-muted">
                        <Target size={48} className="mb-3" />
                        <h5>No projects found</h5>
                        <p>Try adjusting your filters or create a new project</p>
                        <CustomButton
                          variant="primary"
                          onClick={() => navigate("/projects/create")}
                        >
                          Create New Project
                        </CustomButton>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </Table>
          </div>
        </Card.Body>
      </Card>

      {/* Status Update Modal */}
      <Modal show={showUpdateModal} onHide={() => setShowUpdateModal(null)}>
        <Modal.Header closeButton>
          <Modal.Title className="text-primary">
            <Edit className="me-2" size={24} />
            Update Project Status
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {showUpdateModal && (
            <div>
              <Alert variant="info" className="mb-4">
                <div className="d-flex">
                  <Target className="me-3 mt-1" size={24} />
                  <div>
                    <h6 className="fw-semibold">{showUpdateModal.projectName}</h6>
                    <div className="small">
                      {showUpdateModal.projectCode} | Current Status: {showUpdateModal.projectStatus}
                    </div>
                  </div>
                </div>
              </Alert>

              <Form.Group className="mb-3">
                <Form.Label className="fw-semibold">New Status *</Form.Label>
                <Form.Select
                  value={statusUpdate}
                  onChange={(e) => setStatusUpdate(e.target.value)}
                >
                  <option value="">Select Status</option>
                  <option value="Not Started">Not Started</option>
                  <option value="In Progress">In Progress</option>
                  <option value="On Hold">On Hold</option>
                  <option value="Delayed">Delayed</option>
                  <option value="Completed">Completed</option>
                  <option value="Cancelled">Cancelled</option>
                </Form.Select>
              </Form.Group>

              <Form.Group className="mb-3">
                <Form.Label className="fw-semibold">Remarks / Reason</Form.Label>
                <Form.Control
                  as="textarea"
                  rows={3}
                  value={statusRemarks}
                  onChange={(e) => setStatusRemarks(e.target.value)}
                  placeholder="Explain the reason for status change..."
                />
                <Form.Text className="text-muted">
                  This will be recorded in project history
                </Form.Text>
              </Form.Group>

              <Alert variant="warning">
                <strong>Note:</strong> Changing status to "Completed" will:
                <ul className="mb-0 mt-2">
                  <li>Mark all pending tasks as completed</li>
                  <li>Generate project completion report</li>
                  <li>Notify all team members</li>
                  <li>Archive project data</li>
                </ul>
              </Alert>
            </div>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowUpdateModal(null)}>
            Cancel
          </Button>
          <Button 
            variant="primary" 
            onClick={handleStatusUpdate}
            disabled={loading || !statusUpdate}
          >
            {loading ? "Updating..." : "Update Status"}
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Delete Project Modal */}
      <Modal show={showDeleteModal} onHide={() => setShowDeleteModal(null)} backdrop="static" keyboard={false}>
        <Modal.Header closeButton className="border-danger">
          <Modal.Title className="text-danger">
            <AlertCircle className="me-2" size={24} />
            Delete Project
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {showDeleteModal && (
            <div>
              <Alert variant="danger" className="mb-4">
                <AlertCircle className="me-2" size={20} />
                <strong>Warning:</strong> This action cannot be undone!
              </Alert>

              <div className="mb-4">
                <p className="mb-2">You are about to delete the following project:</p>
                <Card className="bg-light">
                  <Card.Body>
                    <h6 className="fw-semibold text-danger mb-2">{showDeleteModal.projectName}</h6>
                    <div className="small">
                      <div><strong>Project Code:</strong> {showDeleteModal.projectCode}</div>
                      <div><strong>Manager:</strong> {showDeleteModal.projectManagerName || "Not assigned"}</div>
                      <div><strong>Status:</strong> {showDeleteModal.projectStatus}</div>
                      <div><strong>Progress:</strong> {showDeleteModal.progress}%</div>
                      <div><strong>Total Tasks:</strong> {showDeleteModal.totalTasks}</div>
                    </div>
                  </Card.Body>
                </Card>
              </div>

              <Alert variant="warning">
                <strong>This will:</strong>
                <ul className="mb-0 mt-2">
                  <li>Mark the project as deleted</li>
                  <li>Remove it from active projects list</li>
                  <li>Archive all associated data</li>
                  <li>Notify all team members</li>
                </ul>
              </Alert>

              <Form.Group className="mt-3">
                <Form.Check
                  type="checkbox"
                  label={`I confirm deletion of "${showDeleteModal.projectName}"`}
                  id="confirm-delete"
                />
              </Form.Group>
            </div>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowDeleteModal(null)}>
            Cancel
          </Button>
          <Button 
            variant="danger" 
            onClick={handleDeleteProject}
            disabled={loading}
          >
            {loading ? "Deleting..." : "Delete Project"}
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
}

export default ProjectStatus;