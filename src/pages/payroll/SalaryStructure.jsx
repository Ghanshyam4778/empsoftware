import React, { useState } from "react";
import { Card, Row, Col, Table, Badge, Alert, Form, Button, Modal } from "react-bootstrap";
import { useEmployee } from "../../context/hooks";
import CustomButton from "../../components/buttons/CustomButton";
import { CreditCard, Plus, Edit, Eye, Trash2 } from "lucide-react";

function SalaryStructure() {
  const { employees } = useEmployee();

  const [salaryStructures, setSalaryStructures] = useState(() => {
    return (employees || []).map((emp, idx) => {
      const baseSalary = 60000 + (idx * 5000);
      const hra = baseSalary * 0.15;
      const da = baseSalary * 0.1;
      const allowance = 5000 + (idx * 500);
      const deduction = baseSalary * 0.05;
      const gross = baseSalary + hra + da + allowance;
      const net = gross - deduction;
      return {
        id: `sal_${emp.id || emp.employeeId || idx}`,
        employeeId: emp.employeeId || emp.id,
        employeeName: `${emp.firstName || ""} ${emp.lastName || ""}`.trim() || emp.name,
        designation: emp.designation || "Employee",
        baseSalary,
        hra: Math.round(hra),
        da: Math.round(da),
        allowance,
        deduction: Math.round(deduction),
        grossSalary: Math.round(gross),
        netSalary: Math.round(net),
        effectiveFrom: "2026-01-01",
        status: "Active",
      };
    });
  });

  // departmentFilter not used for now
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(null);
  const [showDetailModal, setShowDetailModal] = useState(null);
  const [formData, setFormData] = useState({});

  const handleAddStructure = (e) => {
    e.preventDefault();
    const gross = parseFloat(formData.baseSalary) + parseFloat(formData.hra) + 
                  parseFloat(formData.da) + parseFloat(formData.allowance);
    const net = gross - parseFloat(formData.deduction);

    const newStructure = {
      id: `sal_${Date.now()}`,
      ...formData,
      baseSalary: parseFloat(formData.baseSalary),
      grossSalary: gross,
      netSalary: net,
      status: "Active",
    };

    setSalaryStructures([...salaryStructures, newStructure]);
    setShowAddModal(false);
    setFormData({});
  };

  const handleDeleteStructure = (id) => {
    if (window.confirm("Are you sure?")) {
      setSalaryStructures(salaryStructures.filter((s) => s.id !== id));
    }
  };

  const handleEditStructure = () => {
    const gross = parseFloat(formData.baseSalary) + parseFloat(formData.hra) + 
                  parseFloat(formData.da) + parseFloat(formData.allowance);
    const net = gross - parseFloat(formData.deduction);

    const updatedStructures = salaryStructures.map(s => 
      s.id === formData.id 
        ? { ...formData, grossSalary: gross, netSalary: net }
        : s
    );
    setSalaryStructures(updatedStructures);
    setShowEditModal(null);
    setFormData({});
  };

  const stats = {
    total: salaryStructures.length,
    avgBaseSalary: (
      salaryStructures.reduce((sum, s) => sum + s.baseSalary, 0) /
      salaryStructures.length
    ).toFixed(0),
    avgGrossSalary: (
      salaryStructures.reduce((sum, s) => sum + s.grossSalary, 0) /
      salaryStructures.length
    ).toFixed(0),
    totalMonthlyPayroll: salaryStructures.reduce((sum, s) => sum + s.grossSalary, 0),
  };

  return (
    <div style={{ padding: "20px", backgroundColor: "#f8f9fa", minHeight: "100vh" }}>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="text-primary fw-bold">
            <CreditCard className="me-2" /> Salary Structure
          </h2>
          <p className="text-muted mb-0">Manage employee salary structures</p>
        </div>
        <CustomButton variant="primary" onClick={() => {
          setFormData({});
          setShowAddModal(true);
        }}>
          <Plus size={18} className="me-2" />
          New Structure
        </CustomButton>
      </div>

      {/* Statistics */}
      <Row className="mb-4">
        <Col md={3}>
          <Card className="shadow-sm border-0">
            <Card.Body className="text-center">
              <h4 className="text-primary fw-bold">{stats.total}</h4>
              <p className="text-muted mb-0">Total Structures</p>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="shadow-sm border-0">
            <Card.Body className="text-center">
              <h4 className="text-success fw-bold">₹{stats.avgBaseSalary}</h4>
              <p className="text-muted mb-0">Avg Base Salary</p>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="shadow-sm border-0">
            <Card.Body className="text-center">
              <h4 className="text-info fw-bold">₹{stats.avgGrossSalary}</h4>
              <p className="text-muted mb-0">Avg Gross Salary</p>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="shadow-sm border-0">
            <Card.Body className="text-center">
              <h4 className="text-warning fw-bold">₹{stats.totalMonthlyPayroll}</h4>
              <p className="text-muted mb-0">Monthly Payroll</p>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Salary Table */}
      <Card className="shadow-sm border-0">
        <Card.Header className="bg-white py-3">
          <h5 className="text-primary mb-0">Salary Structures</h5>
        </Card.Header>
        <Card.Body className="p-0">
          <div className="table-responsive">
            <Table hover className="mb-0">
              <thead className="bg-light">
                <tr>
                  <th>Employee</th>
                  <th>Base</th>
                  <th>HRA</th>
                  <th>DA</th>
                  <th>Allowance</th>
                  <th>Gross</th>
                  <th>Deduction</th>
                  <th>Net</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {salaryStructures.map((salary) => (
                  <tr key={salary.id}>
                    <td className="fw-bold">{salary.employeeName}</td>
                    <td>₹{salary.baseSalary.toLocaleString()}</td>
                    <td>₹{salary.hra.toLocaleString()}</td>
                    <td>₹{salary.da.toLocaleString()}</td>
                    <td>₹{salary.allowance.toLocaleString()}</td>
                    <td>
                      <strong>₹{salary.grossSalary.toLocaleString()}</strong>
                    </td>
                    <td>₹{salary.deduction.toLocaleString()}</td>
                    <td>
                      <strong className="text-success">
                        ₹{salary.netSalary.toLocaleString()}
                      </strong>
                    </td>
                    <td>
                      <Badge bg="success">{salary.status}</Badge>
                    </td>
                    <td>
                      <div className="d-flex gap-2">
                        <CustomButton
                          variant="outline-primary"
                          size="sm"
                          onClick={() => setShowDetailModal(salary)}
                        >
                          <Eye size={14} />
                        </CustomButton>
                        <CustomButton variant="outline-warning" size="sm" onClick={() => {
                          setFormData(salary);
                          setShowEditModal(salary.id);
                        }}>
                          <Edit size={14} />
                        </CustomButton>
                        <CustomButton
                          variant="outline-danger"
                          size="sm"
                          onClick={() => handleDeleteStructure(salary.id)}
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
          <Modal.Title>Add Salary Structure</Modal.Title>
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
              <Form.Label>Base Salary *</Form.Label>
              <Form.Control
                type="number"
                value={formData.baseSalary || ""}
                onChange={(e) => setFormData({ ...formData, baseSalary: e.target.value })}
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>HRA</Form.Label>
              <Form.Control
                type="number"
                value={formData.hra || ""}
                onChange={(e) => setFormData({ ...formData, hra: e.target.value })}
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>DA</Form.Label>
              <Form.Control
                type="number"
                value={formData.da || ""}
                onChange={(e) => setFormData({ ...formData, da: e.target.value })}
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Allowance</Form.Label>
              <Form.Control
                type="number"
                value={formData.allowance || ""}
                onChange={(e) => setFormData({ ...formData, allowance: e.target.value })}
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Deduction</Form.Label>
              <Form.Control
                type="number"
                value={formData.deduction || ""}
                onChange={(e) => setFormData({ ...formData, deduction: e.target.value })}
              />
            </Form.Group>
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowAddModal(false)}>
            Cancel
          </Button>
          <Button variant="primary" onClick={handleAddStructure}>
            Add Structure
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Edit Modal */}
      <Modal show={!!showEditModal} onHide={() => setShowEditModal(null)}>
        <Modal.Header closeButton>
          <Modal.Title>Edit Salary Structure</Modal.Title>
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
              <Form.Label>Base Salary</Form.Label>
              <Form.Control
                type="number"
                value={formData.baseSalary || ""}
                onChange={(e) => setFormData({ ...formData, baseSalary: e.target.value })}
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>HRA</Form.Label>
              <Form.Control
                type="number"
                value={formData.hra || ""}
                onChange={(e) => setFormData({ ...formData, hra: e.target.value })}
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>DA</Form.Label>
              <Form.Control
                type="number"
                value={formData.da || ""}
                onChange={(e) => setFormData({ ...formData, da: e.target.value })}
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Allowance</Form.Label>
              <Form.Control
                type="number"
                value={formData.allowance || ""}
                onChange={(e) => setFormData({ ...formData, allowance: e.target.value })}
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Deduction</Form.Label>
              <Form.Control
                type="number"
                value={formData.deduction || ""}
                onChange={(e) => setFormData({ ...formData, deduction: e.target.value })}
              />
            </Form.Group>
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowEditModal(null)}>
            Cancel
          </Button>
          <Button variant="primary" onClick={handleEditStructure}>
            Update Structure
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Detail Modal */}
      <Modal show={!!showDetailModal} onHide={() => setShowDetailModal(null)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>Salary Structure Details</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {showDetailModal && (
            <div>
              <Row className="mb-4 pb-3 border-bottom">
                <Col md={6}>
                  <div>
                    <strong>Employee Name:</strong>
                    <div className="fs-5">{showDetailModal.employeeName}</div>
                  </div>
                </Col>
                <Col md={6}>
                  <div>
                    <strong>Designation:</strong>
                    <div className="fs-5">{showDetailModal.designation}</div>
                  </div>
                </Col>
              </Row>

              <Row className="mb-4">
                <Col md={6}>
                  <h6 className="fw-bold text-primary mb-3">Earnings</h6>
                  <div className="mb-2">
                    <strong>Base Salary:</strong>
                    <span className="float-end">₹{showDetailModal.baseSalary.toLocaleString()}</span>
                  </div>
                  <div className="mb-2">
                    <strong>HRA (15%):</strong>
                    <span className="float-end">₹{showDetailModal.hra.toLocaleString()}</span>
                  </div>
                  <div className="mb-2">
                    <strong>DA (10%):</strong>
                    <span className="float-end">₹{showDetailModal.da.toLocaleString()}</span>
                  </div>
                  <div className="mb-3 pb-3 border-bottom">
                    <strong>Allowance:</strong>
                    <span className="float-end">₹{showDetailModal.allowance.toLocaleString()}</span>
                  </div>
                  <div className="fw-bold fs-5">
                    <strong>Gross Salary:</strong>
                    <span className="float-end text-success">
                      ₹{showDetailModal.grossSalary.toLocaleString()}
                    </span>
                  </div>
                </Col>
                <Col md={6}>
                  <h6 className="fw-bold text-danger mb-3">Deductions</h6>
                  <div className="mb-2">
                    <strong>PF/Other Deductions (5%):</strong>
                    <span className="float-end">₹{showDetailModal.deduction.toLocaleString()}</span>
                  </div>
                  <div className="mb-4 pb-4 border-bottom"></div>
                  <div className="fw-bold fs-5">
                    <strong>Net Salary:</strong>
                    <span className="float-end text-success">
                      ₹{showDetailModal.netSalary.toLocaleString()}
                    </span>
                  </div>
                </Col>
              </Row>

              <Row className="mb-3">
                <Col md={6}>
                  <div>
                    <strong>Effective From:</strong>
                    <div>{showDetailModal.effectiveFrom}</div>
                  </div>
                </Col>
                <Col md={6}>
                  <div>
                    <strong>Status:</strong>
                    <div>
                      <Badge bg="success">{showDetailModal.status}</Badge>
                    </div>
                  </div>
                </Col>
              </Row>
            </div>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowDetailModal(null)}>
            Close
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
}

export default SalaryStructure;
