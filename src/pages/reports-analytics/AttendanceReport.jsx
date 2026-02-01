import React, { useState } from "react";
import { Card, Row, Col, Table, Badge, Form, Button, Modal, ProgressBar } from "react-bootstrap";
import { useEmployee } from "../../context/hooks";
import CustomButton from "../../components/buttons/CustomButton";
import { BarChart3, Download, Eye, Filter } from "lucide-react";

function AttendanceReport() {
  const { employees } = useEmployee();
  
  const attendanceData = (employees || []).map((emp, idx) => ({
    id: `att_report_${emp.id || emp.employeeId || idx}`,
    employeeId: emp.employeeId || emp.id,
    employeeName: `${emp.firstName || ""} ${emp.lastName || ""}`.trim() || emp.name,
    department: emp.department,
    totalDays: 20,
    presentDays: 15 + (idx % 6),
    absentDays: idx % 3,
    lateDays: idx % 2,
    halfDays: idx % 2,
    workFromHome: idx % 3,
    attendancePercentage: 75 + (idx % 25),
    month: "January 2026",
    status: (75 + (idx % 25)) >= 95 ? "Excellent" : (75 + (idx % 25)) >= 85 ? "Good" : "Average",
  }));

  const [departmentFilter, setDepartmentFilter] = useState("All");
  const [monthFilter, setMonthFilter] = useState("January 2026");
  const [statusFilter, setStatusFilter] = useState("All");
  const [showDetailModal, setShowDetailModal] = useState(null);
  const [showFilterModal, setShowFilterModal] = useState(false);

  const filteredData = attendanceData
    .filter((att) => departmentFilter === "All" || att.department === departmentFilter)
    .filter((att) => att.month === monthFilter)
    .filter((att) => statusFilter === "All" || att.status === statusFilter);

  const stats = {
    totalEmployees: filteredData.length,
    averageAttendance: filteredData.length > 0 
      ? (filteredData.reduce((sum, a) => sum + a.attendancePercentage, 0) / filteredData.length).toFixed(1)
      : 0,
    excellentCount: filteredData.filter((a) => a.attendancePercentage >= 95).length,
    goodCount: filteredData.filter((a) => a.attendancePercentage >= 85 && a.attendancePercentage < 95).length,
    averageCount: filteredData.filter((a) => a.attendancePercentage >= 75 && a.attendancePercentage < 85).length,
    poorCount: filteredData.filter((a) => a.attendancePercentage < 75).length,
    totalAbsent: filteredData.reduce((sum, a) => sum + a.absentDays, 0),
    totalLate: filteredData.reduce((sum, a) => sum + a.lateDays, 0),
    departments: [...new Set(attendanceData.map((a) => a.department))],
  };

  const handleExport = () => {
    const csvContent = [
      [
        "Employee Name",
        "Department",
        "Total Days",
        "Present Days",
        "Absent Days",
        "Late Days",
        "Half Days",
        "Work From Home",
        "Attendance %",
        "Status",
      ],
      ...filteredData.map((a) => [
        a.employeeName,
        a.department,
        a.totalDays,
        a.presentDays,
        a.absentDays,
        a.lateDays,
        a.halfDays,
        a.workFromHome,
        a.attendancePercentage,
        a.status,
      ]),
    ]
      .map((e) => e.join(","))
      .join("\n");

    const link = document.createElement("a");
    link.href = "data:text/csv;charset=utf-8," + encodeURIComponent(csvContent);
    link.download = `attendance_report_${monthFilter}.csv`;
    link.click();
  };

  return (
    <div style={{ padding: "20px", backgroundColor: "#f8f9fa", minHeight: "100vh" }}>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="text-primary fw-bold">
            <BarChart3 className="me-2" /> Attendance Report
          </h2>
          <p className="text-muted mb-0">Monthly attendance analytics and statistics</p>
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
              <h4 className="text-success fw-bold">{stats.averageAttendance}%</h4>
              <p className="text-muted mb-0">Average Attendance</p>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="shadow-sm border-0">
            <Card.Body className="text-center">
              <h4 className="text-danger fw-bold">{stats.totalAbsent}</h4>
              <p className="text-muted mb-0">Total Absences</p>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="shadow-sm border-0">
            <Card.Body className="text-center">
              <h4 className="text-warning fw-bold">{stats.totalLate}</h4>
              <p className="text-muted mb-0">Total Late Arrivals</p>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Attendance Category Statistics */}
      <Row className="mb-4">
        <Col md={6}>
          <Card className="shadow-sm border-0">
            <Card.Body>
              <h6 className="text-primary fw-bold mb-3">Attendance Distribution</h6>
              <div className="mb-2">
                <div className="d-flex justify-content-between mb-1">
                  <small>Excellent (≥95%)</small>
                  <small className="fw-bold">{stats.excellentCount}</small>
                </div>
                <ProgressBar now={(stats.excellentCount / stats.totalEmployees * 100) || 0} className="mb-2" variant="success" />
              </div>
              <div className="mb-2">
                <div className="d-flex justify-content-between mb-1">
                  <small>Good (85-95%)</small>
                  <small className="fw-bold">{stats.goodCount}</small>
                </div>
                <ProgressBar now={(stats.goodCount / stats.totalEmployees * 100) || 0} className="mb-2" variant="info" />
              </div>
              <div className="mb-2">
                <div className="d-flex justify-content-between mb-1">
                  <small>Average (75-85%)</small>
                  <small className="fw-bold">{stats.averageCount}</small>
                </div>
                <ProgressBar now={(stats.averageCount / stats.totalEmployees * 100) || 0} className="mb-2" variant="warning" />
              </div>
              <div>
                <div className="d-flex justify-content-between mb-1">
                  <small>Poor (&lt;75%)</small>
                  <small className="fw-bold">{stats.poorCount}</small>
                </div>
                <ProgressBar now={(stats.poorCount / stats.totalEmployees * 100) || 0} variant="danger" />
              </div>
            </Card.Body>
          </Card>
        </Col>
        <Col md={6}>
          <Card className="shadow-sm border-0">
            <Card.Body>
              <h6 className="text-primary fw-bold mb-3">Department Overview</h6>
              {stats.departments.map((dept) => {
                const deptData = filteredData.filter((a) => a.department === dept);
                const avgAtt = deptData.length > 0
                  ? (deptData.reduce((sum, a) => sum + a.attendancePercentage, 0) / deptData.length).toFixed(1)
                  : 0;
                return (
                  <div key={dept} className="mb-2">
                    <div className="d-flex justify-content-between mb-1">
                      <small className="fw-bold">{dept}</small>
                      <small>{deptData.length} employees - {avgAtt}%</small>
                    </div>
                    <ProgressBar
                      now={avgAtt}
                      className="mb-2"
                      variant={avgAtt >= 95 ? "success" : avgAtt >= 85 ? "info" : "warning"}
                    />
                  </div>
                );
              })}
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Attendance Report Table */}
      <Card className="shadow-sm border-0">
        <Card.Header className="bg-white py-3">
          <h5 className="text-primary mb-0">Attendance Details - {monthFilter}</h5>
        </Card.Header>
        <Card.Body className="p-0">
          {filteredData.length > 0 ? (
            <div className="table-responsive">
              <Table hover className="mb-0">
                <thead className="bg-light">
                  <tr>
                    <th>Employee Name</th>
                    <th>Department</th>
                    <th>Present</th>
                    <th>Absent</th>
                    <th>Late</th>
                    <th>Half Days</th>
                    <th>WFH</th>
                    <th>Attendance %</th>
                    <th>Status</th>
                    <th>Details</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredData.map((att) => (
                    <tr key={att.id}>
                      <td className="fw-bold">{att.employeeName}</td>
                      <td>{att.department}</td>
                      <td className="text-center text-success fw-bold">{att.presentDays}</td>
                      <td className="text-center text-danger fw-bold">{att.absentDays}</td>
                      <td className="text-center text-warning fw-bold">{att.lateDays}</td>
                      <td className="text-center">{att.halfDays}</td>
                      <td className="text-center">{att.workFromHome}</td>
                      <td>
                        <div className="d-flex align-items-center gap-2">
                          <ProgressBar
                            now={att.attendancePercentage}
                            className="flex-grow-1"
                            variant={
                              att.attendancePercentage >= 95
                                ? "success"
                                : att.attendancePercentage >= 85
                                ? "info"
                                : "warning"
                            }
                            style={{ height: "20px", minWidth: "40px" }}
                          />
                          <span className="fw-bold">{att.attendancePercentage}%</span>
                        </div>
                      </td>
                      <td>
                        <Badge
                          bg={
                            att.status === "Good"
                              ? "success"
                              : att.status === "Average"
                              ? "warning"
                              : "danger"
                          }
                        >
                          {att.status}
                        </Badge>
                      </td>
                      <td>
                        <CustomButton
                          variant="outline-primary"
                          size="sm"
                          onClick={() => setShowDetailModal(att)}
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
              <p>No attendance records found for selected filters</p>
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
            <Form.Label>Month</Form.Label>
            <Form.Select value={monthFilter} onChange={(e) => setMonthFilter(e.target.value)}>
              <option value="January 2026">January 2026</option>
              <option value="February 2026">February 2026</option>
              <option value="March 2026">March 2026</option>
              <option value="December 2025">December 2025</option>
            </Form.Select>
          </Form.Group>
          <Form.Group className="mb-3">
            <Form.Label>Status</Form.Label>
            <Form.Select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
              <option value="All">All</option>
              <option value="Good">Good</option>
              <option value="Average">Average</option>
              <option value="Poor">Poor</option>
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
      <Modal show={!!showDetailModal} onHide={() => setShowDetailModal(null)}>
        <Modal.Header closeButton>
          <Modal.Title>Attendance Details</Modal.Title>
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
                  <strong>Department:</strong>
                  <div>{showDetailModal.department}</div>
                </Col>
              </Row>
              <Row className="mb-3">
                <Col md={6}>
                  <strong>Month:</strong>
                  <div>{showDetailModal.month}</div>
                </Col>
                <Col md={6}>
                  <strong>Total Working Days:</strong>
                  <div className="fw-bold">{showDetailModal.totalDays}</div>
                </Col>
              </Row>
              <Row className="mb-3">
                <Col md={3}>
                  <strong>Present:</strong>
                  <div className="text-success fw-bold">{showDetailModal.presentDays}</div>
                </Col>
                <Col md={3}>
                  <strong>Absent:</strong>
                  <div className="text-danger fw-bold">{showDetailModal.absentDays}</div>
                </Col>
                <Col md={3}>
                  <strong>Late:</strong>
                  <div className="text-warning fw-bold">{showDetailModal.lateDays}</div>
                </Col>
                <Col md={3}>
                  <strong>Half Days:</strong>
                  <div className="fw-bold">{showDetailModal.halfDays}</div>
                </Col>
              </Row>
              <Row className="mb-3">
                <Col md={6}>
                  <strong>Work From Home:</strong>
                  <div className="fw-bold">{showDetailModal.workFromHome}</div>
                </Col>
                <Col md={6}>
                  <strong>Attendance %:</strong>
                  <div className="text-primary fw-bold">{showDetailModal.attendancePercentage}%</div>
                </Col>
              </Row>
              <Row>
                <Col md={12}>
                  <strong>Status:</strong>
                  <div>
                    <Badge
                      bg={
                        showDetailModal.status === "Good"
                          ? "success"
                          : showDetailModal.status === "Average"
                          ? "warning"
                          : "danger"
                      }
                    >
                      {showDetailModal.status}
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

export default AttendanceReport;
