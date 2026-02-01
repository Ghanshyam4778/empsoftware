import React, { useState, useEffect } from "react";
import { Card, Row, Col, Badge, Alert, Form, ListGroup, Modal, Button } from "react-bootstrap";
import { useNavigate, useParams } from "react-router-dom";
import { useTask } from "../../context/hooks";
import { useEmployee } from "../../context/hooks";
import { useProject } from "../../context/hooks";
import CustomButton from "../../components/buttons/CustomButton";
import {
  CheckSquare,
  Clock,
  AlertCircle,
  CheckCircle,
  Edit,
  Trash2,
  ArrowLeft,
  MessageSquare,
  Paperclip,
  Share2,
  Flag,
  Users,
  Calendar,
} from "lucide-react";

function TaskDetail() {
  const navigate = useNavigate();
  const { id } = useParams();
  const { tasks, updateTask, deleteTask, showToast } = useTask();
  const { employees } = useEmployee();
  const { projects } = useProject();

  const [task, setTask] = useState(null);
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState("");
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  useEffect(() => {
    const foundTask = tasks.find(t => t.id === id);
    if (foundTask) {
      setTask(foundTask);
      setComments(foundTask.comments || []);
    } else {
      showToast("Task not found", "danger");
      try { window.dispatchEvent(new CustomEvent('app:addNotification',{ detail: { title: 'Task', body: 'Task not found', type: 'danger' } })); } catch(e){console.error(e)}
      navigate("/tasks/list");
    }
  }, [id, tasks, navigate, showToast]);

  const getPriorityBadge = (priority) => {
    const variants = {
      High: "danger",
      Medium: "warning",
      Low: "success",
      Critical: "dark",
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
    if (status === "Completed") return <CheckCircle size={24} className="text-success" />;
    if (status === "In Progress") return <Clock size={24} className="text-info" />;
    return <AlertCircle size={24} className="text-warning" />;
  };

  const getProjectName = (projectId) => {
    return projects?.find(p => p.projectId === projectId)?.projectName || projectId;
  };

  const getAssigneeName = (assigneeId) => {
    return employees?.find(e => e.employeeId === assigneeId)?.fullName || assigneeId;
  };

  const getAssigneeEmail = (assigneeId) => {
    return employees?.find(e => e.employeeId === assigneeId)?.officialEmail || "";
  };

  const handleAddComment = async () => {
    if (!newComment.trim()) {
      showToast("Please enter a comment", "warning");
      try { window.dispatchEvent(new CustomEvent('app:addNotification',{ detail: { title: 'Task', body: 'Please enter a comment', type: 'warning' } })); } catch(e){console.error(e)}
      return;
    }

    const comment = {
      id: `comment_${Date.now()}`,
      author: "You",
      text: newComment,
      timestamp: new Date().toISOString(),
    };

    const updatedComments = [...comments, comment];
    setComments(updatedComments);
    setNewComment("");

    if (task) {
      try {
        await updateTask(task.id || id, { ...task, comments: updatedComments });
        showToast("Comment added successfully", "success");
        try { window.dispatchEvent(new CustomEvent('app:addNotification',{ detail: { title: 'Task', body: 'Comment added successfully', type: 'success' } })); } catch(e){console.error(e)}
      } catch (error) {
        console.error("Comment error:", error);
        showToast(error.message || "Error adding comment", "danger");
        try { window.dispatchEvent(new CustomEvent('app:addNotification',{ detail: { title: 'Task', body: error.message || 'Error adding comment', type: 'danger' } })); } catch(e){console.error(e)}
      }
    }
  };

  const handleDeleteTask = async () => {
    try {
      const result = await deleteTask(task.id || id);
      if (result) {
        showToast("Task deleted successfully", "success");
        try { window.dispatchEvent(new CustomEvent('app:addNotification',{ detail: { title: 'Task', body: 'Task deleted successfully', type: 'success' } })); } catch(e){console.error(e)}
        setShowDeleteModal(false);
        setTimeout(() => navigate("/tasks/list"), 1500);
      } else {
        showToast("Failed to delete task", "danger");
        try { window.dispatchEvent(new CustomEvent('app:addNotification',{ detail: { title: 'Task', body: 'Failed to delete task', type: 'danger' } })); } catch(e){console.error(e)}
      }
    } catch (error) {
      console.error("Delete error:", error);
      showToast(error.message || "Error deleting task", "danger");
      try { window.dispatchEvent(new CustomEvent('app:addNotification',{ detail: { title: 'Task', body: error.message || 'Error deleting task', type: 'danger' } })); } catch(e){console.error(e)}
    }
  };

  const handleStatusChange = async (newStatus) => {
    if (task) {
      try {
        const updatedTask = { ...task, status: newStatus };
        await updateTask(task.id || id, updatedTask);
        setTask(updatedTask);
        showToast("Task status updated successfully", "success");
        try { window.dispatchEvent(new CustomEvent('app:addNotification',{ detail: { title: 'Task', body: 'Task status updated successfully', type: 'success' } })); } catch(e){console.error(e)}
      } catch (error) {
        console.error("Status update error:", error);
        showToast(error.message || "Error updating task status", "danger");
        try { window.dispatchEvent(new CustomEvent('app:addNotification',{ detail: { title: 'Task', body: error.message || 'Error updating task status', type: 'danger' } })); } catch(e){console.error(e)}
      }
    }
  };

  const handleProgressChange = async (newProgress) => {
    if (task) {
      try {
        const updatedTask = { ...task, progress: newProgress };
        await updateTask(task.id || id, updatedTask);
        setTask(updatedTask);
        showToast("Task progress updated successfully", "success");
        try { window.dispatchEvent(new CustomEvent('app:addNotification',{ detail: { title: 'Task', body: 'Task progress updated successfully', type: 'success' } })); } catch(e){console.error(e)}
      } catch (error) {
        console.error("Progress update error:", error);
        showToast(error.message || "Error updating task progress", "danger");
        try { window.dispatchEvent(new CustomEvent('app:addNotification',{ detail: { title: 'Task', body: error.message || 'Error updating task progress', type: 'danger' } })); } catch(e){console.error(e)}
      }
    }
  };

  const getDaysUntilDeadline = () => {
    if (!task) return 0;
    const today = new Date();
    const deadlineDate = new Date(task.deadline);
    const diffTime = deadlineDate - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const isOverdue = () => {
    if (!task) return false;
    return new Date(task.deadline) < new Date() && task.status !== "Completed";
  };

  if (!task) {
    return (
      <div style={{ padding: "20px" }}>
        <Alert variant="info">Loading task details...</Alert>
      </div>
    );
  }

  return (
    <div style={{ padding: "20px", backgroundColor: "#f8f9fa", minHeight: "100vh" }}>
      {/* Header */}
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div className="d-flex align-items-center gap-3">
          <CustomButton
            variant="outline-secondary"
            onClick={() => navigate("/tasks/list")}
            className="rounded-circle p-2"
          >
            <ArrowLeft size={20} />
          </CustomButton>
          <div>
            <h2 className="text-primary fw-bold mb-1">{task.taskName}</h2>
            <p className="text-muted mb-0">{task.taskId}</p>
          </div>
        </div>
        <div className="d-flex gap-2">
          <CustomButton
            variant="outline-warning"
            onClick={() => navigate(`/tasks/edit/${id}`)}
          >
            <Edit size={18} className="me-2" />
            Edit
          </CustomButton>
          <CustomButton
            variant="outline-danger"
            onClick={() => setShowDeleteModal(true)}
          >
            <Trash2 size={18} className="me-2" />
            Delete
          </CustomButton>
        </div>
      </div>

      <Row className="mb-4">
        {/* Main Content */}
        <Col lg={8}>
          {/* Task Status Card */}
          <Card className="shadow-sm border-0 mb-4">
            <Card.Body>
              <Row className="align-items-center">
                <Col md={2} className="text-center">
                  {getStatusIcon(task.status)}
                </Col>
                <Col md={10}>
                  <h6 className="fw-bold mb-2">Status: {getStatusBadge(task.status)}</h6>
                  <p className="text-muted mb-2">Update status:</p>
                  <div className="d-flex gap-2">
                    {["Not Started", "Pending", "In Progress", "Completed"].map(status => (
                      <CustomButton
                        key={status}
                        variant={task.status === status ? "primary" : "outline-primary"}
                        size="sm"
                        onClick={() => handleStatusChange(status)}
                      >
                        {status}
                      </CustomButton>
                    ))}
                  </div>
                </Col>
              </Row>
            </Card.Body>
          </Card>

          {/* Overdue Alert */}
          {isOverdue() && (
            <Alert variant="danger" className="mb-4">
              <AlertCircle className="me-2" />
              <strong>Overdue!</strong> This task was due on {new Date(task.deadline).toLocaleDateString()}
            </Alert>
          )}

          {/* Progress Card */}
          <Card className="shadow-sm border-0 mb-4">
            <Card.Header className="bg-white py-3">
              <h6 className="text-primary fw-bold mb-0">📊 Progress</h6>
            </Card.Header>
            <Card.Body>
              <div className="mb-3">
                <div className="d-flex justify-content-between mb-2">
                  <span>Overall Progress</span>
                  <strong>{task.progress}%</strong>
                </div>
                <div className="progress" style={{ height: "30px" }}>
                  <div
                    className="progress-bar"
                    style={{ width: `${task.progress}%` }}
                  >
                    {task.progress}%
                  </div>
                </div>
              </div>
              <Form.Group>
                <Form.Label>Update Progress</Form.Label>
                <Form.Range
                  min={0}
                  max={100}
                  value={task.progress}
                  onChange={(e) => handleProgressChange(parseInt(e.target.value))}
                />
              </Form.Group>
            </Card.Body>
          </Card>

          {/* Description */}
          <Card className="shadow-sm border-0 mb-4">
            <Card.Header className="bg-white py-3">
              <h6 className="text-primary fw-bold mb-0">📝 Description</h6>
            </Card.Header>
            <Card.Body>
              <p>{task.description || "No description provided"}</p>
            </Card.Body>
          </Card>

          {/* Comments Section */}
          <Card className="shadow-sm border-0">
            <Card.Header className="bg-white py-3">
              <h6 className="text-primary fw-bold mb-0">
                <MessageSquare size={18} className="me-2" />
                Comments ({comments.length})
              </h6>
            </Card.Header>
            <Card.Body>
              {/* Add Comment */}
              <div className="mb-4">
                <Form.Group>
                  <Form.Control
                    as="textarea"
                    rows={3}
                    placeholder="Add a comment..."
                    value={newComment}
                    onChange={(e) => setNewComment(e.target.value)}
                  />
                </Form.Group>
                <CustomButton
                  variant="primary"
                  size="sm"
                  onClick={handleAddComment}
                  className="mt-2"
                >
                  <MessageSquare size={14} className="me-2" />
                  Post Comment
                </CustomButton>
              </div>

              {/* Comments List */}
              {comments.length > 0 ? (
                <div>
                  {comments.map(comment => (
                    <div key={comment.id} className="mb-3 pb-3 border-bottom">
                      <div className="d-flex justify-content-between align-items-start">
                        <div>
                          <strong>{comment.author}</strong>
                          <small className="text-muted ms-2">
                            {new Date(comment.timestamp).toLocaleString()}
                          </small>
                        </div>
                      </div>
                      <p className="mb-0 mt-2">{comment.text}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-muted text-center py-4">No comments yet</p>
              )}
            </Card.Body>
          </Card>
        </Col>

        {/* Sidebar */}
        <Col lg={4}>
          {/* Task Details */}
          <Card className="shadow-sm border-0 mb-4">
            <Card.Header className="bg-white py-3">
              <h6 className="text-primary fw-bold mb-0">ℹ️ Task Details</h6>
            </Card.Header>
            <Card.Body>
              <ListGroup variant="flush">
                <ListGroup.Item className="border-0 px-0">
                  <small className="text-muted">Priority</small>
                  <div className="mt-1">{getPriorityBadge(task.priority)}</div>
                </ListGroup.Item>
                <ListGroup.Item className="border-0 px-0">
                  <small className="text-muted">Project</small>
                  <div className="mt-1 fw-bold">{getProjectName(task.projectId)}</div>
                </ListGroup.Item>
                <ListGroup.Item className="border-0 px-0">
                  <small className="text-muted">Assigned To</small>
                  <div className="mt-1">
                    <div className="fw-bold">{getAssigneeName(task.assignedToId)}</div>
                    <small className="text-muted">{getAssigneeEmail(task.assignedToId)}</small>
                  </div>
                </ListGroup.Item>
              </ListGroup>
            </Card.Body>
          </Card>

          {/* Timeline */}
          <Card className="shadow-sm border-0 mb-4">
            <Card.Header className="bg-white py-3">
              <h6 className="text-primary fw-bold mb-0">
                <Calendar size={16} className="me-2" />
                Timeline
              </h6>
            </Card.Header>
            <Card.Body>
              <ListGroup variant="flush">
                <ListGroup.Item className="border-0 px-0">
                  <small className="text-muted">Start Date</small>
                  <div className="mt-1 fw-bold">
                    {new Date(task.startDate).toLocaleDateString()}
                  </div>
                </ListGroup.Item>
                <ListGroup.Item className="border-0 px-0">
                  <small className="text-muted">Deadline</small>
                  <div className="mt-1 fw-bold">
                    {new Date(task.deadline).toLocaleDateString()}
                  </div>
                </ListGroup.Item>
                <ListGroup.Item className="border-0 px-0">
                  <small className="text-muted">Days Remaining</small>
                  <div className="mt-1">
                    <Badge bg={getDaysUntilDeadline() < 0 ? "danger" : "success"}>
                      {getDaysUntilDeadline()} days
                    </Badge>
                  </div>
                </ListGroup.Item>
              </ListGroup>
            </Card.Body>
          </Card>

          {/* Tags */}
          {task.tags && task.tags.length > 0 && (
            <Card className="shadow-sm border-0">
              <Card.Header className="bg-white py-3">
                <h6 className="text-primary fw-bold mb-0">🏷️ Tags</h6>
              </Card.Header>
              <Card.Body>
                <div className="d-flex flex-wrap gap-2">
                  {task.tags.map(tag => (
                    <Badge key={tag} bg="light" text="dark">
                      {tag}
                    </Badge>
                  ))}
                </div>
              </Card.Body>
            </Card>
          )}
        </Col>
      </Row>

      {/* Delete Modal */}
      <Modal show={showDeleteModal} onHide={() => setShowDeleteModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Delete Task?</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          Are you sure you want to delete this task? This action cannot be undone.
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowDeleteModal(false)}>
            Cancel
          </Button>
          <Button variant="danger" onClick={handleDeleteTask}>
            Delete Task
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
}

export default TaskDetail;
