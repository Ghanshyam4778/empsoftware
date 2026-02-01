import React, { useState } from "react";
import { Card, Row, Col, Table, Badge, Alert, Form, Button, Modal } from "react-bootstrap";
import { useEmployee } from "../../context/hooks";
import CustomButton from "../../components/buttons/CustomButton";
import { Star, Plus, Edit, Eye, MessageSquare } from "lucide-react";

function RatingsReviews() {
  const { employees } = useEmployee();

  const [reviews, setReviews] = useState(() => {
    const strengths = [["Technical Skills", "Leadership"], ["Communication", "Teamwork"], ["Problem Solving", "Innovation"]];
    const improvements = [["Communication"], ["Time Management"], ["Delegation"]];
    return (employees || []).map((emp, idx) => ({
      id: `review_${emp.id || emp.employeeId || idx}`,
      employeeId: emp.employeeId || emp.id,
      employeeName: `${emp.firstName || ""} ${emp.lastName || ""}`.trim() || emp.name,
      reviewerName: "Manager",
      rating: 3.5 + (idx % 10) * 0.1,
      reviewDate: "2026-01-15",
      feedback: ["Excellent performance and great teamwork", "Good overall performance", "Strong technical skills"][idx % 3],
      strengths: strengths[idx % strengths.length],
      areasForImprovement: improvements[idx % improvements.length],
      status: ["Completed", "Pending"][idx % 2],
    }));
  });

  const [filteredReviews, setFilteredReviews] = useState(reviews);
  const [statusFilter, setStatusFilter] = useState("All");
  const [selectedReview, setSelectedReview] = useState(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(null);
  const [formData, setFormData] = useState({});

  const getStatusBadge = (status) => {
    const variants = {
      Completed: "success",
      Pending: "warning",
      "In Progress": "info",
    };
    return <Badge bg={variants[status] || "secondary"}>{status}</Badge>;
  };

  const getRatingColor = (rating) => {
    if (rating >= 4.5) return "success";
    if (rating >= 4) return "info";
    if (rating >= 3) return "warning";
    return "danger";
  };

  const stats = {
    avgRating: (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1),
    excellent: reviews.filter((r) => r.rating >= 4.5).length,
    good: reviews.filter((r) => r.rating >= 4 && r.rating < 4.5).length,
  };

  const renderStars = (rating) => {
    return (
      <div className="d-flex gap-1">
        {[...Array(5)].map((_, i) => (
          <Star
            key={i}
            size={16}
            className={i < Math.floor(rating) ? "text-warning" : "text-muted"}
            fill={i < Math.floor(rating) ? "#ffc107" : "none"}
          />
        ))}
      </div>
    );
  };

  const handleEditReview = () => {
    const updatedReviews = reviews.map(r => 
      r.id === formData.id ? formData : r
    );
    setReviews(updatedReviews);
    setShowEditModal(null);
    setFormData({});
    alert("Review updated successfully!");
  };

  const handleAddReview = (e) => {
    e.preventDefault();
    if (!formData.employeeName || !formData.rating) {
      alert("Please fill all required fields");
      return;
    }

    const newReview = {
      id: `review_${Date.now()}`,
      employeeName: formData.employeeName,
      employeeId: formData.employeeId,
      reviewerName: "Manager",
      rating: formData.rating,
      reviewDate: formData.reviewDate || new Date().toISOString().split('T')[0],
      feedback: formData.feedback || "",
      strengths: formData.strengths ? formData.strengths.split(",").map(s => s.trim()) : [],
      areasForImprovement: formData.areasForImprovement ? formData.areasForImprovement.split(",").map(a => a.trim()) : [],
      status: "Completed",
    };

    setReviews([...reviews, newReview]);
    setShowAddModal(false);
    setFormData({});
    alert("Review added successfully!");
  };

  return (
    <div style={{ padding: "20px", backgroundColor: "#f8f9fa", minHeight: "100vh" }}>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="text-primary fw-bold">
            <Star className="me-2" /> Ratings & Reviews
          </h2>
          <p className="text-muted mb-0">Manage employee reviews and feedback</p>
        </div>
        <CustomButton variant="primary" onClick={() => {
          setFormData({});
          setShowAddModal(true);
        }}>
          <Plus size={18} className="me-2" />
          New Review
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
              <p className="text-muted mb-0">Excellent (4.5+)</p>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="shadow-sm border-0">
            <Card.Body className="text-center">
              <h4 className="text-info fw-bold">{stats.good}</h4>
              <p className="text-muted mb-0">Good (4.0-4.4)</p>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="shadow-sm border-0">
            <Card.Body className="text-center">
              <h4 className="text-warning fw-bold">{reviews.length}</h4>
              <p className="text-muted mb-0">Total Reviews</p>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Filters */}
      <Card className="shadow-sm border-0 mb-4">
        <Card.Body>
          <Row className="g-3">
            <Col md={12}>
              <Form.Group>
                <Form.Label>Status Filter</Form.Label>
                <Form.Select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                >
                  <option value="All">All Status</option>
                  <option value="Completed">Completed</option>
                  <option value="Pending">Pending</option>
                  <option value="In Progress">In Progress</option>
                </Form.Select>
              </Form.Group>
            </Col>
          </Row>
        </Card.Body>
      </Card>

      {/* Reviews Table */}
      <Card className="shadow-sm border-0">
        <Card.Header className="bg-white py-3">
          <h5 className="text-primary mb-0">Employee Reviews</h5>
        </Card.Header>
        <Card.Body className="p-0">
          <div className="table-responsive">
            <Table hover className="mb-0">
              <thead className="bg-light">
                <tr>
                  <th>Employee</th>
                  <th>Reviewer</th>
                  <th>Rating</th>
                  <th>Review Date</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {reviews.map((review) => (
                  <tr key={review.id}>
                    <td className="fw-bold">{review.employeeName}</td>
                    <td>{review.reviewerName}</td>
                    <td>
                      <div className="d-flex align-items-center gap-2">
                        {renderStars(review.rating)}
                        <strong className="text-muted">{review.rating}/5</strong>
                      </div>
                    </td>
                    <td>{new Date(review.reviewDate).toLocaleDateString()}</td>
                    <td>{getStatusBadge(review.status)}</td>
                    <td>
                      <div className="d-flex gap-2">
                        <CustomButton
                          variant="outline-primary"
                          size="sm"
                          onClick={() => {
                            setSelectedReview(review);
                            setShowDetailModal(true);
                          }}
                        >
                          <Eye size={14} />
                        </CustomButton>
                        <CustomButton variant="outline-warning" size="sm" onClick={() => {
                          setFormData(review);
                          setShowEditModal(review.id);
                        }}>
                          <Edit size={14} />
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

      {/* Review Cards */}
      <Row className="mt-4">
        {reviews.slice(0, 2).map((review) => (
          <Col md={6} key={review.id}>
            <Card className="shadow-sm border-0">
              <Card.Header className="bg-white py-3">
                <div className="d-flex justify-content-between align-items-start">
                  <div>
                    <h6 className="fw-bold mb-1">{review.employeeName}</h6>
                    <small className="text-muted">By {review.reviewerName}</small>
                  </div>
                  {getStatusBadge(review.status)}
                </div>
              </Card.Header>
              <Card.Body>
                <div className="mb-3">
                  <strong>Rating</strong>
                  <div className="mt-2">
                    {renderStars(review.rating)}
                    <span className="ms-2 fw-bold">{review.rating}/5</span>
                  </div>
                </div>

                <div className="mb-3">
                  <strong>Feedback</strong>
                  <p className="text-muted small mt-2">{review.feedback}</p>
                </div>

                <div className="mb-3">
                  <strong className="text-success">Strengths</strong>
                  <div>
                    {review.strengths.map((strength, i) => (
                      <Badge key={i} bg="light" text="dark" className="me-2 mt-2">
                        {strength}
                      </Badge>
                    ))}
                  </div>
                </div>

                <div>
                  <strong className="text-warning">Areas for Improvement</strong>
                  <div>
                    {review.areasForImprovement.map((area, i) => (
                      <Badge key={i} bg="light" text="dark" className="me-2 mt-2">
                        {area}
                      </Badge>
                    ))}
                  </div>
                </div>
              </Card.Body>
            </Card>
          </Col>
        ))}
      </Row>

      {/* Edit Modal */}
      <Modal show={!!showEditModal} onHide={() => setShowEditModal(null)}>
        <Modal.Header closeButton>
          <Modal.Title>Edit Review</Modal.Title>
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
              <Form.Label>Rating (1-5)</Form.Label>
              <Form.Control
                type="number"
                min="1"
                max="5"
                step="0.1"
                value={formData.rating || ""}
                onChange={(e) => setFormData({ ...formData, rating: parseFloat(e.target.value) })}
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Review Date</Form.Label>
              <Form.Control
                type="date"
                value={formData.reviewDate || ""}
                onChange={(e) => setFormData({ ...formData, reviewDate: e.target.value })}
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Feedback</Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                value={formData.feedback || ""}
                onChange={(e) => setFormData({ ...formData, feedback: e.target.value })}
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Status</Form.Label>
              <Form.Select
                value={formData.status || ""}
                onChange={(e) => setFormData({ ...formData, status: e.target.value })}
              >
                <option value="Completed">Completed</option>
                <option value="Pending">Pending</option>
                <option value="In Progress">In Progress</option>
              </Form.Select>
            </Form.Group>
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowEditModal(null)}>
            Cancel
          </Button>
          <Button variant="primary" onClick={handleEditReview}>
            Update Review
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Add Review Modal */}
      <Modal show={showAddModal} onHide={() => setShowAddModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Add New Review</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form onSubmit={handleAddReview}>
            <Form.Group className="mb-3">
              <Form.Label>Employee Name *</Form.Label>
              <Form.Control
                type="text"
                placeholder="Enter employee name"
                value={formData.employeeName || ""}
                onChange={(e) => setFormData({ ...formData, employeeName: e.target.value })}
                required
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Rating (1-5) *</Form.Label>
              <Form.Control
                type="number"
                min="1"
                max="5"
                step="0.1"
                placeholder="Enter rating"
                value={formData.rating || ""}
                onChange={(e) => setFormData({ ...formData, rating: parseFloat(e.target.value) })}
                required
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Review Date</Form.Label>
              <Form.Control
                type="date"
                value={formData.reviewDate || ""}
                onChange={(e) => setFormData({ ...formData, reviewDate: e.target.value })}
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Feedback</Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                placeholder="Enter feedback"
                value={formData.feedback || ""}
                onChange={(e) => setFormData({ ...formData, feedback: e.target.value })}
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Strengths (comma-separated)</Form.Label>
              <Form.Control
                type="text"
                placeholder="e.g., Leadership, Communication"
                value={formData.strengths || ""}
                onChange={(e) => setFormData({ ...formData, strengths: e.target.value })}
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Areas for Improvement (comma-separated)</Form.Label>
              <Form.Control
                type="text"
                placeholder="e.g., Time Management, Delegation"
                value={formData.areasForImprovement || ""}
                onChange={(e) => setFormData({ ...formData, areasForImprovement: e.target.value })}
              />
            </Form.Group>
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowAddModal(false)}>
            Cancel
          </Button>
          <Button variant="primary" onClick={handleAddReview}>
            Add Review
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Detail Modal */}
      <Modal show={showDetailModal} onHide={() => setShowDetailModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>Review Details</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {selectedReview && (
            <div>
              <Row className="mb-3">
                <Col md={6}>
                  <strong>Employee:</strong>
                  <div>{selectedReview.employeeName}</div>
                </Col>
                <Col md={6}>
                  <strong>Reviewer:</strong>
                  <div>{selectedReview.reviewerName}</div>
                </Col>
              </Row>

              <Row className="mb-3">
                <Col md={6}>
                  <strong>Rating:</strong>
                  <div className="mt-2">{renderStars(selectedReview.rating)}</div>
                </Col>
                <Col md={6}>
                  <strong>Review Date:</strong>
                  <div>{new Date(selectedReview.reviewDate).toLocaleDateString()}</div>
                </Col>
              </Row>

              <Row className="mb-3">
                <Col md={12}>
                  <strong>Feedback:</strong>
                  <p className="text-muted mt-2">{selectedReview.feedback}</p>
                </Col>
              </Row>

              <Row>
                <Col md={6}>
                  <strong className="text-success">Strengths</strong>
                  <ul className="small mt-2">
                    {selectedReview.strengths.map((s, i) => (
                      <li key={i}>{s}</li>
                    ))}
                  </ul>
                </Col>
                <Col md={6}>
                  <strong className="text-warning">Areas for Improvement</strong>
                  <ul className="small mt-2">
                    {selectedReview.areasForImprovement.map((a, i) => (
                      <li key={i}>{a}</li>
                    ))}
                  </ul>
                </Col>
              </Row>
            </div>
          )}
        </Modal.Body>
      </Modal>
    </div>
  );
}

export default RatingsReviews;
