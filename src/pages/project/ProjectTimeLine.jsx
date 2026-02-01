import React, { useState, useEffect, useMemo } from "react";
import {
  Card,
  Row,
  Col,
  Form,
  Table,
  Badge,
  Alert,
  Modal,
  ProgressBar,
  Button,
} from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import { useProject } from "../../context/hooks";
import { useTask } from "../../context/hooks";
import CustomButton from "../../components/buttons/CustomButton";
import {
  Calendar,
  Clock,
  Target,
  Users,
  AlertCircle,
  CheckCircle,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  Filter,
  Search,
  Download,
  Plus,
  Edit,
  Trash2,
} from "lucide-react";

function ProjectTimeLine() {
  const navigate = useNavigate();
  const { projects, showToast } = useProject();
  const { tasks } = useTask();

  const [selectedProjectId, setSelectedProjectId] = useState("");
  const [timelineView, setTimelineView] = useState("gantt"); // gantt, list, calendar
  const [showMilestoneModal, setShowMilestoneModal] = useState(false);
  const [newMilestone, setNewMilestone] = useState({
    name: "",
    description: "",
    startDate: "",
    endDate: "",
    status: "Planned",
  });
  const [milestones, setMilestones] = useState([]);
  const [expandedTask, setExpandedTask] = useState(null);
  const [dateRange, setDateRange] = useState({ start: "", end: "" });
  const [loading, setLoading] = useState(false);

  // Get selected project
  const selectedProject = projects.find(proj => proj.projectId === selectedProjectId);
  
  // Get project tasks - wrapped in useMemo to maintain stable reference
  const projectTasks = useMemo(() => 
    selectedProjectId 
      ? tasks.filter(task => task.projectId === selectedProjectId)
      : [],
    [selectedProjectId, tasks]
  );

  // Calculate timeline data
  useEffect(() => {
    if (selectedProject) {
      // Set date range
      setDateRange({
        start: selectedProject.projectStartDate,
        end: selectedProject.expectedEndDate,
      });

      // Generate milestones from tasks
      const taskMilestones = projectTasks
        .filter(task => task.isMilestone)
        .map(task => ({
          id: task.taskId,
          name: task.taskName,
          description: task.description,
          startDate: task.startDate,
          endDate: task.deadline,
          status: task.status,
          type: "task",
          assignee: task.assignedToName,
        }));

      // Combine with project milestones
      const allMilestones = [
        ...(selectedProject.milestones || []),
        ...taskMilestones,
      ].sort((a, b) => new Date(a.startDate) - new Date(b.startDate));

      setMilestones(allMilestones);
    }
  }, [selectedProject, projectTasks]);

  // Calculate timeline progress
  const calculateTimelineProgress = () => {
    if (!selectedProject || milestones.length === 0) return 0;
    
    const completed = milestones.filter(m => m.status === "Completed").length;
    return milestones.length > 0 ? Math.round((completed / milestones.length) * 100) : 0;
  };

  // Calculate days between dates
  const getDaysBetween = (start, end) => {
    const startDate = new Date(start);
    const endDate = new Date(end);
    return Math.ceil((endDate - startDate) / (1000 * 60 * 60 * 24));
  };

  // Get timeline position for a date
  const getTimelinePosition = (date) => {
    if (!dateRange.start || !dateRange.end) return 0;
    
    const totalDays = getDaysBetween(dateRange.start, dateRange.end);
    const daysFromStart = getDaysBetween(dateRange.start, date);
    
    return Math.max(0, Math.min(100, (daysFromStart / totalDays) * 100));
  };

  // Get timeline duration percentage
  const getDurationPercentage = (start, end) => {
    if (!dateRange.start || !dateRange.end) return 0;
    
    const totalDays = getDaysBetween(dateRange.start, dateRange.end);
    const durationDays = getDaysBetween(start, end);
    
    return (durationDays / totalDays) * 100;
  };

  const handleAddMilestone = async () => {
    if (!newMilestone.name || !newMilestone.startDate || !newMilestone.endDate) {
      showToast("Please fill all required fields", "warning");
      try { window.dispatchEvent(new CustomEvent('app:addNotification',{ detail: { title: 'Project', body: 'Please fill all required fields', type: 'warning' } })); } catch(e){console.error(e)}
      return;
    }

    setLoading(true);
    try {
      const milestone = {
        id: `MIL${String(Date.now()).slice(-6)}`,
        ...newMilestone,
        type: "manual",
      };

      // In a real app, this would be an API call
      setMilestones(prev => [...prev, milestone]);
      showToast("Milestone added successfully", "success");
      try { window.dispatchEvent(new CustomEvent('app:addNotification',{ detail: { title: 'Project', body: 'Milestone added successfully', type: 'success' } })); } catch(e){console.error(e)}
      
      setNewMilestone({
        name: "",
        description: "",
        startDate: "",
        endDate: "",
        status: "Planned",
      });
      setShowMilestoneModal(false);
    } catch (error) {
      console.error("Error adding milestone:", error);
      showToast("Error adding milestone", "danger");
      try { window.dispatchEvent(new CustomEvent('app:addNotification',{ detail: { title: 'Project', body: 'Error adding milestone', type: 'danger' } })); } catch(e){console.error(e)}
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteMilestone = (milestoneId) => {
    if (window.confirm("Are you sure you want to delete this milestone?")) {
      setMilestones(prev => prev.filter(m => m.id !== milestoneId));
      showToast("Milestone deleted", "danger");
      try { window.dispatchEvent(new CustomEvent('app:addNotification',{ detail: { title: 'Project', body: 'Milestone deleted', type: 'danger' } })); } catch(e){console.error(e)}
    }
  };

  const handleExportTimeline = () => {
    if (!selectedProject) {
      showToast("Please select a project first", "warning");
      return;
    }

    const csvContent = [
      ["Milestone", "Start Date", "End Date", "Status", "Duration", "Assignee", "Type"],
      ...milestones.map(milestone => [
        milestone.name,
        new Date(milestone.startDate).toLocaleDateString(),
        new Date(milestone.endDate).toLocaleDateString(),
        milestone.status,
        `${getDaysBetween(milestone.startDate, milestone.endDate)} days`,
        milestone.assignee || "N/A",
        milestone.type === "task" ? "Task" : "Milestone"
      ])
    ].map(row => row.join(",")).join("\n");

    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${selectedProject.projectCode}_timeline_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    
    showToast("Timeline exported successfully!", "success");
    try { window.dispatchEvent(new CustomEvent('app:addNotification',{ detail: { title: 'Project', body: 'Timeline exported', type: 'success' } })); } catch(e){console.error(e)}
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "Completed": return "success";
      case "In Progress": return "primary";
      case "Delayed": return "danger";
      case "On Hold": return "warning";
      default: return "secondary";
    }
  };

  const getTaskStatusCount = () => {
    const statusCount = {
      "Not Started": 0,
      "In Progress": 0,
      "Completed": 0,
      "Delayed": 0,
      "On Hold": 0,
    };

    projectTasks.forEach(task => {
      statusCount[task.status] = (statusCount[task.status] || 0) + 1;
    });

    return statusCount;
  };

  const taskStatusCount = getTaskStatusCount();

  return (
    <div style={{ padding: "20px", backgroundColor: "#f8f9fa", minHeight: "100vh" }}>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="text-primary fw-bold">
            <Calendar className="me-2" /> Project Timeline
          </h2>
          <p className="text-muted mb-0">
            Visual timeline and Gantt chart for project planning
          </p>
        </div>
        <div className="d-flex gap-2">
          <CustomButton
            variant="outline-primary"
            onClick={handleExportTimeline}
            disabled={!selectedProject}
          >
            <Download className="me-2" size={18} />
            Export
          </CustomButton>
          <CustomButton
            variant="primary"
            onClick={() => navigate("/projects/all")}
          >
            View All Projects
          </CustomButton>
        </div>
      </div>

      {/* Project Selection */}
      <Card className="shadow-sm border-0 mb-4">
        <Card.Header className="bg-white py-3">
          <h5 className="text-primary mb-0">🎯 Select Project</h5>
        </Card.Header>
        <Card.Body>
          <Row className="g-3">
            <Col md={6}>
              <Form.Group>
                <Form.Label className="fw-semibold">Select Project *</Form.Label>
                <Form.Select
                  value={selectedProjectId}
                  onChange={(e) => setSelectedProjectId(e.target.value)}
                  size="lg"
                >
                  <option value="">Choose a project...</option>
                  {projects
                    .filter(proj => proj.projectStatus !== "Completed" && proj.projectStatus !== "Cancelled")
                    .map(project => (
                      <option key={project.projectId} value={project.projectId}>
                        {project.projectName} ({project.projectCode})
                        {project.projectManagerName && ` - ${project.projectManagerName}`}
                      </option>
                    ))}
                </Form.Select>
              </Form.Group>
            </Col>
            <Col md={3}>
              <Form.Group>
                <Form.Label>Timeline View</Form.Label>
                <Form.Select
                  value={timelineView}
                  onChange={(e) => setTimelineView(e.target.value)}
                >
                  <option value="gantt">Gantt Chart</option>
                  <option value="list">List View</option>
                  <option value="calendar">Calendar View</option>
                </Form.Select>
              </Form.Group>
            </Col>
            <Col md={3} className="d-flex align-items-end">
              <CustomButton
                variant="outline-success"
                onClick={() => setShowMilestoneModal(true)}
                disabled={!selectedProject}
                className="w-100"
              >
                <Plus className="me-2" size={18} />
                Add Milestone
              </CustomButton>
            </Col>
          </Row>
        </Card.Body>
      </Card>

      {selectedProject ? (
        <>
          {/* Project Summary */}
          <Row className="mb-4">
            <Col md={4}>
              <Card className="shadow-sm border-0 h-100">
                <Card.Body>
                  <h6 className="fw-semibold">Project Information</h6>
                  <div className="small">
                    <div><strong>Project:</strong> {selectedProject.projectName}</div>
                    <div><strong>Code:</strong> {selectedProject.projectCode}</div>
                    <div><strong>Manager:</strong> {selectedProject.projectManagerName || "Not assigned"}</div>
                    <div><strong>Timeline:</strong> {selectedProject.projectDuration} days</div>
                    <div><strong>Status:</strong> {selectedProject.projectStatus}</div>
                    <div><strong>Priority:</strong> {selectedProject.projectPriority}</div>
                  </div>
                </Card.Body>
              </Card>
            </Col>
            <Col md={4}>
              <Card className="shadow-sm border-0 h-100">
                <Card.Body>
                  <h6 className="fw-semibold">Timeline Progress</h6>
                  <div className="text-center my-3">
                    <div className="fw-bold fs-3">{calculateTimelineProgress()}%</div>
                    <div className="text-muted small">Milestones Completed</div>
                  </div>
                  <ProgressBar 
                    now={calculateTimelineProgress()} 
                    variant="success"
                    className="mb-2"
                  />
                  <div className="d-flex justify-content-between small">
                    <span>{milestones.filter(m => m.status === "Completed").length} completed</span>
                    <span>{milestones.length} total</span>
                  </div>
                </Card.Body>
              </Card>
            </Col>
            <Col md={4}>
              <Card className="shadow-sm border-0 h-100">
                <Card.Body>
                  <h6 className="fw-semibold">Task Status</h6>
                  <div className="d-flex flex-column gap-2 mt-2">
                    <div className="d-flex justify-content-between">
                      <span className="small">Not Started</span>
                      <Badge bg="secondary">{taskStatusCount["Not Started"] || 0}</Badge>
                    </div>
                    <div className="d-flex justify-content-between">
                      <span className="small">In Progress</span>
                      <Badge bg="primary">{taskStatusCount["In Progress"] || 0}</Badge>
                    </div>
                    <div className="d-flex justify-content-between">
                      <span className="small">Completed</span>
                      <Badge bg="success">{taskStatusCount["Completed"] || 0}</Badge>
                    </div>
                    <div className="d-flex justify-content-between">
                      <span className="small">Delayed</span>
                      <Badge bg="danger">{taskStatusCount["Delayed"] || 0}</Badge>
                    </div>
                    <div className="d-flex justify-content-between">
                      <span className="small">On Hold</span>
                      <Badge bg="warning">{taskStatusCount["On Hold"] || 0}</Badge>
                    </div>
                  </div>
                </Card.Body>
              </Card>
            </Col>
          </Row>

          {/* Gantt Chart View */}
          {timelineView === "gantt" && (
            <Card className="shadow-sm border-0 mb-4">
              <Card.Header className="bg-white py-3">
                <h5 className="text-primary mb-0">
                  <Calendar className="me-2" /> Gantt Chart Timeline
                </h5>
              </Card.Header>
              <Card.Body>
                {/* Timeline Header */}
                <div className="border rounded p-3 mb-4 bg-light">
                  <div className="d-flex justify-content-between align-items-center mb-3">
                    <div>
                      <strong>Project Timeline:</strong> {new Date(dateRange.start).toLocaleDateString()} - {new Date(dateRange.end).toLocaleDateString()}
                    </div>
                    <div className="text-muted">
                      {getDaysBetween(dateRange.start, dateRange.end)} days total
                    </div>
                  </div>
                  
                  {/* Timeline Scale */}
                  <div className="position-relative" style={{ height: "30px", backgroundColor: "#f8f9fa" }}>
                    <div className="position-absolute w-100 h-100 d-flex">
                      {[...Array(10)].map((_, i) => (
                        <div key={i} className="border-start" style={{ width: "10%" }}>
                          <div className="small text-muted" style={{ position: "absolute", top: "-20px" }}>
                            Week {i + 1}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Milestones/Tasks on Timeline */}
                <div className="mt-4">
                  {milestones.map((item) => {
                    const position = getTimelinePosition(item.startDate);
                    const width = getDurationPercentage(item.startDate, item.endDate);
                    const isOverdue = new Date(item.endDate) < new Date() && item.status !== "Completed";
                    
                    return (
                      <div key={item.id} className="mb-3">
                        <div className="d-flex align-items-center mb-1">
                          <div style={{ width: "200px" }}>
                            <div className="fw-medium">{item.name}</div>
                            <div className="text-muted small">
                              {item.type === "task" ? "Task" : "Milestone"} • {item.assignee || "Unassigned"}
                            </div>
                          </div>
                          <div className="flex-grow-1 position-relative" style={{ height: "40px" }}>
                            <div
                              className="position-absolute h-100 rounded"
                              style={{
                                left: `${position}%`,
                                width: `${Math.max(2, width)}%`,
                                backgroundColor: isOverdue ? "#dc3545" : 
                                               item.status === "Completed" ? "#198754" :
                                               item.status === "In Progress" ? "#0d6efd" :
                                               item.status === "On Hold" ? "#ffc107" : "#6c757d",
                                opacity: item.status === "Completed" ? 0.7 : 1,
                              }}
                            >
                              <div className="text-white small p-1">
                                {item.status}
                                {isOverdue && <AlertCircle size={12} className="ms-1" />}
                              </div>
                            </div>
                          </div>
                          <div className="ms-3" style={{ width: "150px" }}>
                            <div className="text-end small">
                              {new Date(item.startDate).toLocaleDateString()} - {new Date(item.endDate).toLocaleDateString()}
                            </div>
                            <div className="text-end">
                              <Badge bg={getStatusColor(item.status)}>
                                {item.status}
                              </Badge>
                              {item.type === "task" && (
                                <CustomButton
                                  variant="link"
                                  size="sm"
                                  onClick={() => setExpandedTask(expandedTask === item.id ? null : item.id)}
                                  className="ms-2"
                                >
                                  {expandedTask === item.id ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                                </CustomButton>
                              )}
                            </div>
                          </div>
                        </div>
                        
                        {/* Task Details (if expanded) */}
                        {expandedTask === item.id && item.type === "task" && (
                          <div className="ms-5 ps-4 border-start border-2">
                            <div className="small p-2">
                              <strong>Description:</strong> {item.description}
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Legend */}
                <div className="mt-4 pt-3 border-top">
                  <h6 className="fw-semibold mb-3">Legend</h6>
                  <div className="d-flex flex-wrap gap-3">
                    <div className="d-flex align-items-center">
                      <div className="bg-success rounded me-2" style={{ width: "20px", height: "20px" }}></div>
                      <span className="small">Completed</span>
                    </div>
                    <div className="d-flex align-items-center">
                      <div className="bg-primary rounded me-2" style={{ width: "20px", height: "20px" }}></div>
                      <span className="small">In Progress</span>
                    </div>
                    <div className="d-flex align-items-center">
                      <div className="bg-warning rounded me-2" style={{ width: "20px", height: "20px" }}></div>
                      <span className="small">On Hold</span>
                    </div>
                    <div className="d-flex align-items-center">
                      <div className="bg-danger rounded me-2" style={{ width: "20px", height: "20px" }}></div>
                      <span className="small">Delayed/Overdue</span>
                    </div>
                    <div className="d-flex align-items-center">
                      <div className="bg-secondary rounded me-2" style={{ width: "20px", height: "20px" }}></div>
                      <span className="small">Not Started</span>
                    </div>
                  </div>
                </div>
              </Card.Body>
            </Card>
          )}

          {/* List View */}
          {timelineView === "list" && (
            <Card className="shadow-sm border-0 mb-4">
              <Card.Header className="bg-white py-3">
                <h5 className="text-primary mb-0">📋 Timeline List View</h5>
              </Card.Header>
              <Card.Body className="p-0">
                <div className="table-responsive">
                  <Table hover className="mb-0">
                    <thead className="bg-light">
                      <tr>
                        <th>Milestone/Task</th>
                        <th>Type</th>
                        <th>Start Date</th>
                        <th>End Date</th>
                        <th>Duration</th>
                        <th>Status</th>
                        <th>Assignee</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {milestones.map((item) => {
                        const duration = getDaysBetween(item.startDate, item.endDate);
                        const isOverdue = new Date(item.endDate) < new Date() && item.status !== "Completed";
                        
                        return (
                          <tr key={item.id} className={isOverdue ? "table-danger" : ""}>
                            <td>
                              <div className="fw-medium">{item.name}</div>
                              {item.description && (
                                <div className="text-muted small">{item.description}</div>
                              )}
                            </td>
                            <td>
                              <Badge bg={item.type === "task" ? "info" : "secondary"}>
                                {item.type === "task" ? "Task" : "Milestone"}
                              </Badge>
                            </td>
                            <td>{new Date(item.startDate).toLocaleDateString()}</td>
                            <td>{new Date(item.endDate).toLocaleDateString()}</td>
                            <td>{duration} days</td>
                            <td>
                              <Badge bg={getStatusColor(item.status)}>
                                {item.status}
                                {isOverdue && <AlertCircle size={12} className="ms-1" />}
                              </Badge>
                            </td>
                            <td>{item.assignee || "—"}</td>
                            <td>
                              <div className="d-flex gap-1">
                                {item.type === "task" && (
                                  <CustomButton
                                    variant="outline-primary"
                                    size="sm"
                                    onClick={() => navigate(`/tasks/${item.id}`)}
                                    title="View Task"
                                  >
                                    <ChevronRight size={14} />
                                  </CustomButton>
                                )}
                                <CustomButton
                                  variant="outline-danger"
                                  size="sm"
                                  onClick={() => handleDeleteMilestone(item.id)}
                                  title="Delete"
                                >
                                  <Trash2 size={14} />
                                </CustomButton>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                      
                      {milestones.length === 0 && (
                        <tr>
                          <td colSpan="8" className="text-center py-5">
                            <div className="text-muted">
                              <Calendar size={48} className="mb-3" />
                              <h5>No milestones or tasks found</h5>
                              <p>Add milestones or create tasks to see them in the timeline</p>
                            </div>
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </Table>
                </div>
              </Card.Body>
            </Card>
          )}

          {/* Upcoming Deadlines */}
          <Card className="shadow-sm border-0 mb-4">
            <Card.Header className="bg-white py-3">
              <h5 className="text-primary mb-0">
                <AlertCircle className="me-2" /> Upcoming Deadlines & Risks
              </h5>
            </Card.Header>
            <Card.Body>
              <Row>
                <Col md={6}>
                  <h6 className="fw-semibold mb-3">Upcoming Deadlines (Next 7 Days)</h6>
                  {milestones
                    .filter(item => {
                      const daysUntil = getDaysBetween(new Date().toISOString().split('T')[0], item.endDate);
                      return daysUntil >= 0 && daysUntil <= 7 && item.status !== "Completed";
                    })
                    .map((item, index) => (
                      <Alert key={index} variant="warning" className="d-flex justify-content-between align-items-center">
                        <div>
                          <strong>{item.name}</strong>
                          <div className="small">
                            Due: {new Date(item.endDate).toLocaleDateString()} • 
                            {item.type === "task" ? " Task" : " Milestone"}
                          </div>
                        </div>
                        <Badge bg="warning">
                          {getDaysBetween(new Date().toISOString().split('T')[0], item.endDate)} days left
                        </Badge>
                      </Alert>
                    ))}
                  
                  {milestones.filter(item => {
                    const daysUntil = getDaysBetween(new Date().toISOString().split('T')[0], item.endDate);
                    return daysUntil >= 0 && daysUntil <= 7 && item.status !== "Completed";
                  }).length === 0 && (
                    <Alert variant="success">
                      No upcoming deadlines in the next 7 days
                    </Alert>
                  )}
                </Col>
                <Col md={6}>
                  <h6 className="fw-semibold mb-3">Overdue Items</h6>
                  {milestones
                    .filter(item => new Date(item.endDate) < new Date() && item.status !== "Completed")
                    .map((item, index) => (
                      <Alert key={index} variant="danger" className="d-flex justify-content-between align-items-center">
                        <div>
                          <strong>{item.name}</strong>
                          <div className="small">
                            Was due: {new Date(item.endDate).toLocaleDateString()} • 
                            Overdue by {Math.abs(getDaysBetween(item.endDate, new Date().toISOString().split('T')[0]))} days
                          </div>
                        </div>
                        <Badge bg="danger">
                          Overdue
                        </Badge>
                      </Alert>
                    ))}
                  
                  {milestones.filter(item => new Date(item.endDate) < new Date() && item.status !== "Completed").length === 0 && (
                    <Alert variant="success">
                      No overdue items
                    </Alert>
                  )}
                </Col>
              </Row>
            </Card.Body>
          </Card>
        </>
      ) : (
        <Card className="shadow-sm border-0 text-center py-5">
          <Card.Body>
            <Calendar size={64} className="text-muted mb-3" />
            <h5 className="text-muted">No Project Selected</h5>
            <p className="text-muted">
              Please select a project from the dropdown above to view its timeline
            </p>
          </Card.Body>
        </Card>
      )}

      {/* Add Milestone Modal */}
      <Modal show={showMilestoneModal} onHide={() => setShowMilestoneModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title className="text-primary">
            <Plus className="me-2" size={24} />
            Add New Milestone
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form>
            <Form.Group className="mb-3">
              <Form.Label className="fw-semibold">Milestone Name *</Form.Label>
              <Form.Control
                type="text"
                value={newMilestone.name}
                onChange={(e) => setNewMilestone(prev => ({ ...prev, name: e.target.value }))}
                placeholder="e.g., Requirements Finalized, Beta Release"
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Description</Form.Label>
              <Form.Control
                as="textarea"
                rows={2}
                value={newMilestone.description}
                onChange={(e) => setNewMilestone(prev => ({ ...prev, description: e.target.value }))}
                placeholder="Describe the milestone deliverables..."
              />
            </Form.Group>

            <Row className="mb-3">
              <Col md={6}>
                <Form.Group>
                  <Form.Label className="fw-semibold">Start Date *</Form.Label>
                  <Form.Control
                    type="date"
                    value={newMilestone.startDate}
                    onChange={(e) => setNewMilestone(prev => ({ ...prev, startDate: e.target.value }))}
                    min={dateRange.start}
                    max={dateRange.end}
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group>
                  <Form.Label className="fw-semibold">End Date *</Form.Label>
                  <Form.Control
                    type="date"
                    value={newMilestone.endDate}
                    onChange={(e) => setNewMilestone(prev => ({ ...prev, endDate: e.target.value }))}
                    min={newMilestone.startDate || dateRange.start}
                    max={dateRange.end}
                  />
                </Form.Group>
              </Col>
            </Row>

            <Form.Group className="mb-3">
              <Form.Label>Status</Form.Label>
              <Form.Select
                value={newMilestone.status}
                onChange={(e) => setNewMilestone(prev => ({ ...prev, status: e.target.value }))}
              >
                <option value="Planned">Planned</option>
                <option value="In Progress">In Progress</option>
                <option value="Completed">Completed</option>
                <option value="On Hold">On Hold</option>
                <option value="Delayed">Delayed</option>
              </Form.Select>
            </Form.Group>

            <Alert variant="info">
              <strong>Note:</strong> Milestones are key points in the project timeline.
              They help track major deliverables and project progress.
            </Alert>
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowMilestoneModal(false)}>
            Cancel
          </Button>
          <Button 
            variant="primary" 
            onClick={handleAddMilestone}
            disabled={loading || !newMilestone.name || !newMilestone.startDate || !newMilestone.endDate}
          >
            {loading ? "Adding..." : "Add Milestone"}
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
}

export default ProjectTimeLine;