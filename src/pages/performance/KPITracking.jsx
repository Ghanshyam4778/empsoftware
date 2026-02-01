import React, { useState } from "react";
import { Card, Row, Col, Table, Badge, Alert, Form, Button, Modal } from "react-bootstrap";
import { useEmployee } from "../../context/hooks";
import CustomButton from "../../components/buttons/CustomButton";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell } from "recharts";
import {
  Target,
  TrendingUp,
  Edit,
  Eye,
  Plus,
} from "lucide-react";

function KPITracking() {
  const { employees } = useEmployee();

  const [kpiData] = useState(() => {
    const kpiList = ["Code Quality Score", "Project Delivery Rate", "Team Contribution", "Customer Satisfaction"];
    const kpis = [];
    (employees || []).forEach((emp, empIdx) => {
      kpiList.forEach((kpi, kpiIdx) => {
        kpis.push({
          id: `kpi_${emp.id || emp.employeeId || empIdx}_${kpiIdx}`,
          employeeId: emp.employeeId || emp.id,
          employeeName: `${emp.firstName || ""} ${emp.lastName || ""}`.trim() || emp.name,
          designation: emp.designation || "Employee",
          kpiName: kpi,
          target: 80 + (kpiIdx * 5),
          actual: 75 + (kpiIdx * 5) + ((empIdx + kpiIdx) % 10),
          weightage: [25, 25, 20, 30][kpiIdx],
          status: ["Achieved", "Near Target", "Exceeded", "Below Target"][(empIdx + kpiIdx) % 4],
        });
      });
    });
    return kpis;
  });

  const [departmentFilter, setDepartmentFilter] = useState("All");
  const [selectedEmployee, setSelectedEmployee] = useState("All");
  const [showDetailModal, setShowDetailModal] = useState(null);
  const [showEditModal, setShowEditModal] = useState(null);
  const [formData, setFormData] = useState({});

  const getStatusBadge = (status) => {
    const variants = {
      Exceeded: "success",
      Achieved: "info",
      "Near Target": "warning",
      "Below Target": "danger",
    };
    return <Badge bg={variants[status] || "secondary"}>{status}</Badge>;
  };

  const getStatusColor = (status) => {
    if (status === "Exceeded") return "#198754";
    if (status === "Achieved") return "#0dcaf0";
    if (status === "Near Target") return "#ffc107";
    return "#dc3545";
  };

  const handleEditKPI = () => {
    alert("KPI updated successfully!");
    setShowEditModal(null);
    setFormData({});
  };

  const chartData = [
    { name: "Target", value: 90 },
    { name: "Actual", value: 85 },
  ];

  return (
    <div style={{ padding: "20px", backgroundColor: "#f8f9fa", minHeight: "100vh" }}>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="text-primary fw-bold">
            <Target className="me-2" /> KPI Tracking
          </h2>
          <p className="text-muted mb-0">Monitor key performance indicators</p>
        </div>
        <CustomButton variant="primary" onClick={() => alert('Open new KPI form')}>
          <Plus size={18} className="me-2" />
          New KPI
        </CustomButton>
      </div>

      {/* Filters */}
      <Card className="shadow-sm border-0 mb-4">
        <Card.Body>
          <Row className="g-3">
            <Col md={6}>
              <Form.Group>
                <Form.Label>Employee</Form.Label>
                <Form.Select
                  value={selectedEmployee}
                  onChange={(e) => setSelectedEmployee(e.target.value)}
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
            <Col md={6} className="d-flex align-items-end">
              <CustomButton
                variant="outline-secondary"
                className="w-100"
                onClick={() => setSelectedEmployee("All")}
              >
                Reset
              </CustomButton>
            </Col>
          </Row>
        </Card.Body>
      </Card>

      {/* KPI Table */}
      <Card className="shadow-sm border-0 mb-4">
        <Card.Header className="bg-white py-3">
          <h5 className="text-primary mb-0">KPI Performance</h5>
        </Card.Header>
        <Card.Body className="p-0">
          <div className="table-responsive">
            <Table hover className="mb-0">
              <thead className="bg-light">
                <tr>
                  <th>Employee</th>
                  <th>KPI</th>
                  <th>Target</th>
                  <th>Actual</th>
                  <th>Achievement %</th>
                  <th>Weightage</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {kpiData.map((kpi) => {
                  const achievement = (kpi.actual / kpi.target) * 100;
                  return (
                    <tr key={kpi.id}>
                      <td className="fw-bold">{kpi.employeeName}</td>
                      <td>{kpi.kpiName}</td>
                      <td>{kpi.target}</td>
                      <td>{kpi.actual}</td>
                      <td>
                        <Badge bg={achievement >= 100 ? "success" : achievement >= 80 ? "info" : "warning"}>
                          {achievement.toFixed(1)}%
                        </Badge>
                      </td>
                      <td>{kpi.weightage}%</td>
                      <td>{getStatusBadge(kpi.status)}</td>
                      <td>
                        <div className="d-flex gap-2">
                        <CustomButton variant="outline-primary" size="sm" onClick={() => setShowDetailModal(kpi)}>
                            <Eye size={14} />
                          </CustomButton>
                          <CustomButton variant="outline-warning" size="sm" onClick={() => {
                            setFormData(kpi);
                            setShowEditModal(kpi.id);
                          }}>
                            <Edit size={14} />
                          </CustomButton>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </Table>
          </div>
        </Card.Body>
      </Card>

      {/* Summary Cards */}
      <Row className="mb-4">
        <Col md={4}>
          <Card className="shadow-sm border-0">
            <Card.Body>
              <h6 className="text-success fw-bold">Exceeded Target</h6>
              <h3 className="text-success">{kpiData.filter((k) => k.status === "Exceeded").length}</h3>
              <small className="text-muted">KPIs achieved above expectations</small>
            </Card.Body>
          </Card>
        </Col>
        <Col md={4}>
          <Card className="shadow-sm border-0">
            <Card.Body>
              <h6 className="text-info fw-bold">Achieved</h6>
              <h3 className="text-info">{kpiData.filter((k) => k.status === "Achieved").length}</h3>
              <small className="text-muted">KPIs met as planned</small>
            </Card.Body>
          </Card>
        </Col>
        <Col md={4}>
          <Card className="shadow-sm border-0">
            <Card.Body>
              <h6 className="text-warning fw-bold">Near Target</h6>
              <h3 className="text-warning">{kpiData.filter((k) => k.status === "Near Target").length}</h3>
              <small className="text-muted">KPIs close to target</small>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Detail Modal */}
      <Modal show={!!showDetailModal} onHide={() => setShowDetailModal(null)}>
        <Modal.Header closeButton>
          <Modal.Title>KPI Details</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {showDetailModal && (
            <div>
              <div className="mb-3">
                <strong>Employee:</strong> {showDetailModal.employeeName}
              </div>
              <div className="mb-3">
                <strong>Designation:</strong> {showDetailModal.designation}
              </div>
              <div className="mb-3">
                <strong>KPI Name:</strong> {showDetailModal.kpiName}
              </div>
              <div className="mb-3">
                <strong>Target:</strong> {showDetailModal.target}
              </div>
              <div className="mb-3">
                <strong>Actual Achievement:</strong> {showDetailModal.actual}
              </div>
              <div className="mb-3">
                <strong>Weightage:</strong> {showDetailModal.weightage}%
              </div>
              <div className="mb-3">
                <strong>Status:</strong> {getStatusBadge(showDetailModal.status)}
              </div>
            </div>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowDetailModal(null)}>
            Close
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Edit Modal */}
      <Modal show={!!showEditModal} onHide={() => setShowEditModal(null)}>
        <Modal.Header closeButton>
          <Modal.Title>Edit KPI</Modal.Title>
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
              <Form.Label>KPI Name</Form.Label>
              <Form.Control
                type="text"
                value={formData.kpiName || ""}
                disabled
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Target</Form.Label>
              <Form.Control
                type="number"
                value={formData.target || ""}
                onChange={(e) => setFormData({ ...formData, target: parseFloat(e.target.value) })}
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Actual Achievement</Form.Label>
              <Form.Control
                type="number"
                value={formData.actual || ""}
                onChange={(e) => setFormData({ ...formData, actual: parseFloat(e.target.value) })}
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Weightage (%)</Form.Label>
              <Form.Control
                type="number"
                value={formData.weightage || ""}
                onChange={(e) => setFormData({ ...formData, weightage: parseFloat(e.target.value) })}
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Status</Form.Label>
              <Form.Select
                value={formData.status || ""}
                onChange={(e) => setFormData({ ...formData, status: e.target.value })}
              >
                <option value="Achieved">Achieved</option>
                <option value="Near Target">Near Target</option>
                <option value="Exceeded">Exceeded</option>
                <option value="Below Target">Below Target</option>
              </Form.Select>
            </Form.Group>
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowEditModal(null)}>
            Cancel
          </Button>
          <Button variant="primary" onClick={handleEditKPI}>
            Update KPI
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
}

export default KPITracking;
