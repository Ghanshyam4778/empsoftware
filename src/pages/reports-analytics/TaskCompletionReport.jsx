import React, { useState } from "react";
import { Card, Row, Col, Table, Badge, Form, Button, Modal, ProgressBar } from "react-bootstrap";
import { useEmployee } from "../../context/hooks";
import CustomButton from "../../components/buttons/CustomButton";
import { CheckSquare, Download, Eye, Filter } from "lucide-react";

function TaskCompletionReport() {
  const { employees } = useEmployee();
  
  const [taskData, setTaskData] = useState(() => {
    const projects = ["Mobile App", "Web Platform", "API Development", "Dashboard"];
    return (employees || []).map((emp, idx) => ({
      id: `task_report_${emp.id || emp.employeeId || idx}`,
      projectId: `PROJ${(idx % 4) + 1}`,
      projectName: projects[idx % projects.length],
      employeeId: emp.employeeId || emp.id,
      employeeName: `${emp.firstName || ""} ${emp.lastName || ""}`.trim() || emp.name,
      totalTasks: 10 + (idx % 15),
      completedTasks: 8 + (idx % 10),
      pendingTasks: (idx % 3),
      overdueTasks: idx % 2,
      completionPercentage: 75 + (idx % 25),
      onTimeCompletionRate: 80 + (idx % 20),
      qualityScore: 3.5 + (idx % 10) * 0.15,
      month: "January 2026",
    }));
  });

  const [projectFilter, setProjectFilter] = useState("All");
  const [employeeFilter, setEmployeeFilter] = useState("All");
  const [monthFilter, setMonthFilter] = useState("January 2026");
  const [showDetailModal, setShowDetailModal] = useState(null);
  const [showFilterModal, setShowFilterModal] = useState(false);

  const filteredData = taskData
    .filter((task) => projectFilter === "All" || task.projectName === projectFilter)
    .filter((task) => employeeFilter === "All" || task.employeeName === employeeFilter)
    .filter((task) => task.month === monthFilter);

  const stats = {
    totalEmployees: [...new Set(filteredData.map((t) => t.employeeId))].length,
    totalTasks: filteredData.reduce((sum, t) => sum + t.totalTasks, 0),
    completedTasks: filteredData.reduce((sum, t) => sum + t.completedTasks, 0),
    pendingTasks: filteredData.reduce((sum, t) => sum + t.pendingTasks, 0),
    overdueTasks: filteredData.reduce((sum, t) => sum + t.overdueTasks, 0),
    averageCompletion:
      filteredData.length > 0
        ? (filteredData.reduce((sum, t) => sum + t.completionPercentage, 0) / filteredData.length).toFixed(1)
        : 0,
    averageQuality:
      filteredData.length > 0
        ? (filteredData.reduce((sum, t) => sum + t.qualityScore, 0) / filteredData.length).toFixed(1)
        : 0,
    projects: [...new Set(taskData.map((t) => t.projectName))],
  };

  const handleExport = () => {
    const csvContent = [
      [
        "Project Name",
        "Employee Name",
        "Total Tasks",
        "Completed",
        "Pending",
        "Overdue",
        "Completion %",
        "On Time %",
        "Quality Score",
      ],
      ...filteredData.map((t) => [
        t.projectName,
        t.employeeName,
        t.totalTasks,
        t.completedTasks,
        t.pendingTasks,
        t.overdueTasks,
        t.completionPercentage,
        t.onTimeCompletionRate,
        t.qualityScore,
      ]),
    ]
      .map((e) => e.join(","))
      .join("\n");

    const link = document.createElement("a");
    link.href = "data:text/csv;charset=utf-8," + encodeURIComponent(csvContent);
    link.download = `task_completion_report_${monthFilter}.csv`;
    link.click();
  };

  return (
    <div style={{ padding: "20px", backgroundColor: "#f8f9fa", minHeight: "100vh" }}>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="text-primary fw-bold">
            <CheckSquare className="me-2" /> Task Completion Report
          </h2>
          <p className="text-muted mb-0">Track task completion and project progress</p>
        </div>
        <div className="d-flex gap-2">
          <CustomButton variant="secondary" onClick={() => setShowFilterModal(true)}>
            <Filter size={18} className="me-2" />
            Filters
          </CustomButton>
          <CustomButton variant="primary" onClick={handleExport}>
            <Download size={18} className="me-2" />
            Export CSV
          </CustomButton>
        </div>
      </div>

      {/* Statistics */}
      <Row className="mb-4">
        <Col md={3}>
          <Card className="shadow-sm border-0">
            <Card.Body className="text-center">
              <h4 className="text-primary fw-bold">{stats.totalTasks}</h4>
              <p className="text-muted mb-0">Total Tasks</p>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="shadow-sm border-0">
            <Card.Body className="text-center">
              <h4 className="text-success fw-bold">{stats.completedTasks}</h4>
              <p className="text-muted mb-0">Completed Tasks</p>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="shadow-sm border-0">
            <Card.Body className="text-center">
              <h4 className="text-warning fw-bold">{stats.pendingTasks}</h4>
              <p className="text-muted mb-0">Pending Tasks</p>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="shadow-sm border-0">
            <Card.Body className="text-center">
              <h4 className="text-danger fw-bold">{stats.overdueTasks}</h4>
              <p className="text-muted mb-0">Overdue Tasks</p>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Performance Metrics */}
      <Row className="mb-4">
        <Col md={6}>
          <Card className="shadow-sm border-0">
            <Card.Body>
              <h6 className="text-primary fw-bold mb-3">Overall Metrics</h6>
              <div className="mb-3">
                <div className="d-flex justify-content-between mb-1">
                  <small className="fw-bold">Average Completion Rate</small>
                  <small className="fw-bold">{stats.averageCompletion}%</small>
                </div>
                <ProgressBar
                  now={stats.averageCompletion}
                  variant={
                    stats.averageCompletion >= 90
                      ? "success"
                      : stats.averageCompletion >= 75
                      ? "info"
                      : "warning"
                  }
                />
              </div>
              <div>
                <div className="d-flex justify-content-between mb-1">
                  <small className="fw-bold">Average Quality Score</small>
                  <small className="fw-bold">{stats.averageQuality}/5</small>
                </div>
                <ProgressBar
                  now={(stats.averageQuality / 5) * 100}
                  variant={stats.averageQuality >= 4.5 ? "success" : stats.averageQuality >= 4 ? "info" : "warning"}
                />
              </div>
            </Card.Body>
          </Card>
        </Col>
        <Col md={6}>
          <Card className="shadow-sm border-0">
            <Card.Body>
              <h6 className="text-primary fw-bold mb-3">Project Summary</h6>
              {stats.projects.map((proj) => {
                const projTasks = filteredData.filter((t) => t.projectName === proj);
                const totalTasks = projTasks.reduce((sum, t) => sum + t.totalTasks, 0);
                const completed = projTasks.reduce((sum, t) => sum + t.completedTasks, 0);
                const completion = totalTasks > 0 ? ((completed / totalTasks) * 100).toFixed(0) : 0;
                return (
                  <div key={proj} className="mb-2">
                    <div className="d-flex justify-content-between mb-1">
                      <small className="fw-bold">{proj}</small>
                      <small>{completed}/{totalTasks} tasks</small>
                    </div>
                    <ProgressBar
                      now={completion}
                      className="mb-2"
                      variant={completion >= 90 ? "success" : completion >= 75 ? "info" : "warning"}
                    />
                  </div>
                );
              })}
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Task Completion Report Table */}
      <Card className="shadow-sm border-0">
        <Card.Header className="bg-white py-3">
          <h5 className="text-primary mb-0">Task Completion Details - {monthFilter}</h5>
        </Card.Header>
        <Card.Body className="p-0">
          {filteredData.length > 0 ? (
            <div className="table-responsive">
              <Table hover className="mb-0">
                <thead className="bg-light">
                  <tr>
                    <th>Employee</th>
                    <th>Project</th>
                    <th>Total</th>
                    <th>Completed</th>
                    <th>Pending</th>
                    <th>Overdue</th>
                    <th>Completion %</th>
                    <th>On Time %</th>
                    <th>Quality</th>
                    <th>Details</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredData.map((task) => (
                    <tr key={task.id}>
                      <td className="fw-bold">{task.employeeName}</td>
                      <td>{task.projectName}</td>
                      <td className="text-center">{task.totalTasks}</td>
                      <td className="text-center text-success fw-bold">{task.completedTasks}</td>
                      <td className="text-center text-warning fw-bold">{task.pendingTasks}</td>
                      <td className="text-center text-danger fw-bold">{task.overdueTasks}</td>
                      <td>
                        <div className="d-flex align-items-center gap-2">
                          <ProgressBar
                            now={task.completionPercentage}
                            className="flex-grow-1"
                            variant={
                              task.completionPercentage >= 90
                                ? "success"
                                : task.completionPercentage >= 75
                                ? "info"
                                : "warning"
                            }
                            style={{ height: "20px", minWidth: "40px" }}
                          />
                          <span className="fw-bold">{task.completionPercentage}%</span>
                        </div>
                      </td>
                      <td>
                        <Badge
                          bg={
                            task.onTimeCompletionRate >= 90
                              ? "success"
                              : task.onTimeCompletionRate >= 75
                              ? "info"
                              : "warning"
                          }
                        >
                          {task.onTimeCompletionRate}%
                        </Badge>
                      </td>
                      <td>
                        <Badge bg={task.qualityScore >= 4.5 ? "success" : task.qualityScore >= 4 ? "info" : "warning"}>
                          {task.qualityScore}/5
                        </Badge>
                      </td>
                      <td>
                        <CustomButton
                          variant="outline-primary"
                          size="sm"
                          onClick={() => setShowDetailModal(task)}
                        >
                          <Eye size={14} />
                        </CustomButton>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </div>
          ) : (
            <div className="p-4 text-center text-muted">
              <p>No task data found for selected filters</p>
            </div>
          )}
        </Card.Body>
      </Card>

      {/* Filter Modal */}
      <Modal show={showFilterModal} onHide={() => setShowFilterModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Report Filters</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form.Group className="mb-3">
            <Form.Label>Project</Form.Label>
            <Form.Select value={projectFilter} onChange={(e) => setProjectFilter(e.target.value)}>
              <option value="All">All Projects</option>
              {stats.projects.map((proj) => (
                <option key={proj} value={proj}>
                  {proj}
                </option>
              ))}
            </Form.Select>
          </Form.Group>
          <Form.Group className="mb-3">
            <Form.Label>Employee</Form.Label>
            <Form.Select value={employeeFilter} onChange={(e) => setEmployeeFilter(e.target.value)}>
              <option value="All">All Employees</option>
              {[...new Set(taskData.map((t) => t.employeeName))].map((emp) => (
                <option key={emp} value={emp}>
                  {emp}
                </option>
              ))}
            </Form.Select>
          </Form.Group>
          <Form.Group className="mb-3">
            <Form.Label>Month</Form.Label>
            <Form.Select value={monthFilter} onChange={(e) => setMonthFilter(e.target.value)}>
              <option value="January 2026">January 2026</option>
              <option value="February 2026">February 2026</option>
              <option value="March 2026">March 2026</option>
              <option value="December 2025">December 2025</option>
            </Form.Select>
          </Form.Group>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowFilterModal(false)}>
            Close
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Detail Modal */}
      <Modal show={!!showDetailModal} onHide={() => setShowDetailModal(null)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>Task Completion Details</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {showDetailModal && (
            <div>
              <Row className="mb-3">
                <Col md={6}>
                  <strong>Employee:</strong>
                  <div>{showDetailModal.employeeName}</div>
                </Col>
                <Col md={6}>
                  <strong>Project:</strong>
                  <div>{showDetailModal.projectName}</div>
                </Col>
              </Row>
              <Row className="mb-3">
                <Col md={3}>
                  <strong>Total Tasks:</strong>
                  <div className="fw-bold">{showDetailModal.totalTasks}</div>
                </Col>
                <Col md={3}>
                  <strong>Completed:</strong>
                  <div className="text-success fw-bold">{showDetailModal.completedTasks}</div>
                </Col>
                <Col md={3}>
                  <strong>Pending:</strong>
                  <div className="text-warning fw-bold">{showDetailModal.pendingTasks}</div>
                </Col>
                <Col md={3}>
                  <strong>Overdue:</strong>
                  <div className="text-danger fw-bold">{showDetailModal.overdueTasks}</div>
                </Col>
              </Row>
              <Row className="mb-3">
                <Col md={12}>
                  <strong>Completion Percentage:</strong>
                  <div className="d-flex align-items-center gap-2 mt-2">
                    <ProgressBar
                      now={showDetailModal.completionPercentage}
                      className="flex-grow-1"
                      variant={
                        showDetailModal.completionPercentage >= 90
                          ? "success"
                          : showDetailModal.completionPercentage >= 75
                          ? "info"
                          : "warning"
                      }
                    />
                    <span className="fw-bold">{showDetailModal.completionPercentage}%</span>
                  </div>
                </Col>
              </Row>
              <Row>
                <Col md={6}>
                  <strong>On Time Completion:</strong>
                  <div>
                    <Badge
                      bg={
                        showDetailModal.onTimeCompletionRate >= 90
                          ? "success"
                          : showDetailModal.onTimeCompletionRate >= 75
                          ? "info"
                          : "warning"
                      }
                    >
                      {showDetailModal.onTimeCompletionRate}%
                    </Badge>
                  </div>
                </Col>
                <Col md={6}>
                  <strong>Quality Score:</strong>
                  <div>
                    <Badge
                      bg={
                        showDetailModal.qualityScore >= 4.5
                          ? "success"
                          : showDetailModal.qualityScore >= 4
                          ? "info"
                          : "warning"
                      }
                    >
                      {showDetailModal.qualityScore}/5
                    </Badge>
                  </div>
                </Col>
              </Row>
            </div>
          )}
        </Modal.Body>
      </Modal>
    </div>
  );
}

export default TaskCompletionReport;
