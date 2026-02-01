import React, { useState, useEffect } from "react";
import { Card, Row, Col, Table, Badge, Alert, Form, Button, Modal } from "react-bootstrap";
import { useEmployee } from "../../context/hooks";
import CustomButton from "../../components/buttons/CustomButton";
import { CheckCircle, XCircle, Clock, Eye, Download } from "lucide-react";

function ApproveRejectLeave() {
  const { employees } = useEmployee();

  const leaveTypes = ["Vacation Leave", "Sick Leave", "Casual Leave", "Maternity Leave"];
  
  const [pendingLeaves, setPendingLeaves] = useState(() => {
    return (employees || []).slice(0, 3).map((emp, idx) => ({
      id: `approv_${emp.id || emp.employeeId || idx}`,
      employeeId: emp.employeeId || emp.id,
      employeeName: `${emp.firstName || ""} ${emp.lastName || ""}`.trim() || emp.name,
      leaveType: leaveTypes[idx % leaveTypes.length],
      startDate: `2026-02-${(idx + 1) * 5}`,
      endDate: `2026-02-${(idx + 1) * 5 + 3}`,
      days: (idx % 6) + 1,
      reason: ["Planning family vacation", "Medical treatment", "Personal work"][idx % 3],
      status: "Pending",
      submittedDate: `2026-01-${(idx + 20) % 28}`,
      department: emp.department,
      requestedBy: `${emp.firstName || ""} ${emp.lastName || ""}`.trim() || emp.name,
    }));
  });

  const [allLeaves, setAllLeaves] = useState(() => {
    const emps = employees || [];
    return [
      ...emps.slice(0, 3).map((emp, idx) => ({
        id: `approv_${emp.id || emp.employeeId || idx}`,
        employeeId: emp.employeeId || emp.id,
        employeeName: `${emp.firstName || ""} ${emp.lastName || ""}`.trim() || emp.name,
        leaveType: leaveTypes[idx % leaveTypes.length],
        startDate: `2026-02-${(idx + 1) * 5}`,
        endDate: `2026-02-${(idx + 1) * 5 + 3}`,
        days: (idx % 6) + 1,
        reason: ["Planning family vacation", "Medical treatment", "Personal work"][idx % 3],
        status: "Pending",
        submittedDate: `2026-01-${(idx + 20) % 28}`,
        department: emp.department,
        requestedBy: `${emp.firstName || ""} ${emp.lastName || ""}`.trim() || emp.name,
      })),
      ...emps.slice(3, 5).map((emp, idx) => ({
        id: `approv_appr_${emp.id || emp.employeeId || idx}`,
        employeeId: emp.employeeId || emp.id,
        employeeName: `${emp.firstName || ""} ${emp.lastName || ""}`.trim() || emp.name,
        leaveType: leaveTypes[(idx + 2) % leaveTypes.length],
        startDate: `2026-01-${(idx + 10) * 2}`,
        endDate: `2026-01-${(idx + 10) * 2 + 2}`,
        days: (idx % 4) + 1,
        reason: ["Holiday trip", "Medical emergency"][idx % 2],
        status: idx % 2 === 0 ? "Approved" : "Rejected",
        submittedDate: `2026-01-${(idx + 5) * 2}`,
        approvedDate: `2026-01-${(idx + 7) * 2}`,
        approvedBy: "HR Manager",
        rejectionReason: idx % 2 === 1 ? "Already on leave" : null,
        department: emp.department,
        requestedBy: `${emp.firstName || ""} ${emp.lastName || ""}`.trim() || emp.name,
      })),
    ];
  });

  const [statusFilter, setStatusFilter] = useState("Pending");
  const [departmentFilter, setDepartmentFilter] = useState("All");
  const [showDetailModal, setShowDetailModal] = useState(null);
  const [showActionModal, setShowActionModal] = useState(null);
  const [actionType, setActionType] = useState(null);
  const [actionReason, setActionReason] = useState("");

  const handleApprove = (leave) => {
    setShowActionModal(leave);
    setActionType("approve");
  };

  const handleReject = (leave) => {
    setShowActionModal(leave);
    setActionType("reject");
  };

  const confirmAction = () => {
    if (!showActionModal) return;

    const updatedLeave = {
      ...showActionModal,
      status: actionType === "approve" ? "Approved" : "Rejected",
      [actionType === "approve" ? "approvedDate" : "rejectedDate"]: new Date().toISOString().split("T")[0],
      [actionType === "approve" ? "approvedBy" : "rejectionReason"]: actionType === "approve" ? "Manager" : actionReason,
    };

    setAllLeaves(allLeaves.map((l) => (l.id === showActionModal.id ? updatedLeave : l)));
    setPendingLeaves(pendingLeaves.filter((l) => l.id !== showActionModal.id));
    setShowActionModal(null);
    setActionReason("");
    alert(`Leave ${actionType === "approve" ? "approved" : "rejected"} successfully!`);
  };

  const filteredLeaves = statusFilter === "Pending" 
    ? pendingLeaves
    : allLeaves.filter((l) => l.status === statusFilter);

  const departmentFiltered = departmentFilter === "All" 
    ? filteredLeaves 
    : filteredLeaves.filter((l) => l.department === departmentFilter);

  const stats = {
    pending: pendingLeaves.length,
    approved: allLeaves.filter((l) => l.status === "Approved").length,
    rejected: allLeaves.filter((l) => l.status === "Rejected").length,
    totalDays: allLeaves
      .filter((l) => l.status === "Approved")
      .reduce((sum, l) => sum + l.days, 0),
  };

  const departments = ["All", ...new Set(allLeaves.map((l) => l.department))];

  return (
    <div style={{ padding: "20px", backgroundColor: "#f8f9fa", minHeight: "100vh" }}>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="text-primary fw-bold">
            <Clock className="me-2" /> Approve/Reject Leave
          </h2>
          <p className="text-muted mb-0">Review and manage leave requests</p>
        </div>
      </div>

      {/* Statistics */}
      <Row className="mb-4">
        <Col md={3}>
          <Card className="shadow-sm border-0">
            <Card.Body className="text-center">
              <h4 className="text-warning fw-bold">{stats.pending}</h4>
              <p className="text-muted mb-0">Pending Requests</p>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="shadow-sm border-0">
            <Card.Body className="text-center">
              <h4 className="text-success fw-bold">{stats.approved}</h4>
              <p className="text-muted mb-0">Approved Leaves</p>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="shadow-sm border-0">
            <Card.Body className="text-center">
              <h4 className="text-danger fw-bold">{stats.rejected}</h4>
              <p className="text-muted mb-0">Rejected Leaves</p>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="shadow-sm border-0">
            <Card.Body className="text-center">
              <h4 className="text-info fw-bold">{stats.totalDays}</h4>
              <p className="text-muted mb-0">Total Days Approved</p>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Filters */}
      <Card className="shadow-sm border-0 mb-4">
        <Card.Body>
          <Row className="g-3">
            <Col md={6}>
              <Form.Group>
                <Form.Label>Status</Form.Label>
                <Form.Select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
                  <option value="Pending">Pending</option>
                  <option value="Approved">Approved</option>
                  <option value="Rejected">Rejected</option>
                  <option value="All">All</option>
                </Form.Select>
              </Form.Group>
            </Col>
            <Col md={6}>
              <Form.Group>
                <Form.Label>Department</Form.Label>
                <Form.Select value={departmentFilter} onChange={(e) => setDepartmentFilter(e.target.value)}>
                  {departments.map((dept) => (
                    <option key={dept} value={dept}>
                      {dept}
                    </option>
                  ))}
                </Form.Select>
              </Form.Group>
            </Col>
          </Row>
        </Card.Body>
      </Card>

      {/* Leave Requests Table */}
      <Card className="shadow-sm border-0">
        <Card.Header className="bg-white py-3">
          <h5 className="text-primary mb-0">
            {statusFilter === "Pending" ? "Pending Leave Requests" : `${statusFilter} Leave Requests`}
          </h5>
        </Card.Header>
        <Card.Body className="p-0">
          <div className="table-responsive">
            <Table hover className="mb-0">
              <thead className="bg-light">
                <tr>
                  <th>Employee</th>
                  <th>Leave Type</th>
                  <th>Duration</th>
                  <th>Days</th>
                  <th>Department</th>
                  <th>Submitted</th>
                  <th>Status</th>
                  {statusFilter === "Pending" && <th>Actions</th>}
                  <th>Details</th>
                </tr>
              </thead>
              <tbody>
                {departmentFiltered.map((leave) => (
                  <tr key={leave.id}>
                    <td className="fw-bold">{leave.employeeName}</td>
                    <td>
                      <Badge bg="info">{leave.leaveType}</Badge>
                    </td>
                    <td>
                      {leave.startDate} to {leave.endDate}
                    </td>
                    <td className="text-center">{leave.days} days</td>
                    <td>{leave.department}</td>
                    <td>{leave.submittedDate}</td>
                    <td>
                      <Badge
                        bg={
                          leave.status === "Pending"
                            ? "warning"
                            : leave.status === "Approved"
                            ? "success"
                            : "danger"
                        }
                      >
                        {leave.status}
                      </Badge>
                    </td>
                    {statusFilter === "Pending" && (
                      <td>
                        <div className="d-flex gap-2">
                          <CustomButton
                            variant="success"
                            size="sm"
                            onClick={() => handleApprove(leave)}
                          >
                            <CheckCircle size={14} />
                          </CustomButton>
                          <CustomButton
                            variant="danger"
                            size="sm"
                            onClick={() => handleReject(leave)}
                          >
                            <XCircle size={14} />
                          </CustomButton>
                        </div>
                      </td>
                    )}
                    <td>
                      <CustomButton
                        variant="outline-primary"
                        size="sm"
                        onClick={() => setShowDetailModal(leave)}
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

      {/* Detail Modal */}
      <Modal show={!!showDetailModal} onHide={() => setShowDetailModal(null)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>Leave Request Details</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {showDetailModal && (
            <div>
              <Row className="mb-3">
                <Col md={6}>
                  <strong>Employee Name:</strong>
                  <div>{showDetailModal.employeeName}</div>
                </Col>
                <Col md={6}>
                  <strong>Department:</strong>
                  <div>{showDetailModal.department}</div>
                </Col>
              </Row>
              <Row className="mb-3">
                <Col md={6}>
                  <strong>Leave Type:</strong>
                  <div>
                    <Badge bg="info">{showDetailModal.leaveType}</Badge>
                  </div>
                </Col>
                <Col md={6}>
                  <strong>Status:</strong>
                  <div>
                    <Badge
                      bg={
                        showDetailModal.status === "Pending"
                          ? "warning"
                          : showDetailModal.status === "Approved"
                          ? "success"
                          : "danger"
                      }
                    >
                      {showDetailModal.status}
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
                  <strong>Total Days:</strong>
                  <div className="fw-bold">{showDetailModal.days} days</div>
                </Col>
                <Col md={6}>
                  <strong>Submitted Date:</strong>
                  <div>{showDetailModal.submittedDate}</div>
                </Col>
              </Row>
              <Row className="mb-3">
                <Col md={12}>
                  <strong>Reason:</strong>
                  <div>{showDetailModal.reason}</div>
                </Col>
              </Row>
              {showDetailModal.status === "Approved" && (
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
              )}
              {showDetailModal.status === "Rejected" && (
                <Row className="mb-3">
                  <Col md={6}>
                    <strong>Rejected Date:</strong>
                    <div>{showDetailModal.rejectedDate}</div>
                  </Col>
                  <Col md={6}>
                    <strong>Rejection Reason:</strong>
                    <div>{showDetailModal.rejectionReason}</div>
                  </Col>
                </Row>
              )}
            </div>
          )}
        </Modal.Body>
      </Modal>

      {/* Action Modal (Approve/Reject) */}
      <Modal show={!!showActionModal} onHide={() => setShowActionModal(null)}>
        <Modal.Header closeButton>
          <Modal.Title>
            {actionType === "approve" ? "Approve Leave" : "Reject Leave"}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {showActionModal && (
            <div>
              <Alert variant={actionType === "approve" ? "success" : "danger"}>
                {actionType === "approve"
                  ? `Approve leave for ${showActionModal.employeeName} from ${showActionModal.startDate} to ${showActionModal.endDate}`
                  : `Reject leave for ${showActionModal.employeeName}`}
              </Alert>
              {actionType === "reject" && (
                <Form.Group className="mb-3">
                  <Form.Label>Rejection Reason *</Form.Label>
                  <Form.Control
                    as="textarea"
                    rows={3}
                    placeholder="Enter reason for rejection"
                    value={actionReason}
                    onChange={(e) => setActionReason(e.target.value)}
                  />
                </Form.Group>
              )}
            </div>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowActionModal(null)}>
            Cancel
          </Button>
          <Button
            variant={actionType === "approve" ? "success" : "danger"}
            onClick={confirmAction}
          >
            {actionType === "approve" ? "Approve" : "Reject"}
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
}

export default ApproveRejectLeave;
