import React, { useState } from "react";
import { Card, Row, Col, Table, Badge, Alert, Form, Button, Modal } from "react-bootstrap";
import { useEmployee } from "../../context/hooks";
import CustomButton from "../../components/buttons/CustomButton";
import { FileText, Download, Eye, Printer } from "lucide-react";

function Payslips() {
  const { employees } = useEmployee();

  const [payslips, setPayslips] = useState(() => {
    return (employees || []).map((emp, idx) => {
      const baseSalary = 60000 + (idx * 5000);
      const hra = Math.round(baseSalary * 0.15);
      const da = Math.round(baseSalary * 0.1);
      const allowance = 5000 + (idx * 500);
      const grossSalary = baseSalary + hra + da + allowance;
      const pf = Math.round(baseSalary * 0.025);
      const tax = Math.round(grossSalary * 0.1);
      const other = Math.round(grossSalary * 0.02);
      const totalDeduction = pf + tax + other;
      const netSalary = grossSalary - totalDeduction;
      return {
        id: `pay_${emp.id || emp.employeeId || idx}`,
        employeeId: emp.employeeId || emp.id,
        employeeName: `${emp.firstName || ""} ${emp.lastName || ""}`.trim() || emp.name,
        month: "January 2026",
        baseSalary,
        hra,
        da,
        allowance,
        grossSalary,
        pf,
        tax,
        other,
        totalDeduction,
        netSalary,
        generatedDate: "2026-01-31",
      };
    });
  });

  const [filteredSlips, setFilteredSlips] = useState(payslips);
  const [monthFilter, setMonthFilter] = useState("January 2026");
  const [employeeFilter, setEmployeeFilter] = useState("All");
  const [showDetailModal, setShowDetailModal] = useState(null);

  const handleDownloadPayslip = (payslipId) => {
    alert("Payslip PDF downloaded!");
  };

  const stats = {
    total: payslips.length,
    totalPayroll: payslips.reduce((sum, p) => sum + p.grossSalary, 0),
    totalDeductions: payslips.reduce((sum, p) => sum + p.totalDeduction, 0),
    totalNet: payslips.reduce((sum, p) => sum + p.netSalary, 0),
  };

  return (
    <div style={{ padding: "20px", backgroundColor: "#f8f9fa", minHeight: "100vh" }}>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="text-primary fw-bold">
            <FileText className="me-2" /> Payslips
          </h2>
          <p className="text-muted mb-0">View and manage employee payslips</p>
        </div>
        <CustomButton variant="outline-primary" onClick={() => alert('Downloading all payslips...')}>
          <Download size={18} className="me-2" />
          Bulk Download
        </CustomButton>
      </div>

      {/* Statistics */}
      <Row className="mb-4">
        <Col md={3}>
          <Card className="shadow-sm border-0">
            <Card.Body className="text-center">
              <h4 className="text-primary fw-bold">{stats.total}</h4>
              <p className="text-muted mb-0">Total Payslips</p>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="shadow-sm border-0">
            <Card.Body className="text-center">
              <h4 className="text-success fw-bold">₹{(stats.totalPayroll / 100000).toFixed(1)}L</h4>
              <p className="text-muted mb-0">Total Gross</p>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="shadow-sm border-0">
            <Card.Body className="text-center">
              <h4 className="text-warning fw-bold">₹{(stats.totalDeductions / 10000).toFixed(1)}K</h4>
              <p className="text-muted mb-0">Total Deductions</p>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="shadow-sm border-0">
            <Card.Body className="text-center">
              <h4 className="text-info fw-bold">₹{(stats.totalNet / 100000).toFixed(1)}L</h4>
              <p className="text-muted mb-0">Total Net</p>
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
            <Col md={6}>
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
          </Row>
        </Card.Body>
      </Card>

      {/* Payslips Table */}
      <Card className="shadow-sm border-0">
        <Card.Header className="bg-white py-3">
          <h5 className="text-primary mb-0">Payslip List</h5>
        </Card.Header>
        <Card.Body className="p-0">
          <div className="table-responsive">
            <Table hover className="mb-0">
              <thead className="bg-light">
                <tr>
                  <th>Employee</th>
                  <th>Month</th>
                  <th>Gross Salary</th>
                  <th>Deductions</th>
                  <th>Net Salary</th>
                  <th>Generated Date</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {payslips.map((slip) => (
                  <tr key={slip.id}>
                    <td className="fw-bold">{slip.employeeName}</td>
                    <td>{slip.month}</td>
                    <td>
                      <strong>₹{slip.grossSalary.toLocaleString()}</strong>
                    </td>
                    <td className="text-danger">
                      -₹{slip.totalDeduction.toLocaleString()}
                    </td>
                    <td>
                      <strong className="text-success">
                        ₹{slip.netSalary.toLocaleString()}
                      </strong>
                    </td>
                    <td>{slip.generatedDate}</td>
                    <td>
                      <div className="d-flex gap-2">
                        <CustomButton
                          variant="outline-primary"
                          size="sm"
                          onClick={() => setShowDetailModal(slip)}
                        >
                          <Eye size={14} />
                        </CustomButton>
                        <CustomButton
                          variant="outline-info"
                          size="sm"
                          onClick={() => handleDownloadPayslip(slip.id)}
                        >
                          <Download size={14} />
                        </CustomButton>
                        <CustomButton variant="outline-secondary" size="sm" onClick={() => alert(`Printing payslip for ${slip.employeeName}...`)}>
                          <Printer size={14} />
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

      {/* Detail Modal */}
      <Modal show={!!showDetailModal} onHide={() => setShowDetailModal(null)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>Payslip Details</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {showDetailModal && (
            <div>
              <Row className="mb-4 pb-3 border-bottom">
                <Col md={6}>
                  <div>
                    <strong>Employee Name:</strong>
                    <div>{showDetailModal.employeeName}</div>
                  </div>
                </Col>
                <Col md={6}>
                  <div>
                    <strong>Month:</strong>
                    <div>{showDetailModal.month}</div>
                  </div>
                </Col>
              </Row>

              <Row className="mb-4">
                <Col md={6}>
                  <h6 className="fw-bold text-success mb-3">Earnings</h6>
                  <div className="mb-2">
                    <strong>Base Salary:</strong>
                    <span className="float-end">₹{showDetailModal.baseSalary}</span>
                  </div>
                  <div className="mb-2">
                    <strong>HRA:</strong>
                    <span className="float-end">₹{showDetailModal.hra}</span>
                  </div>
                  <div className="mb-2">
                    <strong>DA:</strong>
                    <span className="float-end">₹{showDetailModal.da}</span>
                  </div>
                  <div className="mb-3 pb-3 border-bottom">
                    <strong>Allowance:</strong>
                    <span className="float-end">₹{showDetailModal.allowance}</span>
                  </div>
                  <div className="fw-bold">
                    <strong>Gross Salary:</strong>
                    <span className="float-end text-success">
                      ₹{showDetailModal.grossSalary}
                    </span>
                  </div>
                </Col>
                <Col md={6}>
                  <h6 className="fw-bold text-danger mb-3">Deductions</h6>
                  <div className="mb-2">
                    <strong>PF:</strong>
                    <span className="float-end">₹{showDetailModal.pf}</span>
                  </div>
                  <div className="mb-2">
                    <strong>Income Tax:</strong>
                    <span className="float-end">₹{showDetailModal.tax}</span>
                  </div>
                  <div className="mb-3 pb-3 border-bottom">
                    <strong>Other:</strong>
                    <span className="float-end">₹{showDetailModal.other}</span>
                  </div>
                  <div className="fw-bold mb-3">
                    <strong>Total Deduction:</strong>
                    <span className="float-end text-danger">
                      ₹{showDetailModal.totalDeduction}
                    </span>
                  </div>
                  <div className="fw-bold py-2 border-top border-bottom">
                    <strong>Net Salary (Take Home):</strong>
                    <span className="float-end text-success">
                      ₹{showDetailModal.netSalary}
                    </span>
                  </div>
                </Col>
              </Row>
            </div>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="outline-primary" onClick={() => alert("Printing...")}>
            <Printer size={16} className="me-2" />
            Print
          </Button>
          <Button
            variant="primary"
            onClick={() => {
              alert("Downloaded!");
              setShowDetailModal(null);
            }}
          >
            <Download size={16} className="me-2" />
            Download
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
}

export default Payslips;
