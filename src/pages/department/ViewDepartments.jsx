import React, { useState } from "react";
import {
  Card,
  Row,
  Col,
  Form,
  Table,
  Button,
  Badge,
  InputGroup,
  Dropdown,
  Modal,
} from "react-bootstrap";
import {
  Search,
  Filter,
  Download,
  Eye,
  Edit,
  Trash2,
  Users,
  Building,
  Calendar,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";
import { useDepartment } from "../../context/hooks";
import CustomButton from "../../components/buttons/CustomButton";

function ViewDepartments() {
  const navigate = useNavigate();
  const { id } = useParams(); // Get department ID from URL if in detail/edit mode
  const { departments, showToast, deleteDepartment } = useDepartment();
  
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedType, setSelectedType] = useState("All");
  const [selectedStatus, setSelectedStatus] = useState("All");
  const [sortConfig, setSortConfig] = useState({ key: "departmentName", direction: "asc" });
  const [selectedDepartments, setSelectedDepartments] = useState([]);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [departmentToDelete, setDepartmentToDelete] = useState(null);
  const [expandedRow, setExpandedRow] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // Filter and sort departments
  const filteredDepartments = departments
    .filter((dept) => {
      const matchesSearch =
        dept.departmentName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        dept.departmentCode?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        dept.departmentLocation?.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesType = selectedType === "All" || dept.departmentType === selectedType;
      const matchesStatus = selectedStatus === "All" || dept.departmentStatus === selectedStatus;

      return matchesSearch && matchesType && matchesStatus;
    })
    .sort((a, b) => {
      const aValue = a[sortConfig.key];
      const bValue = b[sortConfig.key];
      
      if (aValue < bValue) return sortConfig.direction === "asc" ? -1 : 1;
      if (aValue > bValue) return sortConfig.direction === "asc" ? 1 : -1;
      return 0;
    });

  // Pagination
  const totalPages = Math.ceil(filteredDepartments.length / itemsPerPage);
  const paginatedDepartments = filteredDepartments.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  // Department types and statuses for filters
  const departmentTypes = ["All", ...new Set(departments.map(dept => dept.departmentType).filter(Boolean))];
  const statusOptions = ["All", "Active", "Inactive", "Under Review", "Closed"];

  const handleSort = (key) => {
    setSortConfig(prev => ({
      key,
      direction: prev.key === key && prev.direction === "asc" ? "desc" : "asc"
    }));
  };

  const handleSelectDepartment = (departmentId) => {
    setSelectedDepartments(prev =>
      prev.includes(departmentId)
        ? prev.filter(id => id !== departmentId)
        : [...prev, departmentId]
    );
  };

  const handleSelectAll = () => {
    if (selectedDepartments.length === paginatedDepartments.length) {
      setSelectedDepartments([]);
    } else {
      setSelectedDepartments(paginatedDepartments.map(dept => dept.departmentId));
    }
  };

  const handleDeleteClick = (department) => {
    setDepartmentToDelete(department);
    setShowDeleteModal(true);
  };

  const confirmDelete = async () => {
    if (departmentToDelete) {
      try {
        await deleteDepartment(departmentToDelete.departmentId);
        showToast(`Department "${departmentToDelete.departmentName}" deleted successfully`, "success");
        setShowDeleteModal(false);
        setDepartmentToDelete(null);
        // If we're in detail view, go back to all departments
        if (id) {
          setTimeout(() => navigate("/departments/all"), 500);
        }
      } catch (error) {
        console.error("Delete error:", error);
        showToast(`Failed to delete department`, "danger");
      }
    }
  };

  const handleViewDetails = (departmentId) => {
    navigate(`/departments/${departmentId}`);
  };

  const handleEditDepartment = (departmentId) => {
    navigate(`/departments/edit/${departmentId}`);
  };

  const handleExportData = () => {
    const dataToExport = selectedDepartments.length > 0
      ? departments.filter(dept => selectedDepartments.includes(dept.departmentId))
      : filteredDepartments;

    const csvContent = [
      ["Department ID", "Name", "Code", "Type", "Head", "Location", "Status", "Employees", "Budget"],
      ...dataToExport.map(dept => [
        dept.departmentId,
        dept.departmentName,
        dept.departmentCode,
        dept.departmentType,
        dept.departmentHeadName,
        dept.departmentLocation,
        dept.departmentStatus,
        `${dept.currentEmployeeCount}/${dept.totalPositions}`,
        dept.departmentBudget ? `₹${dept.departmentBudget.toLocaleString()}` : "N/A"
      ])
    ].map(row => row.join(",")).join("\n");

    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `departments_${new Date().toISOString().split("T")[0]}.csv`;
    a.click();
    
    showToast("Data exported successfully!", "success");
  };

  const getStatusBadge = (status) => {
    const variants = {
      Active: "success",
      Inactive: "secondary",
      "Under Review": "warning",
      Closed: "danger"
    };
    return <Badge bg={variants[status] || "secondary"}>{status}</Badge>;
  };

  return (
    <div style={{ padding: "20px", backgroundColor: "#f8f9fa", minHeight: "100vh" }}>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="text-primary fw-bold">🏢 Department Management</h2>
          <p className="text-muted mb-0">
            Total: {departments.length} departments | Showing: {filteredDepartments.length} filtered
          </p>
        </div>
        <div className="d-flex gap-2">
          <CustomButton
            variant="outline-primary"
            onClick={handleExportData}
            disabled={filteredDepartments.length === 0}
          >
            <Download size={18} className="me-2" />
            Export
          </CustomButton>
          <CustomButton
            variant="primary"
            onClick={() => navigate("/departments/add")}
          >
            + Add New Department
          </CustomButton>
        </div>
      </div>

      {/* Filters */}
      <Card className="shadow-sm border-0 mb-4">
        <Card.Body>
          <Row className="g-3">
            <Col md={4}>
              <InputGroup>
                <InputGroup.Text>
                  <Search size={18} />
                </InputGroup.Text>
                <Form.Control
                  placeholder="Search departments by name, code, or location..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </InputGroup>
            </Col>
            <Col md={3}>
              <InputGroup>
                <InputGroup.Text>
                  <Filter size={18} />
                </InputGroup.Text>
                <Form.Select
                  value={selectedType}
                  onChange={(e) => setSelectedType(e.target.value)}
                >
                  {departmentTypes.map(type => (
                    <option key={type} value={type}>{type}</option>
                  ))}
                </Form.Select>
              </InputGroup>
            </Col>
            <Col md={3}>
              <Form.Select
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
              >
                {statusOptions.map(status => (
                  <option key={status} value={status}>{status}</option>
                ))}
              </Form.Select>
            </Col>
            <Col md={2}>
              <CustomButton
                variant="outline-secondary"
                onClick={() => {
                  setSearchTerm("");
                  setSelectedType("All");
                  setSelectedStatus("All");
                }}
                className="w-100"
              >
                Clear Filters
              </CustomButton>
            </Col>
          </Row>
        </Card.Body>
      </Card>

      {/* Department Table */}
      <Card className="shadow-sm border-0">
        <Card.Body className="p-0">
          <div className="table-responsive">
            <Table hover className="mb-0">
              <thead className="bg-light">
                <tr>
                  <th style={{ width: "50px" }}>
                    <Form.Check
                      checked={selectedDepartments.length === paginatedDepartments.length && paginatedDepartments.length > 0}
                      onChange={handleSelectAll}
                    />
                  </th>
                  <th onClick={() => handleSort("departmentName")} style={{ cursor: "pointer" }}>
                    Department Name {sortConfig.key === "departmentName" && (
                      sortConfig.direction === "asc" ? <ChevronUp size={16} /> : <ChevronDown size={16} />
                    )}
                  </th>
                  <th onClick={() => handleSort("departmentCode")} style={{ cursor: "pointer" }}>
                    Code {sortConfig.key === "departmentCode" && (
                      sortConfig.direction === "asc" ? <ChevronUp size={16} /> : <ChevronDown size={16} />
                    )}
                  </th>
                  <th>Type</th>
                  <th>Head</th>
                  <th>Location</th>
                  <th onClick={() => handleSort("currentEmployeeCount")} style={{ cursor: "pointer" }}>
                    Employees {sortConfig.key === "currentEmployeeCount" && (
                      sortConfig.direction === "asc" ? <ChevronUp size={16} /> : <ChevronDown size={16} />
                    )}
                  </th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {paginatedDepartments.map((department) => (
                  <React.Fragment key={department.departmentId}>
                    <tr className={expandedRow === department.departmentId ? "table-active" : ""}>
                      <td>
                        <Form.Check
                          checked={selectedDepartments.includes(department.departmentId)}
                          onChange={() => handleSelectDepartment(department.departmentId)}
                        />
                      </td>
                      <td>
                        <div className="d-flex align-items-center">
                          <Building className="me-2 text-primary" size={20} />
                          <div>
                            <strong>{department.departmentName}</strong>
                            <div className="text-muted small">{department.departmentId}</div>
                          </div>
                        </div>
                      </td>
                      <td>
                        <Badge bg="info" className="fw-normal">
                          {department.departmentCode}
                        </Badge>
                      </td>
                      <td>{department.departmentType}</td>
                      <td>
                        {department.departmentHeadName ? (
                          <div>
                            <div className="fw-medium">{department.departmentHeadName}</div>
                            <div className="text-muted small">{department.departmentHeadEmail}</div>
                          </div>
                        ) : (
                          <span className="text-muted">Not assigned</span>
                        )}
                      </td>
                      <td>{department.departmentLocation}</td>
                      <td>
                        <div className="d-flex align-items-center">
                          <Users className="me-2 text-success" size={18} />
                          <div>
                            <span className="fw-medium">{department.currentEmployeeCount}</span>
                            <span className="text-muted"> / {department.totalPositions}</span>
                            {department.vacantPositions > 0 && (
                              <div className="text-danger small">
                                ({department.vacantPositions} vacant)
                              </div>
                            )}
                          </div>
                        </div>
                      </td>
                      <td>{getStatusBadge(department.departmentStatus)}</td>
                      <td>
                        <div className="d-flex gap-1">
                          <Button
                            variant="outline-primary"
                            size="sm"
                            onClick={() => handleViewDetails(department.departmentId)}
                            title="View Details"
                          >
                            <Eye size={16} />
                          </Button>
                          <Button
                            variant="outline-warning"
                            size="sm"
                            onClick={() => handleEditDepartment(department.departmentId)}
                            title="Edit"
                          >
                            <Edit size={16} />
                          </Button>
                          <Button
                            variant="outline-danger"
                            size="sm"
                            onClick={() => handleDeleteClick(department)}
                            title="Delete"
                          >
                            <Trash2 size={16} />
                          </Button>
                          <Button
                            variant="outline-secondary"
                            size="sm"
                            onClick={() => setExpandedRow(
                              expandedRow === department.departmentId ? null : department.departmentId
                            )}
                            title="More Details"
                          >
                            {expandedRow === department.departmentId ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                          </Button>
                        </div>
                      </td>
                    </tr>
                    {expandedRow === department.departmentId && (
                      <tr>
                        <td colSpan="9" className="bg-light">
                          <Row className="p-3">
                            <Col md={4}>
                              <h6 className="fw-semibold">Department Details</h6>
                              <div className="small">
                                <div><strong>Description:</strong> {department.departmentDescription || "N/A"}</div>
                                <div><strong>Parent Department:</strong> {department.parentDepartment || "None"}</div>
                                <div><strong>Start Date:</strong> {new Date(department.departmentStartDate).toLocaleDateString()}</div>
                                {department.departmentEndDate && (
                                  <div><strong>End Date:</strong> {new Date(department.departmentEndDate).toLocaleDateString()}</div>
                                )}
                              </div>
                            </Col>
                            <Col md={4}>
                              <h6 className="fw-semibold">Operational Info</h6>
                              <div className="small">
                                <div><strong>Working Shift:</strong> {department.workingShift || "N/A"}</div>
                                <div><strong>Working Days:</strong> {department.workingDays || "N/A"}</div>
                                <div><strong>Hours:</strong> {department.workingHoursFrom} - {department.workingHoursTo}</div>
                                <div><strong>Cost Center:</strong> {department.costCenterCode || "N/A"}</div>
                              </div>
                            </Col>
                            <Col md={4}>
                              <h6 className="fw-semibold">Budget & Performance</h6>
                              <div className="small">
                                <div><strong>Budget:</strong> {department.departmentBudget ? `₹${department.departmentBudget.toLocaleString()}` : "N/A"}</div>
                                <div><strong>Expense Limit:</strong> {department.expenseLimit ? `₹${department.expenseLimit.toLocaleString()}` : "N/A"}</div>
                                <div><strong>Review Cycle:</strong> {department.performanceReviewCycle}</div>
                                <div><strong>Access Level:</strong> {department.accessLevel}</div>
                              </div>
                            </Col>
                          </Row>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                ))}
                {paginatedDepartments.length === 0 && (
                  <tr>
                    <td colSpan="9" className="text-center py-5">
                      <div className="text-muted">
                        <Building size={48} className="mb-3" />
                        <h5>No departments found</h5>
                        <p>Try adjusting your filters or add a new department</p>
                        <CustomButton
                          variant="primary"
                          onClick={() => navigate("/departments/add")}
                        >
                          Add New Department
                        </CustomButton>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </Table>
          </div>
        </Card.Body>
      </Card>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="d-flex justify-content-between align-items-center mt-4">
          <div className="text-muted">
            Showing {(currentPage - 1) * itemsPerPage + 1} to{" "}
            {Math.min(currentPage * itemsPerPage, filteredDepartments.length)} of{" "}
            {filteredDepartments.length} departments
          </div>
          <div className="d-flex gap-2">
            <CustomButton
              variant="outline-secondary"
              onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
              disabled={currentPage === 1}
            >
              Previous
            </CustomButton>
            {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
              let pageNum;
              if (totalPages <= 5) {
                pageNum = i + 1;
              } else if (currentPage <= 3) {
                pageNum = i + 1;
              } else if (currentPage >= totalPages - 2) {
                pageNum = totalPages - 4 + i;
              } else {
                pageNum = currentPage - 2 + i;
              }
              
              return (
                <CustomButton
                  key={pageNum}
                  variant={currentPage === pageNum ? "primary" : "outline-secondary"}
                  onClick={() => setCurrentPage(pageNum)}
                >
                  {pageNum}
                </CustomButton>
              );
            })}
            <CustomButton
              variant="outline-secondary"
              onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
              disabled={currentPage === totalPages}
            >
              Next
            </CustomButton>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      <Modal show={showDeleteModal} onHide={() => setShowDeleteModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title className="text-danger">
            <Trash2 className="me-2" size={24} />
            Delete Department
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {departmentToDelete && (
            <div>
              <p>Are you sure you want to delete this department?</p>
              <div className="alert alert-warning">
                <strong>{departmentToDelete.departmentName}</strong> ({departmentToDelete.departmentCode})
                <div className="mt-2">
                  <small>
                    This will remove all department information. This action cannot be undone.
                  </small>
                </div>
              </div>
              {departmentToDelete.currentEmployeeCount > 0 && (
                <div className="alert alert-danger">
                  <strong>Warning:</strong> This department has {departmentToDelete.currentEmployeeCount} employees assigned.
                  Deleting it will affect their records.
                </div>
              )}
            </div>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowDeleteModal(false)}>
            Cancel
          </Button>
          <Button variant="danger" onClick={confirmDelete}>
            Delete Department
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
}

export default ViewDepartments;