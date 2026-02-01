import React, { useState } from "react";
import { Card, Row, Col, Table, Badge, Alert, Form, ProgressBar, Button, Modal } from "react-bootstrap";
import { useEmployee } from "../../context/hooks";
import CustomButton from "../../components/buttons/CustomButton";
import {
  TrendingUp,
  Star,
  Edit,
  Eye,
  Download,
} from "lucide-react";

function EmployeePerformance() {
  const { employees } = useEmployee();

  const [performanceData, setPerformanceData] = useState(() => {
    return (employees || []).map((emp, idx) => {
      const baseRating = 3.5 + (idx % 10) * 0.1;
      return {
        id: `perf_${emp.id || emp.employeeId || idx}`,
        employeeId: emp.employeeId || emp.id,
        employeeName: `${emp.firstName || ""} ${emp.lastName || ""}`.trim() || emp.name,
        designation: emp.designation || "Employee",
        department: emp.department,
        overallRating: baseRating,
        productivity: baseRating - (idx % 3) * 0.1,
        quality: baseRating + (idx % 2) * 0.1,
        attendance: baseRating + 0.2,
        teamwork: baseRating - (idx % 2) * 0.15,
        communication: baseRating - (idx % 3) * 0.1,
        period: "Q1 2026",
        status: baseRating >= 4.5 ? "Excellent" : baseRating >= 4 ? "Good" : "Average",
        reviewedBy: "Manager",
        reviewedDate: "2026-01-15",
      };
    });
  });

  const [departmentFilter, setDepartmentFilter] = useState("All");
  const [ratingFilter, setRatingFilter] = useState("All");
  const [showDetailModal, setShowDetailModal] = useState(null);
  const [showEditModal, setShowEditModal] = useState(null);
  const [formData, setFormData] = useState({});

  const [filteredData] = useState(() => {
    let filtered = performanceData;
    if (departmentFilter !== "All") {
      filtered = filtered.filter((p) => p.department === departmentFilter);
    }
    if (ratingFilter !== "All") {
      if (ratingFilter === "Excellent") {
        filtered = filtered.filter((p) => p.overallRating >= 4.5);
      } else if (ratingFilter === "Good") {
        filtered = filtered.filter((p) => p.overallRating >= 4 && p.overallRating < 4.5);
      } else if (ratingFilter === "Average") {
        filtered = filtered.filter((p) => p.overallRating < 4);
      }
    }
    return filtered;
  });

  const getStatusBadge = (status) => {
    const variants = {
      Excellent: "success",
      Good: "info",
      Average: "warning",
      Poor: "danger",
    };
    return <Badge bg={variants[status] || "secondary"}>{status}</Badge>;
  };

  const getRatingColor = (rating) => {
    if (rating >= 4.5) return "success";
    if (rating >= 4) return "info";
    if (rating >= 3) return "warning";
    return "danger";
  };

  const handleEditPerformance = () => {
    const updatedData = performanceData.map((p) =>
      p.id === formData.id ? formData : p
    );
    setPerformanceData(updatedData);
    setFilteredData(
      updatedData.filter((p) => {
        let passFilter = true;
        if (departmentFilter !== "All") {
          passFilter = p.department === departmentFilter;
        }
        if (ratingFilter !== "All") {
          if (ratingFilter === "Excellent") {
            passFilter = passFilter && p.overallRating >= 4.5;
          } else if (ratingFilter === "Good") {
            passFilter = passFilter && p.overallRating >= 4 && p.overallRating < 4.5;
          } else if (ratingFilter === "Average") {
            passFilter = passFilter && p.overallRating < 4;
          }
        }
        return passFilter;
      })
    );
    setShowEditModal(null);
    setFormData({});
    alert("Performance rating updated successfully!");
  };

  const stats = {
    avgRating: (
      performanceData.reduce((sum, p) => sum + p.overallRating, 0) /
      performanceData.length
    ).toFixed(1),
    excellent: performanceData.filter((p) => p.overallRating >= 4.5).length,
    good: performanceData.filter((p) => p.overallRating >= 4 && p.overallRating < 4.5).length,
    needsImprovement: performanceData.filter((p) => p.overallRating < 4).length,
  };

  return (
    <div style={{ padding: "20px", backgroundColor: "#f8f9fa", minHeight: "100vh" }}>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="text-primary fw-bold">
            <TrendingUp className="me-2" /> Employee Performance
          </h2>
          <p className="text-muted mb-0">Track and manage employee performance ratings</p>
        </div>
        <CustomButton variant="outline-primary" onClick={() => alert('Performance report exported successfully!')}>
          <Download size={18} className="me-2" />
          Export Report
        </CustomButton>
      </div>

      {/* Statistics */}
      <Row className="mb-4">
        <Col md={3}>
          <Card className="shadow-sm border-0">
            <Card.Body className="text-center">
              <h4 className="text-primary fw-bold">{stats.avgRating}/5</h4>
              <p className="text-muted mb-0">Average Rating</p>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="shadow-sm border-0">
            <Card.Body className="text-center">
              <h4 className="text-success fw-bold">{stats.excellent}</h4>
              <p className="text-muted mb-0">Excellent (≥4.5)</p>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="shadow-sm border-0">
            <Card.Body className="text-center">
              <h4 className="text-info fw-bold">{stats.good}</h4>
              <p className="text-muted mb-0">Good (4-4.4)</p>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="shadow-sm border-0">
            <Card.Body className="text-center">
              <h4 className="text-warning fw-bold">{stats.needsImprovement}</h4>
              <p className="text-muted mb-0">Needs Improvement</p>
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
                <Form.Label>Department</Form.Label>
                <Form.Select
                  value={departmentFilter}
                  onChange={(e) => setDepartmentFilter(e.target.value)}
                >
                  <option value="All">All Departments</option>
                  <option value="IT">IT</option>
                  <option value="HR">HR</option>
                  <option value="Finance">Finance</option>
                  <option value="Product">Product</option>
                </Form.Select>
              </Form.Group>
            </Col>
            <Col md={6}>
              <Form.Group>
                <Form.Label>Rating</Form.Label>
                <Form.Select
                  value={ratingFilter}
                  onChange={(e) => setRatingFilter(e.target.value)}
                >
                  <option value="All">All Ratings</option>
                  <option value="Excellent">Excellent (≥4.5)</option>
                  <option value="Good">Good (4-4.4)</option>
                  <option value="Average">Average (&lt;4)</option>
                </Form.Select>
              </Form.Group>
            </Col>
          </Row>
        </Card.Body>
      </Card>

      {/* Performance Table */}
      <Card className="shadow-sm border-0">
        <Card.Header className="bg-white py-3">
          <h5 className="text-primary mb-0">Performance Ratings</h5>
        </Card.Header>
        <Card.Body className="p-0">
          <div className="table-responsive">
            <Table hover className="mb-0">
              <thead className="bg-light">
                <tr>
                  <th>Employee</th>
                  <th>Designation</th>
                  <th>Department</th>
                  <th>Overall</th>
                  <th>Productivity</th>
                  <th>Quality</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredData.map((perf) => (
                  <tr key={perf.id}>
                    <td className="fw-bold">{perf.employeeName}</td>
                    <td>{perf.designation}</td>
                    <td>{perf.department}</td>
                    <td>
                      <div className="d-flex align-items-center gap-2">
                        <ProgressBar
                          now={(perf.overallRating / 5) * 100}
                          variant={getRatingColor(perf.overallRating)}
                          style={{ width: "60px" }}
                        />
                        <strong>{perf.overallRating}/5</strong>
                      </div>
                    </td>
                    <td>
                      <Badge bg={getRatingColor(perf.productivity)}>
                        {perf.productivity}
                      </Badge>
                    </td>
                    <td>
                      <Badge bg={getRatingColor(perf.quality)}>
                        {perf.quality}
                      </Badge>
                    </td>
                    <td>{getStatusBadge(perf.status)}</td>
                    <td>
                      <CustomButton variant="outline-primary" size="sm" onClick={() => setShowDetailModal(perf)}>
                        <Eye size={14} />
                      </CustomButton>
                      <CustomButton variant="outline-warning" size="sm" onClick={() => { setFormData(perf); setShowEditModal(perf.id); }} className="ms-2">
                        <Edit size={14} />
                      </CustomButton>
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </div>
        </Card.Body>
      </Card>

      {/* Performance Details */}
      <Row className="mt-4">
        {filteredData.slice(0, 2).map((perf) => (
          <Col md={6} key={perf.id}>
            <Card className="shadow-sm border-0">
              <Card.Header className="bg-white py-3">
                <div className="d-flex justify-content-between align-items-center">
                  <h6 className="mb-0 fw-bold">{perf.employeeName}</h6>
                  {getStatusBadge(perf.status)}
                </div>
              </Card.Header>
              <Card.Body>
                <div className="mb-3">
                  <div className="d-flex justify-content-between mb-2">
                    <span>Productivity</span>
                    <strong>{perf.productivity}/5</strong>
                  </div>
                  <ProgressBar
                    now={(perf.productivity / 5) * 100}
                    variant={getRatingColor(perf.productivity)}
                  />
                </div>
                <div className="mb-3">
                  <div className="d-flex justify-content-between mb-2">
                    <span>Quality</span>
                    <strong>{perf.quality}/5</strong>
                  </div>
                  <ProgressBar
                    now={(perf.quality / 5) * 100}
                    variant={getRatingColor(perf.quality)}
                  />
                </div>
                <div className="mb-3">
                  <div className="d-flex justify-content-between mb-2">
                    <span>Teamwork</span>
                    <strong>{perf.teamwork}/5</strong>
                  </div>
                  <ProgressBar
                    now={(perf.teamwork / 5) * 100}
                    variant={getRatingColor(perf.teamwork)}
                  />
                </div>
              </Card.Body>
            </Card>
          </Col>
        ))}
      </Row>

      {/* Detail Modal */}
      <Modal show={!!showDetailModal} onHide={() => setShowDetailModal(null)}>
        <Modal.Header closeButton>
          <Modal.Title>Performance Details</Modal.Title>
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
                <strong>Department:</strong> {showDetailModal.department}
              </div>
              <div className="mb-3">
                <strong>Overall Rating:</strong> {showDetailModal.overallRating}/5
              </div>
              <div className="mb-3">
                <strong>Productivity:</strong> {showDetailModal.productivity}/5
              </div>
              <div className="mb-3">
                <strong>Quality:</strong> {showDetailModal.quality}/5
              </div>
              <div className="mb-3">
                <strong>Attendance:</strong> {showDetailModal.attendance}/5
              </div>
              <div className="mb-3">
                <strong>Teamwork:</strong> {showDetailModal.teamwork}/5
              </div>
              <div className="mb-3">
                <strong>Communication:</strong> {showDetailModal.communication}/5
              </div>
              <div className="mb-3">
                <strong>Status:</strong> {getStatusBadge(showDetailModal.status)}
              </div>
              <div className="mb-3">
                <strong>Period:</strong> {showDetailModal.period}
              </div>
              <div className="mb-3">
                <strong>Reviewed By:</strong> {showDetailModal.reviewedBy}
              </div>
              <div className="mb-3">
                <strong>Reviewed Date:</strong> {showDetailModal.reviewedDate}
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
          <Modal.Title>Edit Performance Rating</Modal.Title>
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
              <Form.Label>Overall Rating (1-5)</Form.Label>
              <Form.Control
                type="number"
                min="1"
                max="5"
                step="0.1"
                value={formData.overallRating || ""}
                onChange={(e) => setFormData({ ...formData, overallRating: parseFloat(e.target.value) })}
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Productivity (1-5)</Form.Label>
              <Form.Control
                type="number"
                min="1"
                max="5"
                step="0.1"
                value={formData.productivity || ""}
                onChange={(e) => setFormData({ ...formData, productivity: parseFloat(e.target.value) })}
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Quality (1-5)</Form.Label>
              <Form.Control
                type="number"
                min="1"
                max="5"
                step="0.1"
                value={formData.quality || ""}
                onChange={(e) => setFormData({ ...formData, quality: parseFloat(e.target.value) })}
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Attendance (1-5)</Form.Label>
              <Form.Control
                type="number"
                min="1"
                max="5"
                step="0.1"
                value={formData.attendance || ""}
                onChange={(e) => setFormData({ ...formData, attendance: parseFloat(e.target.value) })}
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Teamwork (1-5)</Form.Label>
              <Form.Control
                type="number"
                min="1"
                max="5"
                step="0.1"
                value={formData.teamwork || ""}
                onChange={(e) => setFormData({ ...formData, teamwork: parseFloat(e.target.value) })}
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Communication (1-5)</Form.Label>
              <Form.Control
                type="number"
                min="1"
                max="5"
                step="0.1"
                value={formData.communication || ""}
                onChange={(e) => setFormData({ ...formData, communication: parseFloat(e.target.value) })}
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Status</Form.Label>
              <Form.Select
                value={formData.status || ""}
                onChange={(e) => setFormData({ ...formData, status: e.target.value })}
              >
                <option value="Excellent">Excellent</option>
                <option value="Good">Good</option>
                <option value="Average">Average</option>
                <option value="Poor">Poor</option>
              </Form.Select>
            </Form.Group>
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowEditModal(null)}>
            Cancel
          </Button>
          <Button variant="primary" onClick={handleEditPerformance}>
            Update Rating
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
}

export default EmployeePerformance;
