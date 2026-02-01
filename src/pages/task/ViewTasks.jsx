import React, { useState, useEffect } from "react";
import { Card, Row, Col, Table, Badge, Form, Button, Modal, Alert } from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import { useTask } from "../../context/hooks";
import { useEmployee } from "../../context/hooks";
import { useProject } from "../../context/hooks";
import { useAuth } from "../../context/hooks";
import CustomButton from "../../components/buttons/CustomButton";
import {
  CheckSquare,
  Plus,
  Edit,
  Trash2,
  Eye,
  Filter,
  Search,
  Clock,
  AlertCircle,
  CheckCircle,
  TrendingUp,
  Send,
} from "lucide-react";

function ViewTasks() {
  const navigate = useNavigate();
  const { tasks, updateTask, deleteTask, showToast } = useTask();
  const { employees } = useEmployee();
  const { projects } = useProject();
  const { currentUser } = useAuth();

  const [filteredTasks, setFilteredTasks] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [priorityFilter, setPriorityFilter] = useState("All");
  const [projectFilter, setProjectFilter] = useState("All");
  const [showDetailModal, setShowDetailModal] = useState(null);
  const [sortBy, setSortBy] = useState("deadline");
  const [showMyTasksOnly, setShowMyTasksOnly] = useState(false);
  const [showAssignModal, setShowAssignModal] = useState(null);
  const [selectedEmployee, setSelectedEmployee] = useState("");

  // Get current user's employee ID
  const currentUserEmployee = employees?.find(
    emp => emp.email === currentUser?.email || emp.officialEmail === currentUser?.email
  );

  // Calculate task statistics
  const taskStats = {
    total: tasks.length,
    completed: tasks.filter(t => t.status === "Completed").length,
    inProgress: tasks.filter(t => t.status === "In Progress").length,
    pending: tasks.filter(t => t.status === "Not Started" || t.status === "Pending").length,
    high: tasks.filter(t => t.priority === "High").length,
    medium: tasks.filter(t => t.priority === "Medium").length,
    low: tasks.filter(t => t.priority === "Low").length,
  };

  // Filter and sort tasks
  useEffect(() => {
    let filtered = tasks;

    // Filter by my tasks if toggled
    if (showMyTasksOnly) {
      filtered = filtered.filter(task =>
        task.assignedToId === (currentUserEmployee?.employeeId || currentUser?.uid)
      );
    }

    if (searchTerm) {
      filtered = filtered.filter(task =>
        task.taskName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        task.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        task.taskId?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (statusFilter !== "All") {
      filtered = filtered.filter(task => task.status === statusFilter);
    }

    if (priorityFilter !== "All") {
      filtered = filtered.filter(task => task.priority === priorityFilter);
    }

    if (projectFilter !== "All") {
      filtered = filtered.filter(task => task.projectId === projectFilter);
    }

    // Sort tasks
    filtered.sort((a, b) => {
      if (sortBy === "deadline") {
        return new Date(a.deadline) - new Date(b.deadline);
      } else if (sortBy === "priority") {
        const priorityMap = { High: 3, Medium: 2, Low: 1 };
        return priorityMap[b.priority] - priorityMap[a.priority];
      }
      return 0;
    });

    setFilteredTasks(filtered);
  }, [tasks, searchTerm, statusFilter, priorityFilter, projectFilter, sortBy, showMyTasksOnly, currentUserEmployee, currentUser]);

  const getPriorityBadge = (priority) => {
    const variants = {
      High: "danger",
      Medium: "warning",
      Low: "success",
    };
    return <Badge bg={variants[priority] || "secondary"}>{priority}</Badge>;
  };

  const getStatusBadge = (status) => {
    const variants = {
      Completed: "success",
      "In Progress": "info",
      "Not Started": "secondary",
      Pending: "warning",
    };
    return <Badge bg={variants[status] || "secondary"}>{status}</Badge>;
  };

  const getStatusIcon = (status) => {
    if (status === "Completed") return <CheckCircle size={16} className="text-success me-2" />;
    if (status === "In Progress") return <Clock size={16} className="text-info me-2" />;
    return <AlertCircle size={16} className="text-warning me-2" />;
  };

  const handleStatusChange = async (taskId, newStatus) => {
    const task = tasks.find(t => t.id === taskId);
    if (task) {
      await updateTask(taskId, { ...task, status: newStatus });
      showToast("Task status updated successfully", "success");
      try { window.dispatchEvent(new CustomEvent('app:addNotification',{ detail: { title: 'Task', body: 'Task status updated successfully', type: 'success' } })); } catch(e){console.error(e)}
    }
  };

  const handleDelete = async (taskId) => {
    if (window.confirm("Are you sure you want to delete this task?")) {
      await deleteTask(taskId);
      showToast("Task deleted successfully", "success");
      try { window.dispatchEvent(new CustomEvent('app:addNotification',{ detail: { title: 'Task', body: 'Task deleted successfully', type: 'success' } })); } catch(e){console.error(e)}
    }
  };

  const handleAssignTask = async (taskId) => {
    if (!selectedEmployee) {
      showToast("Please select an employee", "warning");
      try { window.dispatchEvent(new CustomEvent('app:addNotification',{ detail: { title: 'Task', body: 'Please select an employee', type: 'warning' } })); } catch(e){console.error(e)}
      return;
    }
    const task = tasks.find(t => t.id === taskId);
    if (task) {
      const selectedEmp = employees.find(e => e.employeeId === selectedEmployee);
      await updateTask(taskId, {
        ...task,
        assignedToId: selectedEmployee,
        assignedToName: selectedEmp?.fullName,
        assignedToEmail: selectedEmp?.officialEmail,
      });
      showToast(`Task assigned to ${selectedEmp?.fullName}`, "success");
      try { window.dispatchEvent(new CustomEvent('app:addNotification',{ detail: { title: 'Task', body: `Task assigned to ${selectedEmp?.fullName}`, type: 'success' } })); } catch(e){console.error(e)}
      setShowAssignModal(null);
      setSelectedEmployee("");
    }
  };

  const getProjectName = (projectId) => {
    return projects?.find(p => p.projectId === projectId)?.projectName || projectId;
  };

  const getAssigneeName = (assigneeId) => {
    return employees?.find(e => e.employeeId === assigneeId)?.fullName || "Unassigned";
  };

  return (
    <div style={{ padding: "20px", backgroundColor: "#f8f9fa", minHeight: "100vh" }}>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="text-primary fw-bold">
            <CheckSquare className="me-2" /> Task Management
          </h2>
          <p className="text-muted mb-0">
            {showMyTasksOnly ? "Your Assigned Tasks" : "Manage and track all project tasks"}
          </p>
        </div>
        <div className="d-flex gap-2">
          <Form.Check
            type="checkbox"
            label="My Tasks Only"
            checked={showMyTasksOnly}
            onChange={(e) => setShowMyTasksOnly(e.target.checked)}
            className="mt-2"
          />
          <CustomButton
            variant="primary"
            onClick={() => navigate("/tasks/create")}
          >
            <Plus size={18} className="me-2" />
            New Task
          </CustomButton>
        </div>
      </div>

      {/* Statistics Cards */}
      <Row className="mb-4">
        <Col md={2}>
          <Card className="shadow-sm border-0 text-center">
            <Card.Body>
              <h4 className="fw-bold text-primary">{taskStats.total}</h4>
              <p className="text-muted mb-0">Total Tasks</p>
            </Card.Body>
          </Card>
        </Col>
        <Col md={2}>
          <Card className="shadow-sm border-0 text-center">
            <Card.Body>
              <h4 className="fw-bold text-success">{taskStats.completed}</h4>
              <p className="text-muted mb-0">Completed</p>
            </Card.Body>
          </Card>
        </Col>
        <Col md={2}>
          <Card className="shadow-sm border-0 text-center">
            <Card.Body>
              <h4 className="fw-bold text-info">{taskStats.inProgress}</h4>
              <p className="text-muted mb-0">In Progress</p>
            </Card.Body>
          </Card>
        </Col>
        <Col md={2}>
          <Card className="shadow-sm border-0 text-center">
            <Card.Body>
              <h4 className="fw-bold text-warning">{taskStats.pending}</h4>
              <p className="text-muted mb-0">Pending</p>
            </Card.Body>
          </Card>
        </Col>
        <Col md={2}>
          <Card className="shadow-sm border-0 text-center">
            <Card.Body>
              <h4 className="fw-bold text-danger">{taskStats.high}</h4>
              <p className="text-muted mb-0">High Priority</p>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Filters */}
      <Card className="shadow-sm border-0 mb-4">
        <Card.Body>
          <Row className="g-3">
            <Col md={3}>
              <Form.Group>
                <Form.Label>
                  <Search size={16} className="me-2" />
                  Search Tasks
                </Form.Label>
                <Form.Control
                  placeholder="Search by name or ID..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </Form.Group>
            </Col>
            <Col md={2}>
              <Form.Group>
                <Form.Label>Status</Form.Label>
                <Form.Select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                >
                  <option value="All">All Status</option>
                  <option value="Completed">Completed</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Pending">Pending</option>
                  <option value="Not Started">Not Started</option>
                </Form.Select>
              </Form.Group>
            </Col>
            <Col md={2}>
              <Form.Group>
                <Form.Label>Priority</Form.Label>
                <Form.Select
                  value={priorityFilter}
                  onChange={(e) => setPriorityFilter(e.target.value)}
                >
                  <option value="All">All Priorities</option>
                  <option value="High">High</option>
                  <option value="Medium">Medium</option>
                  <option value="Low">Low</option>
                </Form.Select>
              </Form.Group>
            </Col>
            <Col md={2}>
              <Form.Group>
                <Form.Label>Project</Form.Label>
                <Form.Select
                  value={projectFilter}
                  onChange={(e) => setProjectFilter(e.target.value)}
                >
                  <option value="All">All Projects</option>
                  {projects?.map(proj => (
                    <option key={proj.projectId} value={proj.projectId}>
                      {proj.projectName}
                    </option>
                  ))}
                </Form.Select>
              </Form.Group>
            </Col>
            <Col md={2}>
              <Form.Group>
                <Form.Label>Sort By</Form.Label>
                <Form.Select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                >
                  <option value="deadline">Deadline</option>
                  <option value="priority">Priority</option>
                </Form.Select>
              </Form.Group>
            </Col>
            <Col md={1} className="d-flex align-items-end">
              <CustomButton
                variant="outline-secondary"
                onClick={() => {
                  setSearchTerm("");
                  setStatusFilter("All");
                  setPriorityFilter("All");
                  setProjectFilter("All");
                }}
                className="w-100"
              >
                Clear
              </CustomButton>
            </Col>
          </Row>
        </Card.Body>
      </Card>

      {/* Tasks Table */}
      <Card className="shadow-sm border-0">
        <Card.Header className="bg-white py-3">
          <div className="d-flex justify-content-between align-items-center">
            <h5 className="text-primary mb-0">📋 Tasks</h5>
            <span className="text-muted small">Showing {filteredTasks.length} of {tasks.length}</span>
          </div>
        </Card.Header>
        <Card.Body className="p-0">
          <div className="table-responsive">
            <Table hover className="mb-0">
              <thead className="bg-light">
                <tr>
                  <th>Task ID</th>
                  <th>Task Name</th>
                  <th>Project</th>
                  <th>Assignee</th>
                  <th>Deadline</th>
                  <th>Priority</th>
                  <th>Status</th>
                  <th>Progress</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredTasks.map((task) => (
                  <tr key={task.id}>
                    <td className="fw-bold">{task.taskId}</td>
                    <td>{task.taskName}</td>
                    <td>{getProjectName(task.projectId)}</td>
                    <td>{getAssigneeName(task.assignedToId)}</td>
                    <td className="small">
                      {new Date(task.deadline).toLocaleDateString()}
                    </td>
                    <td>{getPriorityBadge(task.priority)}</td>
                    <td>
                      <Form.Select
                        size="sm"
                        value={task.status}
                        onChange={(e) => handleStatusChange(task.id, e.target.value)}
                        style={{ width: "130px" }}
                      >
                        <option value="Not Started">Not Started</option>
                        <option value="Pending">Pending</option>
                        <option value="In Progress">In Progress</option>
                        <option value="Completed">Completed</option>
                      </Form.Select>
                    </td>
                    <td>
                      <div className="d-flex align-items-center">
                        <div className="progress" style={{ width: "60px", height: "20px" }}>
                          <div
                            className="progress-bar"
                            style={{
                              width: `${task.progress || 0}%`,
                            }}
                          />
                        </div>
                        <small className="ms-2">{task.progress || 0}%</small>
                      </div>
                    </td>
                    <td>
                      <div className="d-flex gap-2">
                        <CustomButton
                          variant="outline-primary"
                          size="sm"
                          onClick={() => setShowDetailModal(task)}
                          title="View Details"
                        >
                          <Eye size={14} />
                        </CustomButton>
                        <CustomButton
                          variant="outline-warning"
                          size="sm"
                          onClick={() => navigate(`/tasks/edit/${task.id}`)}
                          title="Edit Task"
                        >
                          <Edit size={14} />
                        </CustomButton>
                        <CustomButton
                          variant="outline-info"
                          size="sm"
                          onClick={() => setShowAssignModal(task)}
                          title="Assign Task"
                        >
                          <Send size={14} />
                        </CustomButton>
                        <CustomButton
                          variant="outline-danger"
                          size="sm"
                          onClick={() => handleDelete(task.id)}
                          title="Delete Task"
                        >
                          <Trash2 size={14} />
                        </CustomButton>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </div>
          {filteredTasks.length === 0 && (
            <Alert variant="light" className="text-center py-5 mb-0">
              <CheckSquare size={48} className="text-muted mb-3" />
              <h5>No tasks found</h5>
              <p className="text-muted">Try adjusting your filters or create a new task</p>
            </Alert>
          )}
        </Card.Body>
      </Card>

      {/* Task Detail Modal */}
      <Modal show={!!showDetailModal} onHide={() => setShowDetailModal(null)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>Task Details</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {showDetailModal && (
            <div>
              <Row className="mb-4">
                <Col md={6}>
                  <h6 className="fw-bold">Task Information</h6>
                  <div className="mb-3">
                    <strong>Task ID:</strong> {showDetailModal.taskId}
                  </div>
                  <div className="mb-3">
                    <strong>Task Name:</strong> {showDetailModal.taskName}
                  </div>
                  <div className="mb-3">
                    <strong>Project:</strong> {getProjectName(showDetailModal.projectId)}
                  </div>
                  <div className="mb-3">
                    <strong>Assignee:</strong> {getAssigneeName(showDetailModal.assignedToId)}
                  </div>
                </Col>
                <Col md={6}>
                  <h6 className="fw-bold">Status & Priority</h6>
                  <div className="mb-3">
                    <strong>Status:</strong> {getStatusBadge(showDetailModal.status)}
                  </div>
                  <div className="mb-3">
                    <strong>Priority:</strong> {getPriorityBadge(showDetailModal.priority)}
                  </div>
                  <div className="mb-3">
                    <strong>Progress:</strong> {showDetailModal.progress || 0}%
                  </div>
                  <div className="mb-3">
                    <strong>Deadline:</strong>{" "}
                    {new Date(showDetailModal.deadline).toLocaleDateString()}
                  </div>
                </Col>
              </Row>

              <Row className="mb-4">
                <Col md={12}>
                  <h6 className="fw-bold">Description</h6>
                  <p>{showDetailModal.description}</p>
                </Col>
              </Row>
            </div>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowDetailModal(null)}>
            Close
          </Button>
          <CustomButton
            variant="primary"
            onClick={() => {
              navigate(`/tasks/edit/${showDetailModal.id}`);
              setShowDetailModal(null);
            }}
          >
            Edit Task
          </CustomButton>
        </Modal.Footer>
      </Modal>

      {/* Assign Task Modal */}
      <Modal show={!!showAssignModal} onHide={() => { setShowAssignModal(null); setSelectedEmployee(""); }} size="md">
        <Modal.Header closeButton>
          <Modal.Title>Assign Task</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {showAssignModal && (
            <div>
              <div className="mb-3">
                <h6 className="fw-bold">Task: {showAssignModal.taskName}</h6>
                <p className="text-muted">ID: {showAssignModal.taskId}</p>
              </div>
              <Form.Group>
                <Form.Label className="fw-bold">Select Employee</Form.Label>
                <Form.Select
                  value={selectedEmployee}
                  onChange={(e) => setSelectedEmployee(e.target.value)}
                  size="sm"
                >
                  <option value="">-- Choose an employee --</option>
                  {employees?.map(emp => (
                    <option key={emp.employeeId} value={emp.employeeId}>
                      {emp.fullName} ({emp.designation})
                    </option>
                  ))}
                </Form.Select>
              </Form.Group>
            </div>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => { setShowAssignModal(null); setSelectedEmployee(""); }}>
            Cancel
          </Button>
          <CustomButton
            variant="primary"
            onClick={() => handleAssignTask(showAssignModal.id)}
          >
            Assign Task
          </CustomButton>
        </Modal.Footer>
      </Modal>
    </div>
  );
}

export default ViewTasks;
