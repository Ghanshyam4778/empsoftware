import React, { useState } from "react";
import { Card, Row, Col, Table, Badge, Form, Button, Modal, ProgressBar } from "react-bootstrap";
import { useEmployee } from "../../context/hooks";
import CustomButton from "../../components/buttons/CustomButton";
import { FileText, Download, Eye, Filter } from "lucide-react";

function EmployeeReport() {
  const { employees } = useEmployee();

  const [reportData, setReportData] = useState(() => {
    return (employees || []).map((emp, idx) => ({
      id: `report_${emp.id || emp.employeeId || idx}`,
      employeeId: emp.employeeId || emp.id,
      employeeName: `${emp.firstName || ""} ${emp.lastName || ""}`.trim() || emp.name,
      department: emp.department,
      position: emp.designation || "Employee",
      email: emp.officialEmail || emp.email || `emp${idx}@company.com`,
      phone: emp.phone || "9876543210",
      joinDate: emp.dateOfJoining || "2022-01-15",
      status: emp.employmentStatus || "Active",
      salary: 60000 + (idx * 5000),
      leaveBalance: 5 + (idx % 5),
      performanceRating: 3.5 + (idx % 10) * 0.1,
      tasksCompleted: 20 + (idx * 5),
      projectsAssigned: 1 + (idx % 5),
      attendancePercentage: 90 + (idx % 10),
    }));
  });

  const [departmentFilter, setDepartmentFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("Active");
  const [sortBy, setSortBy] = useState("employeeName");
  const [showDetailModal, setShowDetailModal] = useState(null);
  const [showFilterModal, setShowFilterModal] = useState(false);

  const filteredData = reportData
    .filter((emp) => departmentFilter === "All" || emp.department === departmentFilter)
    .filter((emp) => emp.status === statusFilter)
    .sort((a, b) => {
      if (sortBy === "employeeName") return a.employeeName.localeCompare(b.employeeName);
      if (sortBy === "salary") return b.salary - a.salary;
      if (sortBy === "performance") return b.performanceRating - a.performanceRating;
      if (sortBy === "attendance") return b.attendancePercentage - a.attendancePercentage;
      return 0;
    });

  const stats = {
    totalEmployees: reportData.length,
    activeEmployees: reportData.filter((e) => e.status === "Active").length,
    averageSalary: (reportData.reduce((sum, e) => sum + e.salary, 0) / reportData.length).toFixed(0),
    averagePerformance: (reportData.reduce((sum, e) => sum + e.performanceRating, 0) / reportData.length).toFixed(1),
    averageAttendance: (
      reportData.reduce((sum, e) => sum + e.attendancePercentage, 0) / reportData.length
    ).toFixed(1),
    totalLeaveBalance: reportData.reduce((sum, e) => sum + e.leaveBalance, 0),
    departments: [...new Set(reportData.map((e) => e.department))],
  };

  const handleExport = () => {
    const csvContent = [
      [
        "Employee ID",
        "Name",
        "Department",
        "Position",
        "Email",
        "Phone",
        "Join Date",
        "Status",
        "Salary",
        "Leave Balance",
        "Performance Rating",
        "Tasks Completed",
        "Projects Assigned",
        "Attendance %",
      ],
      ...filteredData.map((e) => [
        e.employeeId,
        e.employeeName,
        e.department,
        e.position,
        e.email,
        e.phone,
        e.joinDate,
        e.status,
        e.salary,
        e.leaveBalance,
        e.performanceRating,
        e.tasksCompleted,
        e.projectsAssigned,
        e.attendancePercentage,
      ]),
    ]
      .map((e) => e.join(","))
      .join("\n");

    const link = document.createElement("a");
    link.href = "data:text/csv;charset=utf-8," + encodeURIComponent(csvContent);
    link.download = "employee_report.csv";
    link.click();
  };

  return (
    <div style={{ padding: "20px", backgroundColor: "#f8f9fa", minHeight: "100vh" }}>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="text-primary fw-bold">
            <FileText className="me-2" /> Employee Report
          </h2>
          <p className="text-muted mb-0">Comprehensive employee data and analytics</p>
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
              <h4 className="text-primary fw-bold">{stats.totalEmployees}</h4>
              <p className="text-muted mb-0">Total Employees</p>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="shadow-sm border-0">
            <Card.Body className="text-center">
              <h4 className="text-success fw-bold">{stats.activeEmployees}</h4>
              <p className="text-muted mb-0">Active Employees</p>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="shadow-sm border-0">
            <Card.Body className="text-center">
              <h4 className="text-info fw-bold">₹{parseInt(stats.averageSalary).toLocaleString()}</h4>
              <p className="text-muted mb-0">Average Salary</p>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="shadow-sm border-0">
            <Card.Body className="text-center">
              <h4 className="text-warning fw-bold">{stats.averagePerformance}</h4>
              <p className="text-muted mb-0">Average Performance</p>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Department Statistics */}
      <Row className="mb-4">
        {stats.departments.map((dept) => {
          const deptEmployees = reportData.filter((e) => e.department === dept);
          return (
            <Col md={4} key={dept} className="mb-3">
              <Card className="shadow-sm border-0">
                <Card.Body>
                  <h6 className="text-primary fw-bold mb-3">{dept}</h6>
                  <p className="mb-1">
                    <small>Employees: {deptEmployees.length}</small>
                  </p>
                  <p className="mb-1">
                    <small>
                      Avg Salary: ₹
                      {(deptEmployees.reduce((sum, e) => sum + e.salary, 0) / deptEmployees.length).toLocaleString()}
                    </small>
                  </p>
                  <p className="mb-0">
                    <small>
                      Performance: {(deptEmployees.reduce((sum, e) => sum + e.performanceRating, 0) / deptEmployees.length).toFixed(1)}
                    </small>
                  </p>
                </Card.Body>
              </Card>
            </Col>
          );
        })}
      </Row>

      {/* Employee Report Table */}
      <Card className="shadow-sm border-0">
        <Card.Header className="bg-white py-3">
          <h5 className="text-primary mb-0">Employee Details</h5>
        </Card.Header>
        <Card.Body className="p-0">
          <div className="table-responsive">
            <Table hover className="mb-0">
              <thead className="bg-light">
                <tr>
                  <th>Employee Name</th>
                  <th>Department</th>
                  <th>Position</th>
                  <th>Salary</th>
                  <th>Performance</th>
                  <th>Attendance</th>
                  <th>Leave Balance</th>
                  <th>Status</th>
                  <th>Details</th>
                </tr>
              </thead>
              <tbody>
                {filteredData.map((emp) => (
                  <tr key={emp.id}>
                    <td className="fw-bold">{emp.employeeName}</td>
                    <td>{emp.department}</td>
                    <td>{emp.position}</td>
                    <td>₹{emp.salary.toLocaleString()}</td>
                    <td>
                      <div className="d-flex align-items-center gap-2">
                        <ProgressBar
                          now={(emp.performanceRating / 5) * 100}
                          className="flex-grow-1"
                          variant={
                            emp.performanceRating >= 4.5
                              ? "success"
                              : emp.performanceRating >= 4
                              ? "info"
                              : "warning"
                          }
                          style={{ height: "20px", minWidth: "50px" }}
                        />
                        <span className="fw-bold">{emp.performanceRating}</span>
                      </div>
                    </td>
                    <td>
                      <Badge bg={emp.attendancePercentage >= 95 ? "success" : "warning"}>
                        {emp.attendancePercentage}%
                      </Badge>
                    </td>
                    <td className="text-center fw-bold">{emp.leaveBalance}</td>
                    <td>
                      <Badge bg="success">{emp.status}</Badge>
                    </td>
                    <td>
                      <CustomButton
                        variant="outline-primary"
                        size="sm"
                        onClick={() => setShowDetailModal(emp)}
                      >
                        <Eye size={14} />
                      </CustomButton>
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </div>
        </Card.Body>
      </Card>

      {/* Filter Modal */}
      <Modal show={showFilterModal} onHide={() => setShowFilterModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Report Filters</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form.Group className="mb-3">
            <Form.Label>Department</Form.Label>
            <Form.Select value={departmentFilter} onChange={(e) => setDepartmentFilter(e.target.value)}>
              <option value="All">All Departments</option>
              {stats.departments.map((dept) => (
                <option key={dept} value={dept}>
                  {dept}
                </option>
              ))}
            </Form.Select>
          </Form.Group>
          <Form.Group className="mb-3">
            <Form.Label>Status</Form.Label>
            <Form.Select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </Form.Select>
          </Form.Group>
          <Form.Group className="mb-3">
            <Form.Label>Sort By</Form.Label>
            <Form.Select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
              <option value="employeeName">Employee Name</option>
              <option value="salary">Salary (Highest First)</option>
              <option value="performance">Performance (Highest First)</option>
              <option value="attendance">Attendance (Highest First)</option>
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
          <Modal.Title>Employee Details</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {showDetailModal && (
            <div>
              <Row className="mb-3">
                <Col md={6}>
                  <strong>Employee ID:</strong>
                  <div>{showDetailModal.employeeId}</div>
                </Col>
                <Col md={6}>
                  <strong>Name:</strong>
                  <div>{showDetailModal.employeeName}</div>
                </Col>
              </Row>
              <Row className="mb-3">
                <Col md={6}>
                  <strong>Department:</strong>
                  <div>{showDetailModal.department}</div>
                </Col>
                <Col md={6}>
                  <strong>Position:</strong>
                  <div>{showDetailModal.position}</div>
                </Col>
              </Row>
              <Row className="mb-3">
                <Col md={6}>
                  <strong>Email:</strong>
                  <div>{showDetailModal.email}</div>
                </Col>
                <Col md={6}>
                  <strong>Phone:</strong>
                  <div>{showDetailModal.phone}</div>
                </Col>
              </Row>
              <Row className="mb-3">
                <Col md={6}>
                  <strong>Join Date:</strong>
                  <div>{showDetailModal.joinDate}</div>
                </Col>
                <Col md={6}>
                  <strong>Status:</strong>
                  <div>
                    <Badge bg="success">{showDetailModal.status}</Badge>
                  </div>
                </Col>
              </Row>
              <Row className="mb-3">
                <Col md={4}>
                  <strong>Salary:</strong>
                  <div className="text-success fw-bold">₹{showDetailModal.salary.toLocaleString()}</div>
                </Col>
                <Col md={4}>
                  <strong>Leave Balance:</strong>
                  <div className="text-info fw-bold">{showDetailModal.leaveBalance} days</div>
                </Col>
                <Col md={4}>
                  <strong>Performance:</strong>
                  <div className="text-warning fw-bold">{showDetailModal.performanceRating}/5</div>
                </Col>
              </Row>
              <Row>
                <Col md={4}>
                  <strong>Tasks Completed:</strong>
                  <div className="text-primary fw-bold">{showDetailModal.tasksCompleted}</div>
                </Col>
                <Col md={4}>
                  <strong>Projects Assigned:</strong>
                  <div className="text-primary fw-bold">{showDetailModal.projectsAssigned}</div>
                </Col>
                <Col md={4}>
                  <strong>Attendance:</strong>
                  <div>
                    <Badge bg={showDetailModal.attendancePercentage >= 95 ? "success" : "warning"}>
                      {showDetailModal.attendancePercentage}%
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

export default EmployeeReport;
