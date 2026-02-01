import React, { useState } from "react";
import { Card, Row, Col, Table, Badge, Alert, Form, Button, Modal } from "react-bootstrap";
import { useEmployee } from "../../context/hooks";
import CustomButton from "../../components/buttons/CustomButton";
import { Gift, Plus, Edit, Trash2, Eye } from "lucide-react";

function BonusDeductions() {
  const { employees } = useEmployee();

  const [bonusDeductions] = useState(() => {
    return (employees || []).map((emp, idx) => ({
      id: `bd_${emp.id || emp.employeeId || idx}`,
      employeeId: emp.employeeId || emp.id,
      employeeName: `${emp.firstName || ""} ${emp.lastName || ""}`.trim() || emp.name,
      type: idx % 2 === 0 ? "Bonus" : "Deduction",
      amount: idx % 2 === 0 ? 10000 + (idx * 1000) : 5000 + (idx * 500),
      month: "January 2026",
      reason: idx % 2 === 0 ? "Performance Bonus" : "Advance Adjustment",
      status: ["Approved", "Pending", "Rejected"][idx % 3],
      approvedBy: "HR Manager",
      approvedDate: `2026-01-${(idx % 25) + 1}`,
    }));
  });

  const [typeFilter, setTypeFilter] = useState("All");
  const [monthFilter, setMonthFilter] = useState("January 2026");
  const [showAddModal, setShowAddModal] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(null);
  const [showEditModal, setShowEditModal] = useState(null);
  const [formData, setFormData] = useState({});

  const handleAddBonusDeduction = (e) => {
    e.preventDefault();
    const newRecord = {
      id: `bd_${Date.now()}`,
      ...formData,
      status: "Pending",
      createdDate: new Date().toISOString().split("T")[0],
    };

    setBonusDeductions([...bonusDeductions, newRecord]);
    setShowAddModal(false);
    setFormData({});
    alert("Record added successfully!");
  };

  const handleDeleteRecord = (id) => {
    if (window.confirm("Are you sure?")) {
      setBonusDeductions(bonusDeductions.filter((r) => r.id !== id));
    }
  };

  const handleEditRecord = () => {
    const updatedRecords = bonusDeductions.map(r => 
      r.id === formData.id ? formData : r
    );
    setBonusDeductions(updatedRecords);
    setShowEditModal(null);
    setFormData({});
    alert("Record updated successfully!");
  };

  const stats = {
    totalBonus: bonusDeductions
      .filter((r) => r.type === "Bonus")
      .reduce((sum, r) => sum + r.amount, 0),
    totalDeduction: bonusDeductions
      .filter((r) => r.type === "Deduction")
      .reduce((sum, r) => sum + r.amount, 0),
    bonusCount: bonusDeductions.filter((r) => r.type === "Bonus").length,
    deductionCount: bonusDeductions.filter((r) => r.type === "Deduction").length,
  };

  return (
    <div style={{ padding: "20px", backgroundColor: "#f8f9fa", minHeight: "100vh" }}>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="text-primary fw-bold">
            <Gift className="me-2" /> Bonus & Deductions
          </h2>
          <p className="text-muted mb-0">Manage employee bonus and deductions</p>
        </div>
        <CustomButton
          variant="primary"
          onClick={() => {
            setFormData({});
            setShowAddModal(true);
          }}
        >
          <Plus size={18} className="me-2" />
          Add Record
        </CustomButton>
      </div>

      {/* Statistics */}
      <Row className="mb-4">
        <Col md={3}>
          <Card className="shadow-sm border-0">
            <Card.Body className="text-center">
              <h4 className="text-success fw-bold">{stats.bonusCount}</h4>
              <p className="text-muted mb-0">Total Bonus Records</p>
              <div className="text-success fw-bold mt-2">₹{stats.totalBonus.toLocaleString()}</div>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="shadow-sm border-0">
            <Card.Body className="text-center">
              <h4 className="text-danger fw-bold">{stats.deductionCount}</h4>
              <p className="text-muted mb-0">Total Deductions</p>
              <div className="text-danger fw-bold mt-2">₹{stats.totalDeduction.toLocaleString()}</div>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="shadow-sm border-0">
            <Card.Body className="text-center">
              <h4 className="text-primary fw-bold">
                ₹{(stats.totalBonus - stats.totalDeduction).toLocaleString()}
              </h4>
              <p className="text-muted mb-0">Net Impact</p>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="shadow-sm border-0">
            <Card.Body className="text-center">
              <h4 className="text-info fw-bold">{bonusDeductions.length}</h4>
              <p className="text-muted mb-0">Total Records</p>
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
                <Form.Label>Type</Form.Label>
                <Form.Select
                  value={typeFilter}
                  onChange={(e) => setTypeFilter(e.target.value)}
                >
                  <option value="All">All Types</option>
                  <option value="Bonus">Bonus</option>
                  <option value="Deduction">Deduction</option>
                </Form.Select>
              </Form.Group>
            </Col>
            <Col md={6}>
              <Form.Group>
                <Form.Label>Month</Form.Label>
                <Form.Select
                  value={monthFilter}
                  onChange={(e) => setMonthFilter(e.target.value)}
                >
                  <option value="January 2026">January 2026</option>
                  <option value="February 2026">February 2026</option>
                  <option value="March 2026">March 2026</option>
                </Form.Select>
              </Form.Group>
            </Col>
          </Row>
        </Card.Body>
      </Card>

      {/* Records Table */}
      <Card className="shadow-sm border-0">
        <Card.Header className="bg-white py-3">
          <h5 className="text-primary mb-0">Bonus & Deductions Records</h5>
        </Card.Header>
        <Card.Body className="p-0">
          <div className="table-responsive">
            <Table hover className="mb-0">
              <thead className="bg-light">
                <tr>
                  <th>Employee</th>
                  <th>Type</th>
                  <th>Amount</th>
                  <th>Month</th>
                  <th>Reason</th>
                  <th>Status</th>
                  <th>Approved By</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {bonusDeductions.map((record) => (
                  <tr key={record.id}>
                    <td className="fw-bold">{record.employeeName}</td>
                    <td>
                      <Badge bg={record.type === "Bonus" ? "success" : "danger"}>
                        {record.type}
                      </Badge>
                    </td>
                    <td className={record.type === "Bonus" ? "text-success fw-bold" : "text-danger fw-bold"}>
                      {record.type === "Bonus" ? "+" : "-"}₹{record.amount.toLocaleString()}
                    </td>
                    <td>{record.month}</td>
                    <td>{record.reason}</td>
                    <td>
                      <Badge bg={record.status === "Approved" ? "success" : "warning"}>
                        {record.status}
                      </Badge>
                    </td>
                    <td>{record.approvedBy}</td>
                    <td>
                      <div className="d-flex gap-2">
                        <CustomButton
                          variant="outline-primary"
                          size="sm"
                          onClick={() => setShowDetailModal(record)}
                        >
                          <Eye size={14} />
                        </CustomButton>
                        <CustomButton variant="outline-warning" size="sm" onClick={() => {
                          setFormData(record);
                          setShowEditModal(record.id);
                        }}>
                          <Edit size={14} />
                        </CustomButton>
                        <CustomButton
                          variant="outline-danger"
                          size="sm"
                          onClick={() => handleDeleteRecord(record.id)}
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
        </Card.Body>
      </Card>

      {/* Add Modal */}
      <Modal show={showAddModal} onHide={() => setShowAddModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Add Bonus/Deduction</Modal.Title>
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
              <Form.Label>Type *</Form.Label>
              <Form.Select
                value={formData.type || ""}
                onChange={(e) => setFormData({ ...formData, type: e.target.value })}
              >
                <option value="">Select Type</option>
                <option value="Bonus">Bonus</option>
                <option value="Deduction">Deduction</option>
              </Form.Select>
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Amount *</Form.Label>
              <Form.Control
                type="number"
                value={formData.amount || ""}
                onChange={(e) => setFormData({ ...formData, amount: parseFloat(e.target.value) })}
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Month *</Form.Label>
              <Form.Select
                value={formData.month || ""}
                onChange={(e) => setFormData({ ...formData, month: e.target.value })}
              >
                <option value="">Select Month</option>
                <option value="January 2026">January 2026</option>
                <option value="February 2026">February 2026</option>
                <option value="March 2026">March 2026</option>
              </Form.Select>
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Reason</Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                value={formData.reason || ""}
                onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
              />
            </Form.Group>
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowAddModal(false)}>
            Cancel
          </Button>
          <Button variant="primary" onClick={handleAddBonusDeduction}>
            Add Record
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Edit Modal */}
      <Modal show={!!showEditModal} onHide={() => setShowEditModal(null)}>
        <Modal.Header closeButton>
          <Modal.Title>Edit Bonus/Deduction</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form>
            <Form.Group className="mb-3">
              <Form.Label>Employee Name</Form.Label>
              <Form.Control
                type="text"
                value={formData.employeeName || ""}
                disabled
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Type</Form.Label>
              <Form.Select
                value={formData.type || ""}
                onChange={(e) => setFormData({ ...formData, type: e.target.value })}
              >
                <option value="Bonus">Bonus</option>
                <option value="Deduction">Deduction</option>
              </Form.Select>
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Amount</Form.Label>
              <Form.Control
                type="number"
                value={formData.amount || ""}
                onChange={(e) => setFormData({ ...formData, amount: parseFloat(e.target.value) })}
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Month</Form.Label>
              <Form.Control
                type="text"
                value={formData.month || ""}
                onChange={(e) => setFormData({ ...formData, month: e.target.value })}
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Reason</Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                value={formData.reason || ""}
                onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
              />
            </Form.Group>
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowEditModal(null)}>
            Cancel
          </Button>
          <Button variant="primary" onClick={handleEditRecord}>
            Update Record
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Detail Modal */}
      <Modal show={!!showDetailModal} onHide={() => setShowDetailModal(null)}>
        <Modal.Header closeButton>
          <Modal.Title>Record Details</Modal.Title>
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
                  <strong>Type:</strong>
                  <div>
                    <Badge bg={showDetailModal.type === "Bonus" ? "success" : "danger"}>
                      {showDetailModal.type}
                    </Badge>
                  </div>
                </Col>
              </Row>
              <Row className="mb-3">
                <Col md={6}>
                  <strong>Amount:</strong>
                  <div className="fs-5 fw-bold">₹{showDetailModal.amount.toLocaleString()}</div>
                </Col>
                <Col md={6}>
                  <strong>Month:</strong>
                  <div>{showDetailModal.month}</div>
                </Col>
              </Row>
              <Row className="mb-3">
                <Col md={12}>
                  <strong>Reason:</strong>
                  <div>{showDetailModal.reason}</div>
                </Col>
              </Row>
              <Row>
                <Col md={6}>
                  <strong>Status:</strong>
                  <div>
                    <Badge bg={showDetailModal.status === "Approved" ? "success" : "warning"}>
                      {showDetailModal.status}
                    </Badge>
                  </div>
                </Col>
                <Col md={6}>
                  <strong>Approved By:</strong>
                  <div>{showDetailModal.approvedBy}</div>
                </Col>
              </Row>
            </div>
          )}
        </Modal.Body>
      </Modal>
    </div>
  );
}

export default BonusDeductions;
