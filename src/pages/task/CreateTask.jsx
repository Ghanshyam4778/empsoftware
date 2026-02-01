import React, { useState, useEffect } from "react";
import { Form, Row, Col, Card, Alert } from "react-bootstrap";
import { useNavigate, useParams } from "react-router-dom";
import { useTask } from "../../context/hooks";
import { useEmployee } from "../../context/hooks";
import { useProject } from "../../context/hooks";
import CustomButton from "../../components/buttons/CustomButton";
import { CheckSquare, Save, X } from "lucide-react";

function CreateTask() {
    const navigate = useNavigate();
    const { id } = useParams();
    const { addTask, updateTask, tasks, showToast } = useTask();
    const { employees } = useEmployee();
    const { projects } = useProject();

    const [formData, setFormData] = useState({
        taskId: `TASK${String(Date.now()).slice(-6)}`,
        taskName: "",
        description: "",
        projectId: "",
        assignedToId: "",
        assignedToName: "",
        assignedToEmail: "",
        startDate: new Date().toISOString().split("T")[0],
        deadline: "",
        status: "Not Started",
        priority: "Medium",
        progress: 0,
        isMilestone: false,
        dependencies: [],
        tags: [],
        attachments: [],
        comments: [],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
    });

    const [errors, setErrors] = useState({});
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [currentTag, setCurrentTag] = useState("");
    const [isEditMode, setIsEditMode] = useState(false);

    // Load task if editing
    useEffect(() => {
        if (id) {
            const existingTask = tasks.find(t => t.id === id);
            if (existingTask) {
                setFormData(existingTask);
                setIsEditMode(true);
            }
        }
    }, [id, tasks]);

    const validateForm = () => {
        const newErrors = {};

        if (!formData.taskName.trim()) {
            newErrors.taskName = "Task name is required";
        } else if (formData.taskName.length < 3) {
            newErrors.taskName = "Task name must be at least 3 characters";
        }

        if (!formData.projectId) {
            newErrors.projectId = "Project is required";
        }

        if (!formData.assignedToId) {
            newErrors.assignedToId = "Assignee is required";
        }

        if (!formData.deadline) {
            newErrors.deadline = "Deadline is required";
        }

        if (new Date(formData.deadline) <= new Date(formData.startDate)) {
            newErrors.deadline = "Deadline must be after start date";
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleChange = (e) => {
        const { name, value, checked, type } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: type === "checkbox" ? checked : value,
        }));

        if (errors[name]) {
            setErrors(prev => {
                const newErrors = { ...prev };
                delete newErrors[name];
                return newErrors;
            });
        }
    };

    const handleAssigneeChange = (e) => {
        const selectedEmployee = employees.find(emp => emp.employeeId === e.target.value);
        if (selectedEmployee) {
            setFormData(prev => ({
                ...prev,
                assignedToId: selectedEmployee.employeeId,
                assignedToName: selectedEmployee.fullName,
                assignedToEmail: selectedEmployee.officialEmail,
            }));
        }
    };

    const handleAddTag = () => {
        if (currentTag.trim() && !formData.tags.includes(currentTag.trim())) {
            setFormData(prev => ({
                ...prev,
                tags: [...prev.tags, currentTag.trim()],
            }));
            setCurrentTag("");
        }
    };

    const handleRemoveTag = (tag) => {
        setFormData(prev => ({
            ...prev,
            tags: prev.tags.filter(t => t !== tag),
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!validateForm()) {
            showToast("Please fix the errors below", "danger");
            try { window.dispatchEvent(new CustomEvent('app:addNotification', { detail: { title: 'Task', body: 'Please fix the errors below', type: 'danger' } })); } catch (e) { console.error(e) }
            return;
        }

        setIsSubmitting(true);

        try {
            if (isEditMode) {
                await updateTask(id, {
                    ...formData,
                    updatedAt: new Date().toISOString(),
                });
                showToast("Task updated successfully!", "success");
                try { window.dispatchEvent(new CustomEvent('app:addNotification', { detail: { title: 'Task', body: 'Task updated successfully!', type: 'success' } })); } catch (e) { console.error(e) }
            } else {
                await addTask(formData);
                showToast("Task created successfully!", "success");
                try { window.dispatchEvent(new CustomEvent('app:addNotification', { detail: { title: 'Task', body: 'Task created successfully!', type: 'success' } })); } catch (e) { console.error(e) }
            }

            setTimeout(() => {
                navigate("/tasks/list");
            }, 1500);
        } catch (error) {
            console.error("Error submitting form:", error);
            showToast("Error submitting task", "danger");
            try { window.dispatchEvent(new CustomEvent('app:addNotification', { detail: { title: 'Task', body: 'Error submitting task', type: 'danger' } })); } catch (e) { console.error(e) }
        } finally {
            setIsSubmitting(false);
        }
    };

    // Priority color helper (kept for future use)
    // const getPriorityColor = (priority) => {
    //   if (priority === "High") return "danger";
    //   if (priority === "Medium") return "warning";
    //   return "success";
    // };

    return (
    <div style={{ padding: "20px", backgroundColor: "#f8f9fa", minHeight: "100vh" }}>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="text-primary fw-bold">
            <CheckSquare className="me-2" />
            {isEditMode ? "Edit Task" : "Create New Task"}
          </h2>
          <p className="text-muted mb-0">
            {isEditMode ? "Update task details" : "Add a new task to your project"}
          </p>
        </div>
      </div>

      <Form onSubmit={handleSubmit}>
        {/* Basic Information */}
        <Card className="shadow-sm border-0 mb-4">
          <Card.Header className="bg-white py-3">
            <h5 className="text-primary mb-0">📋 Task Information</h5>
          </Card.Header>
          <Card.Body>
            <Row className="mb-3">
              <Form.Group as={Col} md={3}>
                <Form.Label>Task ID</Form.Label>
                <Form.Control type="text" value={formData.taskId} readOnly className="bg-light fw-bold" />
              </Form.Group>
              <Form.Group as={Col} md={5}>
                <Form.Label>Task Name *</Form.Label>
                <Form.Control
                  type="text"
                  name="taskName"
                  value={formData.taskName}
                  onChange={handleChange}
                  isInvalid={!!errors.taskName}
                  placeholder="Enter task name"
                />
                <Form.Control.Feedback type="invalid">
                  {errors.taskName}
                </Form.Control.Feedback>
              </Form.Group>
              <Form.Group as={Col} md={4}>
                <Form.Label>Is Milestone?</Form.Label>
                <div className="mt-2">
                  <Form.Check
                    type="checkbox"
                    name="isMilestone"
                    checked={formData.isMilestone}
                    onChange={handleChange}
                    label="Mark as milestone"
                  />
                </div>
              </Form.Group>
            </Row>

            <Row className="mb-3">
              <Form.Group as={Col} md={12}>
                <Form.Label>Description</Form.Label>
                <Form.Control
                  as="textarea"
                  rows={3}
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  placeholder="Describe the task in detail..."
                />
              </Form.Group>
            </Row>
          </Card.Body>
        </Card>

        {/* Project & Assignment */}
        <Card className="shadow-sm border-0 mb-4">
          <Card.Header className="bg-white py-3">
            <h5 className="text-primary mb-0">👥 Project & Assignment</h5>
          </Card.Header>
          <Card.Body>
            <Row className="mb-3">
              <Form.Group as={Col} md={4}>
                <Form.Label>Project *</Form.Label>
                <Form.Select
                  name="projectId"
                  value={formData.projectId}
                  onChange={handleChange}
                  isInvalid={!!errors.projectId}
                >
                  <option value="">-- Select Project --</option>
                  {projects?.map(proj => (
                    <option key={proj.projectId} value={proj.projectId}>
                      {proj.projectName}
                    </option>
                  ))}
                </Form.Select>
                <Form.Control.Feedback type="invalid">
                  {errors.projectId}
                </Form.Control.Feedback>
              </Form.Group>

              <Form.Group as={Col} md={4}>
                <Form.Label>Assign To *</Form.Label>
                <Form.Select
                  value={formData.assignedToId}
                  onChange={handleAssigneeChange}
                  isInvalid={!!errors.assignedToId}
                >
                  <option value="">-- Select Assignee --</option>
                  {employees?.map(emp => (
                    <option key={emp.employeeId} value={emp.employeeId}>
                      {emp.fullName} ({emp.employeeId})
                    </option>
                  ))}
                </Form.Select>
                <Form.Control.Feedback type="invalid">
                  {errors.assignedToId}
                </Form.Control.Feedback>
              </Form.Group>

              <Form.Group as={Col} md={4}>
                <Form.Label>Assignee Email</Form.Label>
                <Form.Control
                  type="email"
                  value={formData.assignedToEmail}
                  readOnly
                  className="bg-light"
                  placeholder="Auto-filled"
                />
              </Form.Group>
            </Row>
          </Card.Body>
        </Card>

        {/* Timeline & Priority */}
        <Card className="shadow-sm border-0 mb-4">
          <Card.Header className="bg-white py-3">
            <h5 className="text-primary mb-0">📅 Timeline & Priority</h5>
          </Card.Header>
          <Card.Body>
            <Row className="mb-3">
              <Form.Group as={Col} md={3}>
                <Form.Label>Start Date</Form.Label>
                <Form.Control
                  type="date"
                  name="startDate"
                  value={formData.startDate}
                  onChange={handleChange}
                />
              </Form.Group>

              <Form.Group as={Col} md={3}>
                <Form.Label>Deadline *</Form.Label>
                <Form.Control
                  type="date"
                  name="deadline"
                  value={formData.deadline}
                  onChange={handleChange}
                  isInvalid={!!errors.deadline}
                  min={formData.startDate}
                />
                <Form.Control.Feedback type="invalid">
                  {errors.deadline}
                </Form.Control.Feedback>
              </Form.Group>

              <Form.Group as={Col} md={3}>
                <Form.Label>Priority</Form.Label>
                <Form.Select
                  name="priority"
                  value={formData.priority}
                  onChange={handleChange}
                >
                  <option value="Low">Low</option>
                  <option value="Medium">Medium</option>
                  <option value="High">High</option>
                  <option value="Critical">Critical</option>
                </Form.Select>
              </Form.Group>

              <Form.Group as={Col} md={3}>
                <Form.Label>Status</Form.Label>
                <Form.Select
                  name="status"
                  value={formData.status}
                  onChange={handleChange}
                >
                  <option value="Not Started">Not Started</option>
                  <option value="Pending">Pending</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Completed">Completed</option>
                </Form.Select>
              </Form.Group>
            </Row>

            <Row className="mb-3">
              <Form.Group as={Col} md={6}>
                <Form.Label>Progress (%)</Form.Label>
                <Form.Control
                  type="number"
                  name="progress"
                  value={formData.progress}
                  onChange={handleChange}
                  min={0}
                  max={100}
                />
              </Form.Group>
              <Col md={6} className="d-flex align-items-center">
                <div className="progress w-100" style={{ height: "25px" }}>
                  <div
                    className="progress-bar"
                    style={{ width: `${formData.progress}%` }}
                  >
                    {formData.progress}%
                  </div>
                </div>
              </Col>
            </Row>
          </Card.Body>
        </Card>

        {/* Tags */}
        <Card className="shadow-sm border-0 mb-4">
          <Card.Header className="bg-white py-3">
            <h5 className="text-primary mb-0">🏷️ Tags</h5>
          </Card.Header>
          <Card.Body>
            <Row className="mb-3">
              <Col md={12}>
                <div className="d-flex gap-2 mb-3">
                  <Form.Control
                    type="text"
                    placeholder="Add a tag..."
                    value={currentTag}
                    onChange={(e) => setCurrentTag(e.target.value)}
                    onKeyPress={(e) => e.key === "Enter" && handleAddTag()}
                  />
                  <CustomButton
                    variant="outline-primary"
                    onClick={handleAddTag}
                  >
                    Add
                  </CustomButton>
                </div>

                {formData.tags.length > 0 && (
                  <div className="d-flex flex-wrap gap-2">
                    {formData.tags.map(tag => (
                      <span
                        key={tag}
                        className="badge bg-primary d-flex align-items-center gap-2"
                      >
                        {tag}
                        <X
                          size={14}
                          style={{ cursor: "pointer" }}
                          onClick={() => handleRemoveTag(tag)}
                        />
                      </span>
                    ))}
                  </div>
                )}
              </Col>
            </Row>
          </Card.Body>
        </Card>

        {/* Submit Buttons */}
        <div className="d-flex gap-3 mb-4">
          <CustomButton
            type="submit"
            variant="primary"
            disabled={isSubmitting}
          >
            <Save size={18} className="me-2" />
            {isSubmitting ? "Saving..." : isEditMode ? "Update Task" : "Create Task"}
          </CustomButton>

          <CustomButton
            type="button"
            variant="outline-secondary"
            onClick={() => navigate("/tasks/list")}
            disabled={isSubmitting}
          >
            <X size={18} className="me-2" />
            Cancel
          </CustomButton>
        </div>
      </Form>
    </div >
  );
}

export default CreateTask;
