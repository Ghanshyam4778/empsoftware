import React, { useState, useEffect } from "react";
import { Card, Row, Col, Table, Badge, Alert, Form, Button, Modal } from "react-bootstrap";
import { useEmployee } from "../../context/hooks";
import { useAuth } from "../../context/hooks";
import CustomButton from "../../components/buttons/CustomButton";
import {
  Home,
  CheckCircle,
  Clock,
  AlertCircle,
  Plus,
  Edit,
  Trash2,
  Eye,
} from "lucide-react";

function WorkFromHomeRequests() {
  const { employees } = useEmployee();
  const { showToast } = useAuth();

  const [wfhRequests, setWfhRequests] = useState(() => {
    return (employees || []).map((emp, idx) => ({
      id: `wfh_${emp.id || emp.employeeId || idx}`,
      employeeId: emp.employeeId || emp.id,
      employeeName: `${emp.firstName || ""} ${emp.lastName || ""}`.trim() || emp.name,
      date: `2026-02-${(idx % 20) + 1}`,
      reason: ["Working on documentation", "Office renovation", "Team meeting remote", "Project deadline"][idx % 4],
      status: ["Approved", "Pending", "Rejected"][idx % 3],
      approver: "Manager",
      submittedDate: `2026-02-${(idx % 18) + 1}`,
      approvedDate: idx % 3 !== 2 ? `2026-02-${(idx % 18) + 1}` : null,
    }));
  });

  const [filteredRequests, setFilteredRequests] = useState(wfhRequests);
  const [statusFilter, setStatusFilter] = useState("All");
  const [employeeFilter, setEmployeeFilter] = useState("All");
  const [dateRange, setDateRange] = useState("All");
  const [showAddModal, setShowAddModal] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(null);
  const [formData, setFormData] = useState({});

  useEffect(() => {
    let filtered = wfhRequests;

    if (statusFilter !== "All") {
      filtered = filtered.filter((r) => r.status === statusFilter);
    }
    if (employeeFilter !== "All") {
      filtered = filtered.filter((r) => r.employeeId === employeeFilter);
    }

    setFilteredRequests(filtered);
  }, [statusFilter, employeeFilter, wfhRequests]);

  const getStatusBadge = (status) => {
    const variants = {
      Pending: "warning",
      Approved: "success",
      Rejected: "danger",
    };
    return <Badge bg={variants[status] || "secondary"}>{status}</Badge>;
  };

  const stats = {
    total: wfhRequests.length,
    pending: wfhRequests.filter((r) => r.status === "Pending").length,
    approved: wfhRequests.filter((r) => r.status === "Approved").length,
    rejected: wfhRequests.filter((r) => r.status === "Rejected").length,
  };

  const handleAddRequest = (e) => {
    e.preventDefault();
    if (!formData.employeeId || !formData.date) {
      showToast("Please fill all required fields", "warning");
      return;
    }

    const newRequest = {
      id: `wfh_${Date.now()}`,
      employeeId: formData.employeeId,
      employeeName: formData.employeeName,
      date: formData.date,
      reason: formData.reason,
      status: "Pending",
      approver: "Manager",
      submittedDate: new Date().toISOString().split("T")[0],
    };

    setWfhRequests([...wfhRequests, newRequest]);
    setShowAddModal(false);
    setFormData({});
    showToast("Work from home request submitted", "success");
  };

  const handleApprove = (requestId) => {
    const updated = wfhRequests.map((r) =>
      r.id === requestId
        ? { ...r, status: "Approved", approvedDate: new Date().toISOString().split("T")[0] }
        : r
    );
    setWfhRequests(updated);
    showToast("Request approved", "success");
  };

  const handleReject = (requestId) => {
    const updated = wfhRequests.map((r) =>
      r.id === requestId
        ? { ...r, status: "Rejected", rejectedDate: new Date().toISOString().split("T")[0] }
        : r
    );
    setWfhRequests(updated);
    showToast("Request rejected", "success");
  };

  const handleDelete = (requestId) => {
    if (window.confirm("Are you sure?")) {
      setWfhRequests(wfhRequests.filter((r) => r.id !== requestId));
      showToast("Request deleted", "success");
    }
  };

  return (
    <div style={{ padding: "20px", backgroundColor: "#f8f9fa", minHeight: "100vh" }}>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="text-primary fw-bold">
            <Home className="me-2" /> Work From Home Requests
          </h2>
          <p className="text-muted mb-0">Manage WFH requests from employees</p>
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
            <Col md={4}>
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
            <Col md={4}>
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
            <Col md={4} className="d-flex align-items-end">
              <CustomButton
                variant="outline-secondary"
                className="w-100"
                onClick={() => {
                  setStatusFilter("All");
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
          <h5 className="text-primary mb-0">WFH Requests</h5>
        </Card.Header>
        <Card.Body className="p-0">
          <div className="table-responsive">
            <Table hover className="mb-0">
              <thead className="bg-light">
                <tr>
                  <th>Employee</th>
                  <th>Date</th>
                  <th>Reason</th>
                  <th>Status</th>
                  <th>Submitted</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredRequests.map((request) => (
                  <tr key={request.id}>
                    <td className="fw-bold">{request.employeeName}</td>
                    <td>{new Date(request.date).toLocaleDateString()}</td>
                    <td>{request.reason}</td>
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
                              <CheckCircle size={14} />
                            </CustomButton>
                            <CustomButton
                              variant="outline-danger"
                              size="sm"
                              onClick={() => handleReject(request.id)}
                            >
                              <AlertCircle size={14} />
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
              No WFH requests found.
            </Alert>
          )}
        </Card.Body>
      </Card>

      {/* Add Request Modal */}
      <Modal show={showAddModal} onHide={() => setShowAddModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Submit WFH Request</Modal.Title>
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
              <Form.Label>Date *</Form.Label>
              <Form.Control
                type="date"
                value={formData.date || ""}
                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Reason</Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                value={formData.reason || ""}
                onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
                placeholder="Enter reason for WFH..."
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
          <Modal.Title>Request Details</Modal.Title>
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
                  <strong>Status:</strong>
                  <div>{getStatusBadge(showDetailModal.status)}</div>
                </Col>
              </Row>
              <Row className="mb-3">
                <Col md={6}>
                  <strong>Date:</strong>
                  <div>{new Date(showDetailModal.date).toLocaleDateString()}</div>
                </Col>
                <Col md={6}>
                  <strong>Submitted:</strong>
                  <div>{new Date(showDetailModal.submittedDate).toLocaleDateString()}</div>
                </Col>
              </Row>
              <Row className="mb-3">
                <Col md={12}>
                  <strong>Reason:</strong>
                  <div>{showDetailModal.reason}</div>
                </Col>
              </Row>
            </div>
          )}
        </Modal.Body>
      </Modal>
    </div>
  );
}

export default WorkFromHomeRequests;
