import React, { useState } from "react";
import { Card, Row, Col, Table, Badge, Form, Button, Modal, ProgressBar } from "react-bootstrap";
import { useEmployee } from "../../context/hooks";
import CustomButton from "../../components/buttons/CustomButton";
import { History, Download, Eye } from "lucide-react";

function LeaveHistory() {
  const { employees } = useEmployee();
  
  const [leaveHistory] = useState(() => {
    const leaveTypes = ["Vacation Leave", "Sick Leave", "Casual Leave", "Maternity Leave"];
    return (employees || []).map((emp, empIdx) => 
      Array.from({ length: 2 }).map((_, histIdx) => ({
        id: `hist_${emp.id || emp.employeeId || empIdx}_${histIdx}`,
        employeeId: emp.employeeId || emp.id,
        employeeName: `${emp.firstName || ""} ${emp.lastName || ""}`.trim() || emp.name,
        leaveType: leaveTypes[(empIdx + histIdx) % leaveTypes.length],
        startDate: `2026-${String((histIdx + 1) % 12 + 1).padStart(2, '0')}-${String((empIdx * 5 + 1) % 28 + 1).padStart(2, '0')}`,
        endDate: `2026-${String((histIdx + 1) % 12 + 1).padStart(2, '0')}-${String((empIdx * 5 + 4) % 28 + 1).padStart(2, '0')}`,
        days: (empIdx + histIdx) % 6 + 1,
        reason: ["Family vacation", "Medical checkup", "Personal work"][histIdx % 3],
        status: "Approved",
        approvedDate: `2026-${String((histIdx) % 12 + 1).padStart(2, '0')}-${(empIdx * 2 + 5) % 28 + 1}`,
        approvedBy: "HR Manager",
        year: 2026,
        month: ["January", "February", "March", "April", "May", "June"][histIdx % 6],
      }))
    ).flat();
  });

  const [employeeFilter, setEmployeeFilter] = useState("All");
  const [yearFilter, setYearFilter] = useState("2026");
  const [leaveTypeFilter, setLeaveTypeFilter] = useState("All");
  const [showDetailModal, setShowDetailModal] = useState(null);

  const filteredHistory = leaveHistory.filter((record) => {
    const matchEmployee = employeeFilter === "All" || record.employeeName === employeeFilter;
    const matchYear = record.year.toString() === yearFilter;
    const matchType = leaveTypeFilter === "All" || record.leaveType === leaveTypeFilter;
    return matchEmployee && matchYear && matchType;
  });

  const employeeFilterOptions = ["All", ...new Set(leaveHistory.map((r) => r.employeeName))];
  const leaveTypeFilterOptions = ["All", ...new Set(leaveHistory.map((r) => r.leaveType))];
  const years = [...new Set(leaveHistory.map((r) => r.year))].sort().reverse();

  const stats = {
    totalRecords: filteredHistory.length,
    totalDays: filteredHistory.reduce((sum, r) => sum + r.days, 0),
    byType: leaveTypeFilterOptions.filter((t) => t !== "All").map((type) => ({
      type,
      count: filteredHistory.filter((r) => r.leaveType === type).length,
      days: filteredHistory.filter((r) => r.leaveType === type).reduce((sum, r) => sum + r.days, 0),
    })),
  };

  const leaveTypeColors = {
    "Vacation Leave": "success",
    "Sick Leave": "danger",
    "Casual Leave": "primary",
    "Maternity Leave": "info",
    "Unpaid Leave": "warning",
  };

  const handleExport = () => {
    const csvContent = [
      ["Employee Name", "Leave Type", "Start Date", "End Date", "Days", "Reason", "Status", "Approved By"],
      ...filteredHistory.map((r) => [
        r.employeeName,
        r.leaveType,
        r.startDate,
        r.endDate,
        r.days,
        r.reason,
        r.status,
        r.approvedBy,
      ]),
    ]
      .map((e) => e.join(","))
      .join("\n");

    const link = document.createElement("a");
    link.href = "data:text/csv;charset=utf-8," + encodeURIComponent(csvContent);
    link.download = `leave_history_${yearFilter}.csv`;
    link.click();
  };

  return (
    <div style={{ padding: "20px", backgroundColor: "#f8f9fa", minHeight: "100vh" }}>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="text-primary fw-bold">
            <History className="me-2" /> Leave History
          </h2>
          <p className="text-muted mb-0">View historical leave records</p>
        </div>
        <CustomButton variant="primary" onClick={handleExport}>
          <Download size={18} className="me-2" />
          Export CSV
        </CustomButton>
      </div>

      {/* Statistics */}
      <Row className="mb-4">
        <Col md={3}>
          <Card className="shadow-sm border-0">
            <Card.Body className="text-center">
              <h4 className="text-primary fw-bold">{stats.totalRecords}</h4>
              <p className="text-muted mb-0">Total Leave Records</p>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="shadow-sm border-0">
            <Card.Body className="text-center">
              <h4 className="text-info fw-bold">{stats.totalDays}</h4>
              <p className="text-muted mb-0">Total Days Taken</p>
            </Card.Body>
          </Card>
        </Col>
        <Col md={6}>
          <Card className="shadow-sm border-0">
            <Card.Body>
              <h6 className="text-primary fw-bold mb-3">Leave Breakdown</h6>
              {stats.byType.map((item) => (
                <div key={item.type} className="mb-2">
                  <div className="d-flex justify-content-between mb-1">
                    <small className="fw-bold">{item.type}</small>
                    <small>{item.count} records ({item.days} days)</small>
                  </div>
                  <ProgressBar
                    now={(item.days / stats.totalDays) * 100 || 0}
                    className="mb-2"
                    variant={leaveTypeColors[item.type] || "primary"}
                  />
                </div>
              ))}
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
                <Form.Label>Employee</Form.Label>
                <Form.Select
                  value={employeeFilter}
                  onChange={(e) => setEmployeeFilter(e.target.value)}
                >
                  {employeeFilterOptions.map((emp) => (
                    <option key={emp} value={emp}>
                      {emp}
                    </option>
                  ))}
                </Form.Select>
              </Form.Group>
            </Col>
            <Col md={4}>
              <Form.Group>
                <Form.Label>Year</Form.Label>
                <Form.Select value={yearFilter} onChange={(e) => setYearFilter(e.target.value)}>
                  {years.map((year) => (
                    <option key={year} value={year}>
                      {year}
                    </option>
                  ))}
                </Form.Select>
              </Form.Group>
            </Col>
            <Col md={4}>
              <Form.Group>
                <Form.Label>Leave Type</Form.Label>
                <Form.Select
                  value={leaveTypeFilter}
                  onChange={(e) => setLeaveTypeFilter(e.target.value)}
                >
                  {leaveTypeFilterOptions.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </Form.Select>
              </Form.Group>
            </Col>
          </Row>
        </Card.Body>
      </Card>

      {/* History Table */}
      <Card className="shadow-sm border-0">
        <Card.Header className="bg-white py-3">
          <h5 className="text-primary mb-0">Leave Records</h5>
        </Card.Header>
        <Card.Body className="p-0">
          {filteredHistory.length > 0 ? (
            <div className="table-responsive">
              <Table hover className="mb-0">
                <thead className="bg-light">
                  <tr>
                    <th>Employee</th>
                    <th>Leave Type</th>
                    <th>Start Date</th>
                    <th>End Date</th>
                    <th>Days</th>
                    <th>Approved Date</th>
                    <th>Approved By</th>
                    <th>Status</th>
                    <th>Details</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredHistory.map((record) => (
                    <tr key={record.id}>
                      <td className="fw-bold">{record.employeeName}</td>
                      <td>
                        <Badge bg={leaveTypeColors[record.leaveType] || "primary"}>
                          {record.leaveType}
                        </Badge>
                      </td>
                      <td>{record.startDate}</td>
                      <td>{record.endDate}</td>
                      <td className="text-center fw-bold">{record.days} days</td>
                      <td>{record.approvedDate}</td>
                      <td>{record.approvedBy}</td>
                      <td>
                        <Badge bg="success">{record.status}</Badge>
                      </td>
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
          ) : (
            <div className="p-4 text-center text-muted">
              <p>No leave records found for selected filters</p>
            </div>
          )}
        </Card.Body>
      </Card>

      {/* Detail Modal */}
      <Modal show={!!showDetailModal} onHide={() => setShowDetailModal(null)}>
        <Modal.Header closeButton>
          <Modal.Title>Leave Record Details</Modal.Title>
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
                  <strong>Leave Type:</strong>
                  <div>
                    <Badge bg={leaveTypeColors[showDetailModal.leaveType] || "primary"}>
                      {showDetailModal.leaveType}
                    </Badge>
                  </div>
                </Col>
              </Row>
              <Row className="mb-3">
                <Col md={6}>
                  <strong>Start Date:</strong>
                  <div>{showDetailModal.startDate}</div>
                </Col>
                <Col md={6}>
                  <strong>End Date:</strong>
                  <div>{showDetailModal.endDate}</div>
                </Col>
              </Row>
              <Row className="mb-3">
                <Col md={6}>
                  <strong>Days:</strong>
                  <div className="fw-bold">{showDetailModal.days} days</div>
                </Col>
                <Col md={6}>
                  <strong>Month-Year:</strong>
                  <div>{showDetailModal.month} {showDetailModal.year}</div>
                </Col>
              </Row>
              <Row className="mb-3">
                <Col md={12}>
                  <strong>Reason:</strong>
                  <div>{showDetailModal.reason}</div>
                </Col>
              </Row>
              <Row className="mb-3">
                <Col md={6}>
                  <strong>Approved Date:</strong>
                  <div>{showDetailModal.approvedDate}</div>
                </Col>
                <Col md={6}>
                  <strong>Approved By:</strong>
                  <div>{showDetailModal.approvedBy}</div>
                </Col>
              </Row>
              <Row>
                <Col md={12}>
                  <strong>Status:</strong>
                  <div>
                    <Badge bg="success">{showDetailModal.status}</Badge>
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

export default LeaveHistory;
