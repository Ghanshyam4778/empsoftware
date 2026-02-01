import React, { useState } from "react";
import { Card, Row, Col, Table, Badge, Alert, Form, Button, Modal } from "react-bootstrap";
import { useEmployee } from "../../context/hooks";
import CustomButton from "../../components/buttons/CustomButton";
import { DollarSign, Plus, Edit, Eye, CheckCircle, Clock } from "lucide-react";

function GenerateSalary() {
  const { employees } = useEmployee();

  const [salaryRecords, setSalaryRecords] = useState(() => {
    return (employees || []).map((emp, idx) => {
      const baseSalary = 60000 + (idx * 5000);
      const additions = 5000 + (idx * 500);
      const deductions = baseSalary * 0.05;
      const grossSalary = baseSalary + additions;
      const netSalary = grossSalary - deductions;
      return {
        id: `sal_${emp.id || emp.employeeId || idx}`,
        employeeId: emp.employeeId || emp.id,
        employeeName: `${emp.firstName || ""} ${emp.lastName || ""}`.trim() || emp.name,
        month: "January 2026",
        baseSalary: Math.round(baseSalary),
        additions: Math.round(additions),
        deductions: Math.round(deductions),
        grossSalary: Math.round(grossSalary),
        netSalary: Math.round(netSalary),
        status: "Generated",
        generatedDate: "2026-01-31",
      };
    });
  });

  const [filteredRecords, setFilteredRecords] = useState(salaryRecords);
  const [monthFilter, setMonthFilter] = useState("January 2026");
  const [statusFilter, setStatusFilter] = useState("All");
  const [showGenerateModal, setShowGenerateModal] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(null);
  const [selectedMonth, setSelectedMonth] = useState("February 2026");

  const handleGenerateSalary = () => {
    // Generate salary for all employees
    const newRecords = employees.map((emp) => ({
      id: `sal_${Date.now()}_${emp.employeeId}`,
      employeeId: emp.employeeId,
      employeeName: emp.fullName,
      month: selectedMonth,
      baseSalary: 80000,
      additions: 5000,
      deductions: 3000,
      grossSalary: 82000,
      netSalary: 79000,
      status: "Generated",
      generatedDate: new Date().toISOString().split("T")[0],
    }));

    setSalaryRecords([...salaryRecords, ...newRecords]);
    setShowGenerateModal(false);
    alert("Salary generated successfully!");
  };

  const stats = {
    total: filteredRecords.length,
    generated: filteredRecords.filter((r) => r.status === "Generated").length,
    pending: filteredRecords.filter((r) => r.status === "Pending").length,
    totalPayroll: filteredRecords.reduce((sum, r) => sum + r.grossSalary, 0),
  };

  return (
    <div style={{ padding: "20px", backgroundColor: "#f8f9fa", minHeight: "100vh" }}>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="text-primary fw-bold">
            <DollarSign className="me-2" /> Generate Salary
          </h2>
          <p className="text-muted mb-0">Generate and manage monthly salary</p>
        </div>
        <CustomButton
          variant="primary"
          onClick={() => setShowGenerateModal(true)}
        >
          <Plus size={18} className="me-2" />
          Generate Salary
        </CustomButton>
      </div>

      {/* Statistics */}
      <Row className="mb-4">
        <Col md={3}>
          <Card className="shadow-sm border-0">
            <Card.Body className="text-center">
              <h4 className="text-primary fw-bold">{stats.total}</h4>
              <p className="text-muted mb-0">Total Records</p>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="shadow-sm border-0">
            <Card.Body className="text-center">
              <h4 className="text-success fw-bold">{stats.generated}</h4>
              <p className="text-muted mb-0">Generated</p>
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
              <h4 className="text-info fw-bold">₹{(stats.totalPayroll / 100000).toFixed(1)}L</h4>
              <p className="text-muted mb-0">Total Payroll</p>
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
            <Col md={6} className="d-flex align-items-end">
              <CustomButton variant="outline-secondary" className="w-100" onClick={() => { setSelectedDepartment(''); setMonthFilter(new Date()); }}>
                Reset Filters
              </CustomButton>
            </Col>
          </Row>
        </Card.Body>
      </Card>

      {/* Salary Records Table */}
      <Card className="shadow-sm border-0">
        <Card.Header className="bg-white py-3">
          <h5 className="text-primary mb-0">Salary Records</h5>
        </Card.Header>
        <Card.Body className="p-0">
          <div className="table-responsive">
            <Table hover className="mb-0">
              <thead className="bg-light">
                <tr>
                  <th>Employee</th>
                  <th>Month</th>
                  <th>Base Salary</th>
                  <th>Additions</th>
                  <th>Deductions</th>
                  <th>Gross</th>
                  <th>Net</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {salaryRecords.map((record) => (
                  <tr key={record.id}>
                    <td className="fw-bold">{record.employeeName}</td>
                    <td>{record.month}</td>
                    <td>₹{record.baseSalary.toLocaleString()}</td>
                    <td className="text-success">+₹{record.additions.toLocaleString()}</td>
                    <td className="text-danger">-₹{record.deductions.toLocaleString()}</td>
                    <td>
                      <strong>₹{record.grossSalary.toLocaleString()}</strong>
                    </td>
                    <td>
                      <strong className="text-success">
                        ₹{record.netSalary.toLocaleString()}
                      </strong>
                    </td>
                    <td>
                      {record.status === "Generated" ? (
                        <Badge bg="success">
                          <CheckCircle size={12} className="me-1" />
                          Generated
                        </Badge>
                      ) : (
                        <Badge bg="warning">
                          <Clock size={12} className="me-1" />
                          Pending
                        </Badge>
                      )}
                    </td>
                    <td>
                      <CustomButton variant="outline-primary" size="sm" onClick={() => setShowDetailModal(record)}>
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

      {/* Generate Modal */}
      <Modal show={showGenerateModal} onHide={() => setShowGenerateModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Generate Monthly Salary</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Alert variant="info">
            This will generate salary for all active employees for the selected month.
          </Alert>
          <Form.Group>
            <Form.Label>Select Month *</Form.Label>
            <Form.Select
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
            >
              <option value="February 2026">February 2026</option>
              <option value="March 2026">March 2026</option>
              <option value="April 2026">April 2026</option>
            </Form.Select>
          </Form.Group>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowGenerateModal(false)}>
            Cancel
          </Button>
          <Button variant="primary" onClick={handleGenerateSalary}>
            Generate Salary
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Detail Modal */}
      <Modal show={!!showDetailModal} onHide={() => setShowDetailModal(null)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>Salary Details</Modal.Title>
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
                    <strong>Month:</strong>
                    <div className="fs-5">{showDetailModal.month}</div>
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
                  <div className="mb-3 pb-3 border-bottom">
                    <strong>Additions/Allowances:</strong>
                    <span className="float-end">₹{showDetailModal.additions.toLocaleString()}</span>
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
                  <div className="mb-4 pb-4 border-bottom">
                    <strong>Deductions:</strong>
                    <span className="float-end">₹{showDetailModal.deductions.toLocaleString()}</span>
                  </div>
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
                    <strong>Status:</strong>
                    <div>
                      <Badge bg={showDetailModal.status === "Generated" ? "success" : "warning"}>
                        {showDetailModal.status}
                      </Badge>
                    </div>
                  </div>
                </Col>
                <Col md={6}>
                  <div>
                    <strong>Generated Date:</strong>
                    <div>{showDetailModal.generatedDate}</div>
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

export default GenerateSalary;
