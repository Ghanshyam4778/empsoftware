import React, { useState } from "react";
import { Card, Row, Col, Table, Badge, Form, Button, Modal, ProgressBar } from "react-bootstrap";
import { useEmployee } from "../../context/hooks";
import CustomButton from "../../components/buttons/CustomButton";
import { TrendingUp, Download, Eye, Filter } from "lucide-react";

function PerformanceReport() {
  const { employees } = useEmployee();
  
  const performanceData = (employees || []).map((emp, idx) => {
    const baseRating = 3.5 + (idx % 10) * 0.1;
    return {
      id: `perf_report_${emp.id || emp.employeeId || idx}`,
      employeeId: emp.employeeId || emp.id,
      employeeName: `${emp.firstName || ""} ${emp.lastName || ""}`.trim() || emp.name,
      department: emp.department,
      overallRating: baseRating,
      productivity: baseRating - (idx % 3) * 0.1,
      quality: baseRating + (idx % 2) * 0.1,
      teamwork: baseRating - (idx % 2) * 0.15,
      communication: baseRating - (idx % 3) * 0.1,
      attendance: baseRating + 0.2,
      month: "January 2026",
      status: baseRating >= 4.5 ? "Excellent" : baseRating >= 4 ? "Good" : "Average",
      reviewDate: `2026-01-${(idx % 28) + 1}`,
      reviewer: "Department Manager",
      feedbackSummary: baseRating >= 4.5 ? "Outstanding performance" : "Good performance",
    };
  });

  const [departmentFilter, setDepartmentFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [monthFilter, setMonthFilter] = useState("January 2026");
  const [showDetailModal, setShowDetailModal] = useState(null);
  const [showFilterModal, setShowFilterModal] = useState(false);

  const filteredData = performanceData
    .filter((perf) => departmentFilter === "All" || perf.department === departmentFilter)
    .filter((perf) => statusFilter === "All" || perf.status === statusFilter)
    .filter((perf) => perf.month === monthFilter);

  const stats = {
    totalReviews: filteredData.length,
    excellentCount: filteredData.filter((p) => p.status === "Excellent").length,
    goodCount: filteredData.filter((p) => p.status === "Good").length,
    averageCount: filteredData.filter((p) => p.status === "Average").length,
    averageRating:
      filteredData.length > 0
        ? (filteredData.reduce((sum, p) => sum + p.overallRating, 0) / filteredData.length).toFixed(1)
        : 0,
    averageProductivity:
      filteredData.length > 0
        ? (filteredData.reduce((sum, p) => sum + p.productivity, 0) / filteredData.length).toFixed(1)
        : 0,
    averageQuality:
      filteredData.length > 0
        ? (filteredData.reduce((sum, p) => sum + p.quality, 0) / filteredData.length).toFixed(1)
        : 0,
    departments: [...new Set(performanceData.map((p) => p.department))],
  };

  const handleExport = () => {
    const csvContent = [
      [
        "Employee Name",
        "Department",
        "Overall Rating",
        "Productivity",
        "Quality",
        "Teamwork",
        "Communication",
        "Attendance",
        "Status",
        "Review Date",
        "Reviewer",
      ],
      ...filteredData.map((p) => [
        p.employeeName,
        p.department,
        p.overallRating,
        p.productivity,
        p.quality,
        p.teamwork,
        p.communication,
        p.attendance,
        p.status,
        p.reviewDate,
        p.reviewer,
      ]),
    ]
      .map((e) => e.join(","))
      .join("\n");

    const link = document.createElement("a");
    link.href = "data:text/csv;charset=utf-8," + encodeURIComponent(csvContent);
    link.download = `performance_report_${monthFilter}.csv`;
    link.click();
  };

  return (
    <div style={{ padding: "20px", backgroundColor: "#f8f9fa", minHeight: "100vh" }}>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="text-primary fw-bold">
            <TrendingUp className="me-2" /> Performance Report
          </h2>
          <p className="text-muted mb-0">Employee performance analytics and reviews</p>
        </div>
        <div className="d-flex gap-2">
          <CustomButton variant="secondary" onClick={() => setShowFilterModal(true)}>
            <Filter size={18} className="me-2" />
            Filters
          </CustomButton>
          <CustomButton variant="primary" onClick={handleExport}>
            <Download size={18} className="me-2" />
            Export CSV
          </CustomButton>
        </div>
      </div>

      {/* Statistics */}
      <Row className="mb-4">
        <Col md={3}>
          <Card className="shadow-sm border-0">
            <Card.Body className="text-center">
              <h4 className="text-primary fw-bold">{stats.totalReviews}</h4>
              <p className="text-muted mb-0">Total Reviews</p>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="shadow-sm border-0">
            <Card.Body className="text-center">
              <h4 className="text-success fw-bold">{stats.averageRating}/5</h4>
              <p className="text-muted mb-0">Average Rating</p>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="shadow-sm border-0">
            <Card.Body className="text-center">
              <h4 className="text-info fw-bold">{stats.averageProductivity}/5</h4>
              <p className="text-muted mb-0">Avg Productivity</p>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="shadow-sm border-0">
            <Card.Body className="text-center">
              <h4 className="text-warning fw-bold">{stats.averageQuality}/5</h4>
              <p className="text-muted mb-0">Avg Quality</p>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Performance Category Statistics */}
      <Row className="mb-4">
        <Col md={6}>
          <Card className="shadow-sm border-0">
            <Card.Body>
              <h6 className="text-primary fw-bold mb-3">Performance Distribution</h6>
              <div className="mb-2">
                <div className="d-flex justify-content-between mb-1">
                  <small>Excellent (≥4.5)</small>
                  <small className="fw-bold">{stats.excellentCount}</small>
                </div>
                <ProgressBar
                  now={(stats.excellentCount / stats.totalReviews * 100) || 0}
                  className="mb-2"
                  variant="success"
                />
              </div>
              <div className="mb-2">
                <div className="d-flex justify-content-between mb-1">
                  <small>Good (4.0-4.4)</small>
                  <small className="fw-bold">{stats.goodCount}</small>
                </div>
                <ProgressBar
                  now={(stats.goodCount / stats.totalReviews * 100) || 0}
                  className="mb-2"
                  variant="info"
                />
              </div>
              <div>
                <div className="d-flex justify-content-between mb-1">
                  <small>Average (&lt;4.0)</small>
                  <small className="fw-bold">{stats.averageCount}</small>
                </div>
                <ProgressBar
                  now={(stats.averageCount / stats.totalReviews * 100) || 0}
                  variant="warning"
                />
              </div>
            </Card.Body>
          </Card>
        </Col>
        <Col md={6}>
          <Card className="shadow-sm border-0">
            <Card.Body>
              <h6 className="text-primary fw-bold mb-3">Performance Metrics Breakdown</h6>
              <div className="mb-2">
                <div className="d-flex justify-content-between mb-1">
                  <small className="fw-bold">Productivity</small>
                  <small>{stats.averageProductivity}/5</small>
                </div>
                <ProgressBar
                  now={(stats.averageProductivity / 5) * 100}
                  className="mb-2"
                  variant="info"
                />
              </div>
              <div className="mb-2">
                <div className="d-flex justify-content-between mb-1">
                  <small className="fw-bold">Quality</small>
                  <small>{stats.averageQuality}/5</small>
                </div>
                <ProgressBar
                  now={(stats.averageQuality / 5) * 100}
                  className="mb-2"
                  variant="success"
                />
              </div>
              <div>
                <div className="d-flex justify-content-between mb-1">
                  <small className="fw-bold">Communication</small>
                  <small>
                    {(
                      filteredData.reduce((sum, p) => sum + p.communication, 0) / filteredData.length || 0
                    ).toFixed(1)}/5
                  </small>
                </div>
                <ProgressBar
                  now={
                    ((filteredData.reduce((sum, p) => sum + p.communication, 0) / filteredData.length || 0) / 5) * 100
                  }
                  variant="warning"
                />
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Performance Report Table */}
      <Card className="shadow-sm border-0">
        <Card.Header className="bg-white py-3">
          <h5 className="text-primary mb-0">Performance Reviews - {monthFilter}</h5>
        </Card.Header>
        <Card.Body className="p-0">
          {filteredData.length > 0 ? (
            <div className="table-responsive">
              <Table hover className="mb-0">
                <thead className="bg-light">
                  <tr>
                    <th>Employee Name</th>
                    <th>Department</th>
                    <th>Overall</th>
                    <th>Productivity</th>
                    <th>Quality</th>
                    <th>Teamwork</th>
                    <th>Communication</th>
                    <th>Attendance</th>
                    <th>Status</th>
                    <th>Details</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredData.map((perf) => (
                    <tr key={perf.id}>
                      <td className="fw-bold">{perf.employeeName}</td>
                      <td>{perf.department}</td>
                      <td>
                        <div className="d-flex align-items-center gap-2">
                          <ProgressBar
                            now={(perf.overallRating / 5) * 100}
                            className="flex-grow-1"
                            variant={perf.overallRating >= 4.5 ? "success" : perf.overallRating >= 4 ? "info" : "warning"}
                            style={{ height: "20px", minWidth: "40px" }}
                          />
                          <span className="fw-bold">{perf.overallRating}</span>
                        </div>
                      </td>
                      <td>
                        <Badge bg={perf.productivity >= 4.5 ? "success" : "info"}>{perf.productivity}</Badge>
                      </td>
                      <td>
                        <Badge bg={perf.quality >= 4.5 ? "success" : "info"}>{perf.quality}</Badge>
                      </td>
                      <td>
                        <Badge bg={perf.teamwork >= 4.5 ? "success" : "info"}>{perf.teamwork}</Badge>
                      </td>
                      <td>
                        <Badge bg={perf.communication >= 4.5 ? "success" : "info"}>{perf.communication}</Badge>
                      </td>
                      <td>
                        <Badge bg={perf.attendance >= 4.5 ? "success" : "info"}>{perf.attendance}</Badge>
                      </td>
                      <td>
                        <Badge
                          bg={
                            perf.status === "Excellent"
                              ? "success"
                              : perf.status === "Good"
                              ? "info"
                              : "warning"
                          }
                        >
                          {perf.status}
                        </Badge>
                      </td>
                      <td>
                        <CustomButton
                          variant="outline-primary"
                          size="sm"
                          onClick={() => setShowDetailModal(perf)}
                        >
                          <Eye size={14} />
                        </CustomButton>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </div>
          ) : (
            <div className="p-4 text-center text-muted">
              <p>No performance records found for selected filters</p>
            </div>
          )}
        </Card.Body>
      </Card>

      {/* Filter Modal */}
      <Modal show={showFilterModal} onHide={() => setShowFilterModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Report Filters</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form.Group className="mb-3">
            <Form.Label>Department</Form.Label>
            <Form.Select value={departmentFilter} onChange={(e) => setDepartmentFilter(e.target.value)}>
              <option value="All">All Departments</option>
              {stats.departments.map((dept) => (
                <option key={dept} value={dept}>
                  {dept}
                </option>
              ))}
            </Form.Select>
          </Form.Group>
          <Form.Group className="mb-3">
            <Form.Label>Performance Status</Form.Label>
            <Form.Select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
              <option value="All">All</option>
              <option value="Excellent">Excellent</option>
              <option value="Good">Good</option>
              <option value="Average">Average</option>
            </Form.Select>
          </Form.Group>
          <Form.Group className="mb-3">
            <Form.Label>Month</Form.Label>
            <Form.Select value={monthFilter} onChange={(e) => setMonthFilter(e.target.value)}>
              <option value="January 2026">January 2026</option>
              <option value="February 2026">February 2026</option>
              <option value="March 2026">March 2026</option>
              <option value="December 2025">December 2025</option>
            </Form.Select>
          </Form.Group>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowFilterModal(false)}>
            Close
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Detail Modal */}
      <Modal show={!!showDetailModal} onHide={() => setShowDetailModal(null)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>Performance Review Details</Modal.Title>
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
                  <strong>Department:</strong>
                  <div>{showDetailModal.department}</div>
                </Col>
              </Row>
              <Row className="mb-3">
                <Col md={6}>
                  <strong>Review Date:</strong>
                  <div>{showDetailModal.reviewDate}</div>
                </Col>
                <Col md={6}>
                  <strong>Reviewer:</strong>
                  <div>{showDetailModal.reviewer}</div>
                </Col>
              </Row>
              <Row className="mb-3">
                <Col md={12}>
                  <strong>Overall Status:</strong>
                  <div>
                    <Badge
                      bg={
                        showDetailModal.status === "Excellent"
                          ? "success"
                          : showDetailModal.status === "Good"
                          ? "info"
                          : "warning"
                      }
                      className="fs-6"
                    >
                      {showDetailModal.status}
                    </Badge>
                  </div>
                </Col>
              </Row>
              <Row className="mb-3">
                <Col md={12}>
                  <strong>Overall Rating:</strong>
                  <div>
                    <ProgressBar
                      now={(showDetailModal.overallRating / 5) * 100}
                      label={`${showDetailModal.overallRating}/5`}
                      variant={
                        showDetailModal.overallRating >= 4.5
                          ? "success"
                          : showDetailModal.overallRating >= 4
                          ? "info"
                          : "warning"
                      }
                    />
                  </div>
                </Col>
              </Row>
              <Row className="mb-3">
                <Col md={6}>
                  <strong>Productivity:</strong>
                  <div>
                    <ProgressBar
                      now={(showDetailModal.productivity / 5) * 100}
                      label={`${showDetailModal.productivity}/5`}
                      variant="info"
                    />
                  </div>
                </Col>
                <Col md={6}>
                  <strong>Quality:</strong>
                  <div>
                    <ProgressBar
                      now={(showDetailModal.quality / 5) * 100}
                      label={`${showDetailModal.quality}/5`}
                      variant="success"
                    />
                  </div>
                </Col>
              </Row>
              <Row className="mb-3">
                <Col md={6}>
                  <strong>Teamwork:</strong>
                  <div>
                    <ProgressBar
                      now={(showDetailModal.teamwork / 5) * 100}
                      label={`${showDetailModal.teamwork}/5`}
                      variant="info"
                    />
                  </div>
                </Col>
                <Col md={6}>
                  <strong>Communication:</strong>
                  <div>
                    <ProgressBar
                      now={(showDetailModal.communication / 5) * 100}
                      label={`${showDetailModal.communication}/5`}
                      variant="warning"
                    />
                  </div>
                </Col>
              </Row>
              <Row className="mb-3">
                <Col md={12}>
                  <strong>Attendance:</strong>
                  <div>
                    <ProgressBar
                      now={(showDetailModal.attendance / 5) * 100}
                      label={`${showDetailModal.attendance}/5`}
                      variant="success"
                    />
                  </div>
                </Col>
              </Row>
              <Row>
                <Col md={12}>
                  <strong>Feedback Summary:</strong>
                  <div className="alert alert-light mt-2">{showDetailModal.feedbackSummary}</div>
                </Col>
              </Row>
            </div>
          )}
        </Modal.Body>
      </Modal>
    </div>
  );
}

export default PerformanceReport;
