import React, { useState } from "react";
import { Card, Row, Col, Table, Badge, Form, Button, Modal } from "react-bootstrap";
import CustomButton from "../../components/buttons/CustomButton";
import { Leaf, Plus, Edit, Trash2, Eye } from "lucide-react";

function LeaveTypes() {
  const [leaveTypes, setLeaveTypes] = useState([
    {
      id: "1",
      name: "Sick Leave",
      description: "Leave for medical reasons",
      quota: 12,
      allocated: 12,
      carryForward: 3,
      color: "danger",
      requiresApproval: true,
      requiresMedicalCertificate: true,
      applicableFor: "All Employees",
      status: "Active",
    },
    {
      id: "2",
      name: "Casual Leave",
      description: "Casual personal leave",
      quota: 6,
      allocated: 6,
      carryForward: 0,
      color: "primary",
      requiresApproval: false,
      requiresMedicalCertificate: false,
      applicableFor: "All Employees",
      status: "Active",
    },
    {
      id: "3",
      name: "Vacation Leave",
      description: "Annual vacation leave",
      quota: 15,
      allocated: 15,
      carryForward: 5,
      color: "success",
      requiresApproval: true,
      requiresMedicalCertificate: false,
      applicableFor: "All Employees",
      status: "Active",
    },
    {
      id: "4",
      name: "Maternity Leave",
      description: "Leave for pregnant employees",
      quota: 180,
      allocated: 180,
      carryForward: 0,
      color: "info",
      requiresApproval: true,
      requiresMedicalCertificate: false,
      applicableFor: "Female Employees",
      status: "Active",
    },
  ]);

  const [showAddModal, setShowAddModal] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(null);
  const [formData, setFormData] = useState({});
  const [searchTerm, setSearchTerm] = useState("");

  const handleAddLeaveType = (e) => {
    e.preventDefault();
    
    if (formData.id) {
      // Edit mode
      const updatedTypes = leaveTypes.map((t) =>
        t.id === formData.id ? { ...formData, status: "Active" } : t
      );
      setLeaveTypes(updatedTypes);
      setShowAddModal(false);
      setFormData({});
      alert("Leave type updated successfully!");
    } else {
      // Add mode
      const newType = {
        id: `lt_${Date.now()}`,
        ...formData,
        status: "Active",
      };

      setLeaveTypes([...leaveTypes, newType]);
      setShowAddModal(false);
      setFormData({});
      alert("Leave type added successfully!");
    }
  };

  const handleDeleteType = (id) => {
    if (window.confirm("Are you sure you want to delete this leave type?")) {
      setLeaveTypes(leaveTypes.filter((t) => t.id !== id));
    }
  };

  const handleEditType = (type) => {
    setFormData(type);
    setShowAddModal(true);
  };

  const filteredTypes = leaveTypes.filter(
    (type) =>
      type.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      type.description.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const stats = {
    totalTypes: leaveTypes.length,
    activeTypes: leaveTypes.filter((t) => t.status === "Active").length,
    totalQuota: leaveTypes.reduce((sum, t) => sum + t.quota, 0),
    totalAllocated: leaveTypes.reduce((sum, t) => sum + t.allocated, 0),
  };

  return (
    <div style={{ padding: "20px", backgroundColor: "#f8f9fa", minHeight: "100vh" }}>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="text-primary fw-bold">
            <Leaf className="me-2" /> Leave Types
          </h2>
          <p className="text-muted mb-0">Configure and manage leave types</p>
        </div>
        <CustomButton
          variant="primary"
          onClick={() => {
            setFormData({});
            setShowAddModal(true);
          }}
        >
          <Plus size={18} className="me-2" />
          Add Leave Type
        </CustomButton>
      </div>

      {/* Statistics */}
      <Row className="mb-4">
        <Col md={3}>
          <Card className="shadow-sm border-0">
            <Card.Body className="text-center">
              <h4 className="text-primary fw-bold">{stats.totalTypes}</h4>
              <p className="text-muted mb-0">Total Leave Types</p>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="shadow-sm border-0">
            <Card.Body className="text-center">
              <h4 className="text-success fw-bold">{stats.activeTypes}</h4>
              <p className="text-muted mb-0">Active Leave Types</p>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="shadow-sm border-0">
            <Card.Body className="text-center">
              <h4 className="text-info fw-bold">{stats.totalQuota}</h4>
              <p className="text-muted mb-0">Total Days Quota</p>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="shadow-sm border-0">
            <Card.Body className="text-center">
              <h4 className="text-warning fw-bold">{stats.totalAllocated}</h4>
              <p className="text-muted mb-0">Total Days Allocated</p>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Search */}
      <Card className="shadow-sm border-0 mb-4">
        <Card.Body>
          <Form.Group>
            <Form.Label>Search Leave Types</Form.Label>
            <Form.Control
              type="text"
              placeholder="Search by name or description..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </Form.Group>
        </Card.Body>
      </Card>

      {/* Leave Types Table */}
      <Card className="shadow-sm border-0">
        <Card.Header className="bg-white py-3">
          <h5 className="text-primary mb-0">Leave Types Configuration</h5>
        </Card.Header>
        <Card.Body className="p-0">
          <div className="table-responsive">
            <Table hover className="mb-0">
              <thead className="bg-light">
                <tr>
                  <th>Leave Type</th>
                  <th>Description</th>
                  <th>Quota</th>
                  <th>Carry Forward</th>
                  <th>Requires Approval</th>
                  <th>Medical Certificate</th>
                  <th>Applicable For</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredTypes.map((type) => (
                  <tr key={type.id}>
                    <td className="fw-bold">
                      <Badge bg={type.color}>{type.name}</Badge>
                    </td>
                    <td>{type.description}</td>
                    <td className="text-center fw-bold">{type.quota} days</td>
                    <td className="text-center">{type.carryForward} days</td>
                    <td>
                      <Badge bg={type.requiresApproval ? "danger" : "success"}>
                        {type.requiresApproval ? "Yes" : "No"}
                      </Badge>
                    </td>
                    <td>
                      <Badge bg={type.requiresMedicalCertificate ? "danger" : "success"}>
                        {type.requiresMedicalCertificate ? "Required" : "Not Required"}
                      </Badge>
                    </td>
                    <td>{type.applicableFor}</td>
                    <td>
                      <Badge bg="success">{type.status}</Badge>
                    </td>
                    <td>
                      <div className="d-flex gap-2">
                        <CustomButton
                          variant="outline-primary"
                          size="sm"
                          onClick={() => setShowDetailModal(type)}
                        >
                          <Eye size={14} />
                        </CustomButton>
                        <CustomButton
                          variant="outline-warning"
                          size="sm"
                          onClick={() => handleEditType(type)}
                        >
                          <Edit size={14} />
                        </CustomButton>
                        <CustomButton
                          variant="outline-danger"
                          size="sm"
                          onClick={() => handleDeleteType(type.id)}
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

      {/* Add/Edit Modal */}
      <Modal show={showAddModal} onHide={() => setShowAddModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>{formData.id ? "Edit Leave Type" : "Add Leave Type"}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form>
            <Form.Group className="mb-3">
              <Form.Label>Leave Type Name *</Form.Label>
              <Form.Control
                type="text"
                value={formData.name || ""}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Description</Form.Label>
              <Form.Control
                as="textarea"
                rows={2}
                value={formData.description || ""}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              />
            </Form.Group>
            <Row className="mb-3">
              <Col md={6}>
                <Form.Group>
                  <Form.Label>Annual Quota (Days) *</Form.Label>
                  <Form.Control
                    type="number"
                    value={formData.quota || ""}
                    onChange={(e) => setFormData({ ...formData, quota: parseInt(e.target.value) })}
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group>
                  <Form.Label>Carry Forward (Days)</Form.Label>
                  <Form.Control
                    type="number"
                    value={formData.carryForward || ""}
                    onChange={(e) => setFormData({ ...formData, carryForward: parseInt(e.target.value) })}
                  />
                </Form.Group>
              </Col>
            </Row>
            <Row className="mb-3">
              <Col md={6}>
                <Form.Check
                  type="checkbox"
                  label="Requires Approval"
                  checked={formData.requiresApproval || false}
                  onChange={(e) => setFormData({ ...formData, requiresApproval: e.target.checked })}
                />
              </Col>
              <Col md={6}>
                <Form.Check
                  type="checkbox"
                  label="Medical Certificate Required"
                  checked={formData.requiresMedicalCertificate || false}
                  onChange={(e) => setFormData({ ...formData, requiresMedicalCertificate: e.target.checked })}
                />
              </Col>
            </Row>
            <Form.Group className="mb-3">
              <Form.Label>Applicable For</Form.Label>
              <Form.Select
                value={formData.applicableFor || ""}
                onChange={(e) => setFormData({ ...formData, applicableFor: e.target.value })}
              >
                <option value="">Select...</option>
                <option value="All Employees">All Employees</option>
                <option value="Female Employees">Female Employees</option>
                <option value="Contractual Employees">Contractual Employees</option>
                <option value="Permanent Employees">Permanent Employees</option>
              </Form.Select>
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Leave Type Color</Form.Label>
              <Form.Select
                value={formData.color || ""}
                onChange={(e) => setFormData({ ...formData, color: e.target.value })}
              >
                <option value="primary">Primary</option>
                <option value="success">Success</option>
                <option value="danger">Danger</option>
                <option value="warning">Warning</option>
                <option value="info">Info</option>
              </Form.Select>
            </Form.Group>
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowAddModal(false)}>
            Cancel
          </Button>
          <Button variant="primary" onClick={handleAddLeaveType}>
            {formData.id ? "Update" : "Add"} Leave Type
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Detail Modal */}
      <Modal show={!!showDetailModal} onHide={() => setShowDetailModal(null)}>
        <Modal.Header closeButton>
          <Modal.Title>Leave Type Details</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {showDetailModal && (
            <div>
              <Row className="mb-3">
                <Col md={12}>
                  <strong>Leave Type:</strong>
                  <div>
                    <Badge bg={showDetailModal.color} className="fs-6">
                      {showDetailModal.name}
                    </Badge>
                  </div>
                </Col>
              </Row>
              <Row className="mb-3">
                <Col md={12}>
                  <strong>Description:</strong>
                  <div>{showDetailModal.description}</div>
                </Col>
              </Row>
              <Row className="mb-3">
                <Col md={6}>
                  <strong>Annual Quota:</strong>
                  <div className="fw-bold">{showDetailModal.quota} days</div>
                </Col>
                <Col md={6}>
                  <strong>Carry Forward:</strong>
                  <div className="fw-bold">{showDetailModal.carryForward} days</div>
                </Col>
              </Row>
              <Row className="mb-3">
                <Col md={6}>
                  <strong>Requires Approval:</strong>
                  <div>
                    <Badge bg={showDetailModal.requiresApproval ? "danger" : "success"}>
                      {showDetailModal.requiresApproval ? "Yes" : "No"}
                    </Badge>
                  </div>
                </Col>
                <Col md={6}>
                  <strong>Medical Certificate:</strong>
                  <div>
                    <Badge bg={showDetailModal.requiresMedicalCertificate ? "danger" : "success"}>
                      {showDetailModal.requiresMedicalCertificate ? "Required" : "Not Required"}
                    </Badge>
                  </div>
                </Col>
              </Row>
              <Row className="mb-3">
                <Col md={12}>
                  <strong>Applicable For:</strong>
                  <div>{showDetailModal.applicableFor}</div>
                </Col>
              </Row>
            </div>
          )}
        </Modal.Body>
      </Modal>
    </div>
  );
}

export default LeaveTypes;
