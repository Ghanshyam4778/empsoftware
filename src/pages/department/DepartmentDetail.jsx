import React from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  Card,
  Row,
  Col,
  Badge,
  Button,
  Alert,
} from "react-bootstrap";
import {
  Building,
  MapPin,
  Users,
  DollarSign,
  Calendar,
  User,
  ArrowLeft,
} from "lucide-react";
import { useDepartment } from "../../context/hooks";
import CustomButton from "../../components/buttons/CustomButton";

function DepartmentDetail() {
  const navigate = useNavigate();
  const { id } = useParams();
  const { departments } = useDepartment();

  const department = departments.find(
    dept => dept.departmentId === id || dept.id === id
  );

  if (!department) {
    return (
      <div style={{ padding: "20px", backgroundColor: "#f8f9fa", minHeight: "100vh" }}>
        <Card className="shadow-sm">
          <Card.Body className="text-center py-5">
            <h4 className="text-danger mb-3">Department Not Found</h4>
            <p className="text-muted mb-4">The department you're looking for doesn't exist.</p>
            <CustomButton
              variant="primary"
              onClick={() => navigate("/departments/all")}
            >
              <ArrowLeft size={18} className="me-2" />
              Back to Departments
            </CustomButton>
          </Card.Body>
        </Card>
      </div>
    );
  }

  const getStatusBadge = (status) => {
    const variants = {
      Active: "success",
      Inactive: "secondary",
      "Under Review": "warning",
      Closed: "danger",
    };
    return <Badge bg={variants[status] || "secondary"}>{status}</Badge>;
  };

  return (
    <div style={{ padding: "20px", backgroundColor: "#f8f9fa", minHeight: "100vh" }}>
      {/* Header */}
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="text-primary fw-bold mb-2">
            <Building size={32} className="me-2" />
            {department.departmentName}
          </h2>
          <p className="text-muted mb-0">
            Department ID: {department.departmentId}
          </p>
        </div>
        <div className="d-flex gap-2">
          <CustomButton
            variant="outline-secondary"
            onClick={() => navigate("/departments/all")}
          >
            <ArrowLeft size={18} className="me-2" />
            Back
          </CustomButton>
          <CustomButton
            variant="warning"
            onClick={() => navigate(`/departments/edit/${id}`)}
          >
            Edit Department
          </CustomButton>
        </div>
      </div>

      {/* Main Details */}
      <Row className="mb-4">
        <Col md={6}>
          <Card className="shadow-sm border-0 h-100">
            <Card.Header className="bg-primary text-white fw-bold">
              Basic Information
            </Card.Header>
            <Card.Body>
              <div className="mb-3">
                <small className="text-muted">Department Code</small>
                <div className="fw-bold fs-5">{department.departmentCode}</div>
              </div>
              <div className="mb-3">
                <small className="text-muted">Department Type</small>
                <div className="fw-bold">{department.departmentType}</div>
              </div>
              <div className="mb-3">
                <small className="text-muted">Status</small>
                <div>{getStatusBadge(department.departmentStatus)}</div>
              </div>
              <div className="mb-3">
                <small className="text-muted">Location</small>
                <div className="fw-bold d-flex align-items-center">
                  <MapPin size={18} className="me-2" />
                  {department.departmentLocation}
                </div>
              </div>
              <div>
                <small className="text-muted">Description</small>
                <div className="fw-bold">{department.departmentDescription || "N/A"}</div>
              </div>
            </Card.Body>
          </Card>
        </Col>

        <Col md={6}>
          <Card className="shadow-sm border-0 h-100">
            <Card.Header className="bg-info text-white fw-bold">
              Department Head
            </Card.Header>
            <Card.Body>
              {department.departmentHeadName ? (
                <>
                  <div className="mb-3">
                    <small className="text-muted">Name</small>
                    <div className="fw-bold d-flex align-items-center">
                      <User size={18} className="me-2" />
                      {department.departmentHeadName}
                    </div>
                  </div>
                  <div className="mb-3">
                    <small className="text-muted">Email</small>
                    <div className="fw-bold">{department.departmentHeadEmail}</div>
                  </div>
                  <div>
                    <small className="text-muted">Phone</small>
                    <div className="fw-bold">{department.departmentHeadPhone}</div>
                  </div>
                </>
              ) : (
                <Alert variant="warning" className="mb-0">
                  No department head assigned
                </Alert>
              )}
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Operational Details */}
      <Row className="mb-4">
        <Col md={6}>
          <Card className="shadow-sm border-0">
            <Card.Header className="bg-success text-white fw-bold">
              Operational Information
            </Card.Header>
            <Card.Body>
              <div className="mb-3">
                <small className="text-muted">Working Shift</small>
                <div className="fw-bold">{department.workingShift || "N/A"}</div>
              </div>
              <div className="mb-3">
                <small className="text-muted">Working Days</small>
                <div className="fw-bold">{department.workingDays || "N/A"}</div>
              </div>
              <div className="mb-3">
                <small className="text-muted">Working Hours</small>
                <div className="fw-bold">
                  {department.workingHoursFrom} - {department.workingHoursTo}
                </div>
              </div>
              <div>
                <small className="text-muted">Cost Center Code</small>
                <div className="fw-bold">{department.costCenterCode || "N/A"}</div>
              </div>
            </Card.Body>
          </Card>
        </Col>

        <Col md={6}>
          <Card className="shadow-sm border-0">
            <Card.Header className="bg-warning text-dark fw-bold">
              Budget & Resources
            </Card.Header>
            <Card.Body>
              <div className="mb-3">
                <small className="text-muted">Budget Allocation</small>
                <div className="fw-bold d-flex align-items-center">
                  <DollarSign size={18} className="me-2" />
                  {department.departmentBudget
                    ? `₹${department.departmentBudget.toLocaleString()}`
                    : "N/A"}
                </div>
              </div>
              <div className="mb-3">
                <small className="text-muted">Expense Limit</small>
                <div className="fw-bold">
                  {department.expenseLimit
                    ? `₹${department.expenseLimit.toLocaleString()}`
                    : "N/A"}
                </div>
              </div>
              <div className="mb-3">
                <small className="text-muted">Access Level</small>
                <div className="fw-bold">{department.accessLevel || "N/A"}</div>
              </div>
              <div>
                <small className="text-muted">Performance Review Cycle</small>
                <div className="fw-bold">{department.performanceReviewCycle || "N/A"}</div>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Employee Information */}
      <Card className="shadow-sm border-0">
        <Card.Header className="bg-secondary text-white fw-bold">
          Employee Information
        </Card.Header>
        <Card.Body>
          <Row>
            <Col md={4} className="text-center">
              <div className="mb-2">
                <Users size={32} className="text-primary" />
              </div>
              <small className="text-muted">Current Employees</small>
              <div className="fw-bold fs-4">{department.currentEmployeeCount || 0}</div>
            </Col>
            <Col md={4} className="text-center">
              <div className="mb-2">
                <Users size={32} className="text-success" />
              </div>
              <small className="text-muted">Total Positions</small>
              <div className="fw-bold fs-4">{department.totalPositions || 0}</div>
            </Col>
            <Col md={4} className="text-center">
              <div className="mb-2">
                <Users size={32} className="text-warning" />
              </div>
              <small className="text-muted">Vacant Positions</small>
              <div className="fw-bold fs-4 text-warning">
                {department.vacantPositions || 0}
              </div>
            </Col>
          </Row>
        </Card.Body>
      </Card>

      {/* Date Information */}
      <Card className="shadow-sm border-0 mt-4">
        <Card.Body>
          <Row>
            <Col md={6}>
              <small className="text-muted">Start Date</small>
              <div className="fw-bold d-flex align-items-center">
                <Calendar size={18} className="me-2" />
                {department.departmentStartDate
                  ? new Date(department.departmentStartDate).toLocaleDateString()
                  : "N/A"}
              </div>
            </Col>
            {department.departmentEndDate && (
              <Col md={6}>
                <small className="text-muted">End Date</small>
                <div className="fw-bold d-flex align-items-center">
                  <Calendar size={18} className="me-2" />
                  {new Date(department.departmentEndDate).toLocaleDateString()}
                </div>
              </Col>
            )}
          </Row>
        </Card.Body>
      </Card>
    </div>
  );
}

export default DepartmentDetail;
