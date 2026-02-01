import React, { useState, useEffect } from "react";
import { Card, Row, Col, Table, Badge, Alert, Form, Button, Modal } from "react-bootstrap";
import { useEmployee } from "../../context/hooks";
import { useAuth } from "../../context/hooks";
import CustomButton from "../../components/buttons/CustomButton";
import {
  Calendar,
  CheckCircle,
  Clock,
  AlertCircle,
  Plus,
  Edit,
  Trash2,
  Eye,
  CheckCircle2,
  XCircle,
} from "lucide-react";

function LeaveRequests() {
  const { employees } = useEmployee();
  const { showToast } = useAuth();

  const [leaveRequests, setLeaveRequests] = useState(() => {
    const leaveTypes = ["Sick Leave", "Vacation", "Casual Leave", "Maternity Leave"];
    return (employees || []).map((emp, idx) => ({
      id: `leave_${emp.id || emp.employeeId || idx}`,
      employeeId: emp.employeeId || emp.id,
      employeeName: `${emp.firstName || ""} ${emp.lastName || ""}`.trim() || emp.name,
      leaveType: leaveTypes[idx % leaveTypes.length],
      startDate: `2026-02-${(idx % 20) + 1}`,
      endDate: `2026-02-${(idx % 20) + 4}`,
      days: (idx % 10) + 1,
      reason: ["Medical appointment", "Annual vacation", "Personal work", "Family event"][idx % 4],
      status: ["Pending", "Approved", "Rejected"][idx % 3],
      approver: "Manager",
      submittedDate: `2026-01-${(idx % 28) + 1}`,
      approvedDate: idx % 3 !== 2 ? `2026-01-${(idx % 25) + 3}` : null,
    }));
  });

  const [statusFilter, setStatusFilter] = useState("All");
  const [leaveTypeFilter, setLeaveTypeFilter] = useState("All");
  const [employeeFilter, setEmployeeFilter] = useState("All");
  const [filteredRequests, setFilteredRequests] = useState(leaveRequests);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(null);
  const [showActionModal, setShowActionModal] = useState(null);
  const [actionRemark, setActionRemark] = useState("");
  const [formData, setFormData] = useState({});

  useEffect(() => {
    let filtered = leaveRequests;

    if (statusFilter !== "All") {
      filtered = filtered.filter((r) => r.status === statusFilter);
    }
    if (leaveTypeFilter !== "All") {
      filtered = filtered.filter((r) => r.leaveType === leaveTypeFilter);
    }
    if (employeeFilter !== "All") {
      filtered = filtered.filter((r) => r.employeeId === employeeFilter);
    }

    setFilteredRequests(filtered);
  }, [statusFilter, leaveTypeFilter, employeeFilter, leaveRequests]);

  const getStatusBadge = (status) => {
    const variants = {
      Pending: "warning",
      Approved: "success",
      Rejected: "danger",
      Cancelled: "secondary",
    };
    return <Badge bg={variants[status] || "secondary"}>{status}</Badge>;
  };

  const getLeaveTypeBadge = (type) => {
    const variants = {
      "Sick Leave": "danger",
      Vacation: "primary",
      "Casual Leave": "info",
      "Maternity Leave": "success",
      "Unpaid Leave": "warning",
    };
    return <Badge bg={variants[type] || "secondary"}>{type}</Badge>;
  };

  const stats = {
    total: leaveRequests.length,
    pending: leaveRequests.filter((r) => r.status === "Pending").length,
    approved: leaveRequests.filter((r) => r.status === "Approved").length,
    rejected: leaveRequests.filter((r) => r.status === "Rejected").length,
  };

  const handleAddRequest = (e) => {
    e.preventDefault();
    if (!formData.employeeId || !formData.leaveType || !formData.startDate || !formData.endDate) {
      showToast("Please fill all required fields", "warning");
      try { window.dispatchEvent(new CustomEvent('app:addNotification',{ detail: { title: 'Leave', body: 'Please fill all required fields', type: 'warning' } })); } catch(e){console.error(e)}
      return;
    }

    const start = new Date(formData.startDate);
    const end = new Date(formData.endDate);
    const days = Math.ceil((end - start) / (1000 * 60 * 60 * 24)) + 1;

    const newRequest = {
      id: `req_${Date.now()}`,
      employeeId: formData.employeeId,
      employeeName: formData.employeeName,
      leaveType: formData.leaveType,
      startDate: formData.startDate,
      endDate: formData.endDate,
      days: days,
      reason: formData.reason,
      status: "Pending",
      approver: "Manager",
      submittedDate: new Date().toISOString().split("T")[0],
    };

    setLeaveRequests([...leaveRequests, newRequest]);
    setShowAddModal(false);
    setFormData({});
    showToast("Leave request submitted successfully", "success");
    try { window.dispatchEvent(new CustomEvent('app:addNotification',{ detail: { title: 'Leave', body: 'Leave request submitted successfully', type: 'success' } })); } catch(e){console.error(e)}
  };

  const handleApprove = (requestId) => {
    const updated = leaveRequests.map((r) =>
      r.id === requestId
        ? { ...r, status: "Approved", approvedDate: new Date().toISOString().split("T")[0] }
        : r
    );
    setLeaveRequests(updated);
    setShowActionModal(null);
    setActionRemark("");
    showToast("Leave request approved", "success");
    try { window.dispatchEvent(new CustomEvent('app:addNotification',{ detail: { title: 'Leave', body: 'Leave request approved', type: 'success' } })); } catch(e){console.error(e)}
  };

  const handleReject = (requestId) => {
    const updated = leaveRequests.map((r) =>
      r.id === requestId
        ? { ...r, status: "Rejected", rejectionReason: actionRemark, rejectedDate: new Date().toISOString().split("T")[0] }
        : r
    );
    setLeaveRequests(updated);
    setShowActionModal(null);
    setActionRemark("");
    showToast("Leave request rejected", "success");
    try { window.dispatchEvent(new CustomEvent('app:addNotification',{ detail: { title: 'Leave', body: 'Leave request rejected', type: 'success' } })); } catch(e){console.error(e)}
  };

  const handleDelete = (requestId) => {
    if (window.confirm("Are you sure you want to delete this request?")) {
      setLeaveRequests(leaveRequests.filter((r) => r.id !== requestId));
      showToast("Leave request deleted", "success");
      try { window.dispatchEvent(new CustomEvent('app:addNotification',{ detail: { title: 'Leave', body: 'Leave request deleted', type: 'success' } })); } catch(e){console.error(e)}
    }
  };

  return (
    <div style={{ padding: "20px", backgroundColor: "#f8f9fa", minHeight: "100vh" }}>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="text-primary fw-bold">
            <Calendar className="me-2" /> Leave Requests
          </h2>
          <p className="text-muted mb-0">Manage employee leave requests</p>
        </div>
        <CustomButton
          variant="primary"
          onClick={() => {
            setFormData({});
            setShowAddModal(true);
          }}
        >
          <Plus size={18} className="me-2" />
          New Request
        </CustomButton>
      </div>

      {/* Statistics */}
      <Row className="mb-4">
        <Col md={3}>
          <Card className="shadow-sm border-0">
            <Card.Body className="text-center">
              <h4 className="text-primary fw-bold">{stats.total}</h4>
              <p className="text-muted mb-0">Total Requests</p>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="shadow-sm border-0">
            <Card.Body className="text-center">
              <h4 className="text-warning fw-bold">{stats.pending}</h4>
              <p className="text-muted mb-0">Pending</p>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="shadow-sm border-0">
            <Card.Body className="text-center">
              <h4 className="text-success fw-bold">{stats.approved}</h4>
              <p className="text-muted mb-0">Approved</p>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="shadow-sm border-0">
            <Card.Body className="text-center">
              <h4 className="text-danger fw-bold">{stats.rejected}</h4>
              <p className="text-muted mb-0">Rejected</p>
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
                <Form.Label>Status</Form.Label>
                <Form.Select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                >
                  <option value="All">All Status</option>
                  <option value="Pending">Pending</option>
                  <option value="Approved">Approved</option>
                  <option value="Rejected">Rejected</option>
                </Form.Select>
              </Form.Group>
            </Col>
            <Col md={3}>
              <Form.Group>
                <Form.Label>Leave Type</Form.Label>
                <Form.Select
                  value={leaveTypeFilter}
                  onChange={(e) => setLeaveTypeFilter(e.target.value)}
                >
                  <option value="All">All Types</option>
                  <option value="Sick Leave">Sick Leave</option>
                  <option value="Vacation">Vacation</option>
                  <option value="Casual Leave">Casual Leave</option>
                  <option value="Maternity Leave">Maternity Leave</option>
                </Form.Select>
              </Form.Group>
            </Col>
            <Col md={3}>
              <Form.Group>
                <Form.Label>Employee</Form.Label>
                <Form.Select
                  value={employeeFilter}
                  onChange={(e) => setEmployeeFilter(e.target.value)}
                >
                  <option value="All">All Employees</option>
                  {employees?.map((emp) => (
                    <option key={emp.employeeId} value={emp.employeeId}>
                      {emp.fullName}
                    </option>
                  ))}
                </Form.Select>
              </Form.Group>
            </Col>
            <Col md={3} className="d-flex align-items-end">
              <CustomButton
                variant="outline-secondary"
                className="w-100"
                onClick={() => {
                  setStatusFilter("All");
                  setLeaveTypeFilter("All");
                  setEmployeeFilter("All");
                }}
              >
                Reset
              </CustomButton>
            </Col>
          </Row>
        </Card.Body>
      </Card>

      {/* Requests Table */}
      <Card className="shadow-sm border-0">
        <Card.Header className="bg-white py-3">
          <h5 className="text-primary mb-0">Leave Requests</h5>
        </Card.Header>
        <Card.Body className="p-0">
          <div className="table-responsive">
            <Table hover className="mb-0">
              <thead className="bg-light">
                <tr>
                  <th>Employee</th>
                  <th>Leave Type</th>
                  <th>From Date</th>
                  <th>To Date</th>
                  <th>Days</th>
                  <th>Status</th>
                  <th>Submitted</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredRequests.map((request) => (
                  <tr key={request.id}>
                    <td className="fw-bold">{request.employeeName}</td>
                    <td>{getLeaveTypeBadge(request.leaveType)}</td>
                    <td>{new Date(request.startDate).toLocaleDateString()}</td>
                    <td>{new Date(request.endDate).toLocaleDateString()}</td>
                    <td>
                      <Badge bg="light" text="dark">
                        {request.days} days
                      </Badge>
                    </td>
                    <td>{getStatusBadge(request.status)}</td>
                    <td>{new Date(request.submittedDate).toLocaleDateString()}</td>
                    <td>
                      <div className="d-flex gap-2">
                        <CustomButton
                          variant="outline-primary"
                          size="sm"
                          onClick={() => setShowDetailModal(request)}
                        >
                          <Eye size={14} />
                        </CustomButton>
                        {request.status === "Pending" && (
                          <>
                            <CustomButton
                              variant="outline-success"
                              size="sm"
                              onClick={() => handleApprove(request.id)}
                            >
                              <CheckCircle2 size={14} />
                            </CustomButton>
                            <CustomButton
                              variant="outline-danger"
                              size="sm"
                              onClick={() => setShowActionModal(request)}
                            >
                              <XCircle size={14} />
                            </CustomButton>
                          </>
                        )}
                        <CustomButton
                          variant="outline-danger"
                          size="sm"
                          onClick={() => handleDelete(request.id)}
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
          {filteredRequests.length === 0 && (
            <Alert variant="info" className="m-3">
              No leave requests found for the selected filters.
            </Alert>
          )}
        </Card.Body>
      </Card>

      {/* Add Request Modal */}
      <Modal show={showAddModal} onHide={() => setShowAddModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Submit Leave Request</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form>
            <Form.Group className="mb-3">
              <Form.Label>Employee *</Form.Label>
              <Form.Select
                value={formData.employeeId || ""}
                onChange={(e) => {
                  const emp = employees.find((e) => e.employeeId === e.target.value);
                  setFormData({
                    ...formData,
                    employeeId: e.target.value,
                    employeeName: emp?.fullName,
                  });
                }}
              >
                <option value="">Select Employee</option>
                {employees?.map((emp) => (
                  <option key={emp.employeeId} value={emp.employeeId}>
                    {emp.fullName}
                  </option>
                ))}
              </Form.Select>
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Leave Type *</Form.Label>
              <Form.Select
                value={formData.leaveType || ""}
                onChange={(e) => setFormData({ ...formData, leaveType: e.target.value })}
              >
                <option value="">Select Leave Type</option>
                <option value="Sick Leave">Sick Leave</option>
                <option value="Vacation">Vacation</option>
                <option value="Casual Leave">Casual Leave</option>
                <option value="Maternity Leave">Maternity Leave</option>
                <option value="Unpaid Leave">Unpaid Leave</option>
              </Form.Select>
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Start Date *</Form.Label>
              <Form.Control
                type="date"
                value={formData.startDate || ""}
                onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>End Date *</Form.Label>
              <Form.Control
                type="date"
                value={formData.endDate || ""}
                onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Reason</Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                value={formData.reason || ""}
                onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
                placeholder="Enter reason for leave..."
              />
            </Form.Group>
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowAddModal(false)}>
            Cancel
          </Button>
          <Button variant="primary" onClick={handleAddRequest}>
            Submit Request
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Detail Modal */}
      <Modal show={!!showDetailModal} onHide={() => setShowDetailModal(null)}>
        <Modal.Header closeButton>
          <Modal.Title>Leave Request Details</Modal.Title>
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
                  <div>{getLeaveTypeBadge(showDetailModal.leaveType)}</div>
                </Col>
              </Row>
              <Row className="mb-3">
                <Col md={6}>
                  <strong>From Date:</strong>
                  <div>{new Date(showDetailModal.startDate).toLocaleDateString()}</div>
                </Col>
                <Col md={6}>
                  <strong>To Date:</strong>
                  <div>{new Date(showDetailModal.endDate).toLocaleDateString()}</div>
                </Col>
              </Row>
              <Row className="mb-3">
                <Col md={6}>
                  <strong>Total Days:</strong>
                  <div>{showDetailModal.days} days</div>
                </Col>
                <Col md={6}>
                  <strong>Status:</strong>
                  <div>{getStatusBadge(showDetailModal.status)}</div>
                </Col>
              </Row>
              <Row className="mb-3">
                <Col md={12}>
                  <strong>Reason:</strong>
                  <div>{showDetailModal.reason}</div>
                </Col>
              </Row>
              {showDetailModal.approvedDate && (
                <Row className="mb-3">
                  <Col md={12}>
                    <strong>Approved Date:</strong>
                    <div>{new Date(showDetailModal.approvedDate).toLocaleDateString()}</div>
                  </Col>
                </Row>
              )}
            </div>
          )}
        </Modal.Body>
      </Modal>

      {/* Action Modal */}
      <Modal show={!!showActionModal} onHide={() => setShowActionModal(null)}>
        <Modal.Header closeButton>
          <Modal.Title>Reject Leave Request</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form.Group>
            <Form.Label>Rejection Reason</Form.Label>
            <Form.Control
              as="textarea"
              rows={3}
              value={actionRemark}
              onChange={(e) => setActionRemark(e.target.value)}
              placeholder="Enter reason for rejection..."
            />
          </Form.Group>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowActionModal(null)}>
            Cancel
          </Button>
          <Button
            variant="danger"
            onClick={() => handleReject(showActionModal.id)}
          >
            Reject Request
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
}

export default LeaveRequests;
