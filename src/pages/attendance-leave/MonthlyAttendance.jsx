import React, { useState, useEffect } from "react";
import { Card, Row, Col, Table, Badge, Alert, Form, Button, Modal, ProgressBar } from "react-bootstrap";
import { useEmployee } from "../../context/hooks";
import CustomButton from "../../components/buttons/CustomButton";
import { BarChart3, Download, Eye } from "lucide-react";

function MonthlyAttendance() {
  const { employees } = useEmployee();

  const [monthlyRecords, setMonthlyRecords] = useState(() => {
    return (employees || []).map((emp, idx) => ({
      id: `month_${emp.id || emp.employeeId || idx}`,
      employeeId: emp.employeeId || emp.id,
      employeeName: `${emp.firstName || ""} ${emp.lastName || ""}`.trim() || emp.name,
      department: emp.department,
      month: "January 2026",
      totalDays: 22,
      presentDays: 18 + (idx % 5),
      absentDays: idx % 3,
      lateDays: idx % 2,
      halfDays: idx % 2,
      workFromHome: idx % 3,
      attendancePercentage: 75 + (idx % 25),
    }));
  });

  const [filteredRecords, setFilteredRecords] = useState(monthlyRecords);
  const [selectedMonth, setSelectedMonth] = useState("January 2026");
  const [selectedEmployee, setSelectedEmployee] = useState("All");
  const [showDetailModal, setShowDetailModal] = useState(null);

  useEffect(() => {
    let filtered = monthlyRecords.filter(r => r.month === selectedMonth);
    if (selectedEmployee !== "All") {
      filtered = filtered.filter(r => r.employeeId === selectedEmployee);
    }
    setFilteredRecords(filtered);
  }, [selectedMonth, selectedEmployee, monthlyRecords]);

  const getAttendanceBadge = (percentage) => {
    if (percentage >= 95) return <Badge bg="success">{percentage.toFixed(1)}%</Badge>;
    if (percentage >= 85) return <Badge bg="info">{percentage.toFixed(1)}%</Badge>;
    if (percentage >= 75) return <Badge bg="warning">{percentage.toFixed(1)}%</Badge>;
    return <Badge bg="danger">{percentage.toFixed(1)}%</Badge>;
  };

  const stats = {
    avgAttendance: filteredRecords.length > 0 
      ? (filteredRecords.reduce((sum, r) => sum + r.attendancePercentage, 0) / filteredRecords.length).toFixed(1)
      : 0,
    excellentCount: filteredRecords.filter(r => r.attendancePercentage >= 95).length,
    lowCount: filteredRecords.filter(r => r.attendancePercentage < 75).length,
  };

  const handleExportReport = () => {
    const csvContent = [
      ["Employee", "Month", "Present", "Absent", "Late", "Half Days", "Work From Home", "Attendance %"],
      ...filteredRecords.map(r => [
        r.employeeName,
        r.month,
        r.presentDays,
        r.absentDays,
        r.lateDays,
        r.halfDays,
        r.workFromHome,
        r.attendancePercentage.toFixed(1),
      ]),
    ]
      .map(row => row.join(","))
      .join("\n");

    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `monthly_attendance_${selectedMonth}.csv`;
    a.click();
  };

  return (
    <div style={{ padding: "20px", backgroundColor: "#f8f9fa", minHeight: "100vh" }}>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="text-primary fw-bold">
            <BarChart3 className="me-2" /> Monthly Attendance
          </h2>
          <p className="text-muted mb-0">View and analyze monthly attendance summary</p>
        </div>
        <CustomButton variant="outline-primary" onClick={handleExportReport}>
          <Download size={18} className="me-2" />
          Export Report
        </CustomButton>
      </div>

      <Row className="mb-4">
        <Col md={3}>
          <Card className="shadow-sm border-0">
            <Card.Body className="text-center">
              <h4 className="text-primary fw-bold">{stats.avgAttendance}%</h4>
              <p className="text-muted mb-0">Average Attendance</p>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="shadow-sm border-0">
            <Card.Body className="text-center">
              <h4 className="text-success fw-bold">{stats.excellentCount}</h4>
              <p className="text-muted mb-0">Excellent (95%+)</p>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="shadow-sm border-0">
            <Card.Body className="text-center">
              <h4 className="text-warning fw-bold">{filteredRecords.length}</h4>
              <p className="text-muted mb-0">Total Employees</p>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="shadow-sm border-0">
            <Card.Body className="text-center">
              <h4 className="text-danger fw-bold">{stats.lowCount}</h4>
              <p className="text-muted mb-0">Low Attendance</p>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      <Card className="shadow-sm border-0 mb-4">
        <Card.Body>
          <Row className="g-3">
            <Col md={4}>
              <Form.Group>
                <Form.Label>Month</Form.Label>
                <Form.Select
                  value={selectedMonth}
                  onChange={e => setSelectedMonth(e.target.value)}
                >
                  <option value="January 2026">January 2026</option>
                  <option value="February 2026">February 2026</option>
                  <option value="March 2026">March 2026</option>
                  <option value="April 2026">April 2026</option>
                </Form.Select>
              </Form.Group>
            </Col>
            <Col md={4}>
              <Form.Group>
                <Form.Label>Employee</Form.Label>
                <Form.Select
                  value={selectedEmployee}
                  onChange={e => setSelectedEmployee(e.target.value)}
                >
                  <option value="All">All Employees</option>
                  {monthlyRecords.map(r => (
                    <option key={r.employeeId} value={r.employeeId}>
                      {r.employeeName}
                    </option>
                  ))}
                </Form.Select>
              </Form.Group>
            </Col>
            <Col md={4} className="d-flex align-items-end">
              <CustomButton
                variant="outline-secondary"
                className="w-100"
                onClick={() => {
                  setSelectedMonth("January 2026");
                  setSelectedEmployee("All");
                }}
              >
                Reset
              </CustomButton>
            </Col>
          </Row>
        </Card.Body>
      </Card>

      <Card className="shadow-sm border-0">
        <Card.Header className="bg-white py-3">
          <h5 className="text-primary mb-0">Monthly Summary</h5>
        </Card.Header>
        <Card.Body className="p-0">
          <div className="table-responsive">
            <Table hover className="mb-0">
              <thead className="bg-light">
                <tr>
                  <th>Employee</th>
                  <th>Department</th>
                  <th>Present</th>
                  <th>Absent</th>
                  <th>Late</th>
                  <th>Half Days</th>
                  <th>WFH</th>
                  <th>Total Days</th>
                  <th>Attendance %</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredRecords.map(record => (
                  <tr key={record.id}>
                    <td className="fw-bold">{record.employeeName}</td>
                    <td>{record.department}</td>
                    <td>
                      <Badge bg="success">{record.presentDays}</Badge>
                    </td>
                    <td>
                      <Badge bg="danger">{record.absentDays}</Badge>
                    </td>
                    <td>
                      <Badge bg="warning" text="dark">
                        {record.lateDays}
                      </Badge>
                    </td>
                    <td>
                      <Badge bg="info">{record.halfDays}</Badge>
                    </td>
                    <td>
                      <Badge bg="primary">{record.workFromHome}</Badge>
                    </td>
                    <td>{record.totalDays}</td>
                    <td>{getAttendanceBadge(record.attendancePercentage)}</td>
                    <td>
                      <CustomButton
                        variant="outline-primary"
                        size="sm"
                        onClick={() => setShowDetailModal(record)}
                      >
                        <Eye size={14} />
                      </CustomButton>
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </div>
          {filteredRecords.length === 0 && (
            <Alert variant="info" className="m-3">
              No records found for the selected filters.
            </Alert>
          )}
        </Card.Body>
      </Card>

      <Modal show={!!showDetailModal} onHide={() => setShowDetailModal(null)}>
        <Modal.Header closeButton>
          <Modal.Title>Attendance Details</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {showDetailModal && (
            <div>
              <Row className="mb-3">
                <Col md={6}>
                  <h6 className="fw-bold">Employee Information</h6>
                  <div className="mb-2">
                    <strong>Name:</strong> {showDetailModal.employeeName}
                  </div>
                  <div className="mb-2">
                    <strong>Department:</strong> {showDetailModal.department}
                  </div>
                  <div className="mb-2">
                    <strong>Month:</strong> {showDetailModal.month}
                  </div>
                  <div className="mb-2">
                    <strong>Total Days:</strong> {showDetailModal.totalDays}
                  </div>
                </Col>
                <Col md={6}>
                  <h6 className="fw-bold">Attendance Breakdown</h6>
                  <div className="mb-2">
                    <strong>Present:</strong> <Badge bg="success">{showDetailModal.presentDays}</Badge>
                  </div>
                  <div className="mb-2">
                    <strong>Absent:</strong> <Badge bg="danger">{showDetailModal.absentDays}</Badge>
                  </div>
                  <div className="mb-2">
                    <strong>Late:</strong> <Badge bg="warning" text="dark">{showDetailModal.lateDays}</Badge>
                  </div>
                  <div className="mb-2">
                    <strong>WFH:</strong> <Badge bg="primary">{showDetailModal.workFromHome}</Badge>
                  </div>
                </Col>
              </Row>
              <Row className="mb-3">
                <Col md={12}>
                  <strong>Attendance Percentage:</strong>
                  <div className="mt-2">
                    <ProgressBar
                      now={showDetailModal.attendancePercentage}
                      label={`${showDetailModal.attendancePercentage.toFixed(1)}%`}
                      variant={
                        showDetailModal.attendancePercentage >= 95
                          ? "success"
                          : showDetailModal.attendancePercentage >= 85
                          ? "info"
                          : "warning"
                      }
                    />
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

export default MonthlyAttendance;
