import React, { useState, useEffect } from "react";
import { Table, Card, Row, Col, Form, Badge, Button, Modal } from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import { useEmployee } from "../../context/hooks";
import CustomButton from "../../components/buttons/CustomButton";
import { Edit, Eye, Trash, Trash2, User } from "lucide-react";
// import { deleteEmployee as deleteEmployeeFromFirebase } from "../../services/firebaseService";

function EmployeeList() {
  const navigate = useNavigate();
  const { employees, showToast, deleteEmployee } = useEmployee();
  const [filteredEmployees, setFilteredEmployees] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [departmentFilter, setDepartmentFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [sortConfig, setSortConfig] = useState({ key: 'dateOfJoining', direction: 'desc' });
  const [showViewModal, setShowViewModal] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState(null);

  // Get unique departments for filter
  const departments = ["All", ...new Set(employees.map(emp => emp.department))];

  // Filter and sort employees
  useEffect(() => {
    let result = [...employees];

    // Search filter
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      result = result.filter(emp =>
        emp.firstName?.toLowerCase().includes(term) ||
        emp.lastName?.toLowerCase().includes(term) ||
        emp.employeeId?.toLowerCase().includes(term) ||
        emp.designation?.toLowerCase().includes(term) ||
        emp.department?.toLowerCase().includes(term)
      );
    }

    // Department filter
    if (departmentFilter !== "All") {
      result = result.filter(emp => emp.department === departmentFilter);
    }

    // Status filter
    if (statusFilter !== "All") {
      result = result.filter(emp => emp.employmentStatus === statusFilter);
    }

    // Sorting
    if (sortConfig.key) {
      result.sort((a, b) => {
        if (a[sortConfig.key] < b[sortConfig.key]) {
          return sortConfig.direction === 'asc' ? -1 : 1;
        }
        if (a[sortConfig.key] > b[sortConfig.key]) {
          return sortConfig.direction === 'asc' ? 1 : -1;
        }
        return 0;
      });
    }

    setFilteredEmployees(result);
  }, [employees, searchTerm, departmentFilter, statusFilter, sortConfig]);

  const handleSort = (key) => {
    let direction = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case "Active": return <Badge bg="success">Active</Badge>;
      case "On Hold": return <Badge bg="warning" text="dark">On Hold</Badge>;
      case "Terminated": return <Badge bg="danger">Terminated</Badge>;
      case "Resigned": return <Badge bg="secondary">Resigned</Badge>;
      default: return <Badge bg="light" text="dark">{status}</Badge>;
    }
  };

  const getEmployeeTypeColor = (type) => {
    switch (type) {
      case "Full Time": return "text-success";
      case "Part Time": return "text-warning";
      case "Intern": return "text-info";
      case "Contract": return "text-primary";
      default: return "text-secondary";
    }
  };

  const handleViewEmployee = (id) => {
    const employee = employees.find(emp => emp.id === id || emp.employeeId === id);
    if (employee) {
      setSelectedEmployee(employee);
      setShowViewModal(true);
    } else {
      showToast("Employee not found", "danger");
    }
  };

  const handleEditEmployee = (id) => {
    const employee = employees.find(emp => emp.id === id || emp.employeeId === id);
    if (employee) {
      // Store employee data in sessionStorage for edit page
      sessionStorage.setItem('editEmployeeData', JSON.stringify(employee));
      navigate(`/employees/edit/${employee.id || employee.employeeId}`);
    } else {
      showToast("Employee not found", "danger");
    }
  };

  const handleDeleteEmployee = async (id, name) => {
    if (window.confirm(`Are you sure you want to delete ${name}? This action cannot be undone.`)) {
      // setIsDeleting(true);
      try {
        await deleteEmployee(id);
        showToast(`Employee ${name} deleted successfully!`, "danger");
      } catch (error) {
        console.error("Error deleting employee:", error);
        showToast("Error deleting employee", "danger");
      } finally {
        // setIsDeleting(false);
      }
    }
  };

  return (
    <div style={{ padding: "20px", backgroundColor: "#f8f9fa", minHeight: "100vh" }}>
      <Card className="shadow-sm border-0 mb-4">
        <Card.Header className="bg-white py-3 d-flex justify-content-between align-items-center">
          <h5 className="text-primary mb-0">
            <i className="bi bi-people-fill me-2"></i>
            Employee Directory
          </h5>
          <CustomButton
            variant="primary"
            onClick={() => navigate("/employees/add")}
          >
            <i className="bi bi-person-plus me-2"></i>
            Add New Employee
          </CustomButton>
        </Card.Header>
        <Card.Body>
          {/* Filters Section */}
          <Row className="mb-4">
            <Col md={4}>
              <Form.Group>
                <Form.Label className="fw-semibold">Search Employees</Form.Label>
                <Form.Control
                  type="text"
                  placeholder="Search by name, ID, designation..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </Form.Group>
            </Col>
            <Col md={3}>
              <Form.Group>
                <Form.Label className="fw-semibold">Department</Form.Label>
                <Form.Select
                  value={departmentFilter}
                  onChange={(e) => setDepartmentFilter(e.target.value)}
                >
                  {departments.map((dept, index) => (
                    <option key={index} value={dept}>{dept}</option>
                  ))}
                </Form.Select>
              </Form.Group>
            </Col>
            <Col md={3}>
              <Form.Group>
                <Form.Label className="fw-semibold">Status</Form.Label>
                <Form.Select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                >
                  <option value="All">All Status</option>
                  <option value="Active">Active</option>
                  <option value="On Hold">On Hold</option>
                  <option value="Terminated">Terminated</option>
                  <option value="Resigned">Resigned</option>
                </Form.Select>
              </Form.Group>
            </Col>
            <Col md={2} className="d-flex align-items-end">
              <Button
                variant="outline-secondary"
                onClick={() => {
                  setSearchTerm("");
                  setDepartmentFilter("All");
                  setStatusFilter("All");
                }}
                className="w-100"
              >
                Clear Filters
              </Button>
            </Col>
          </Row>

          {/* Stats Summary */}
          <Row className="mb-4">
            <Col md={3}>
              <Card className="border-0 bg-primary bg-opacity-10">
                <Card.Body className="p-3">
                  <h6 className="text-muted mb-1">Total Employees</h6>
                  <h3 className="text-primary mb-0">{filteredEmployees.length}</h3>
                </Card.Body>
              </Card>
            </Col>
            <Col md={3}>
              <Card className="border-0 bg-success bg-opacity-10">
                <Card.Body className="p-3">
                  <h6 className="text-muted mb-1">Active</h6>
                  <h3 className="text-success mb-0">
                    {filteredEmployees.filter(emp => emp.employmentStatus === "Active").length}
                  </h3>
                </Card.Body>
              </Card>
            </Col>
            <Col md={3}>
              <Card className="border-0 bg-warning bg-opacity-10">
                <Card.Body className="p-3">
                  <h6 className="text-muted mb-1">On Hold</h6>
                  <h3 className="text-warning mb-0">
                    {filteredEmployees.filter(emp => emp.employmentStatus === "On Hold").length}
                  </h3>
                </Card.Body>
              </Card>
            </Col>
            <Col md={3}>
              <Card className="border-0 bg-danger bg-opacity-10">
                <Card.Body className="p-3">
                  <h6 className="text-muted mb-1">Inactive</h6>
                  <h3 className="text-danger mb-0">
                    {filteredEmployees.filter(emp => 
                      emp.employmentStatus === "Terminated" || 
                      emp.employmentStatus === "Resigned"
                    ).length}
                  </h3>
                </Card.Body>
              </Card>
            </Col>
          </Row>

          {/* Employees Table */}
          <div className="table-responsive">
            <Table hover className="border">
              <thead className="table-light">
                <tr>
                  <th style={{ cursor: 'pointer' }} onClick={() => handleSort('employeeId')}>
                    Employee ID {sortConfig.key === 'employeeId' && (sortConfig.direction === 'asc' ? '↑' : '↓')}
                  </th>
                  <th style={{ cursor: 'pointer' }} onClick={() => handleSort('firstName')}>
                    Name {sortConfig.key === 'firstName' && (sortConfig.direction === 'asc' ? '↑' : '↓')}
                  </th>
                  <th>Designation</th>
                  <th style={{ cursor: 'pointer' }} onClick={() => handleSort('department')}>
                    Department {sortConfig.key === 'department' && (sortConfig.direction === 'asc' ? '↑' : '↓')}
                  </th>
                  <th>Employee Type</th>
                  <th style={{ cursor: 'pointer' }} onClick={() => handleSort('dateOfJoining')}>
                    Joining Date {sortConfig.key === 'dateOfJoining' && (sortConfig.direction === 'asc' ? '↑' : '↓')}
                  </th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredEmployees.length === 0 ? (
                  <tr>
                    <td colSpan="8" className="text-center py-4">
                      <div className="text-muted">
                        <User size={48} className="mb-2" />
                        <p className="mt-2">No employees found</p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  filteredEmployees.map((employee) => (
                    <tr key={employee.id || employee.employeeId}>
                      <td className="fw-bold text-primary">{employee.employeeId}</td>
                      <td>
                        <div className="d-flex align-items-center">
                          <div className="me-3">
                            {employee.employeePhoto ? (
                              <img
                                src={employee.employeePhoto}
                                alt={employee.firstName}
                                className="rounded-circle"
                                style={{ width: "40px", height: "40px", objectFit: "cover" }}
                              />
                            ) : (
                              <div className="bg-secondary rounded-circle d-flex align-items-center justify-content-center"
                                style={{ width: "40px", height: "40px" }}>
                                <span className="text-white fw-bold">
                                  {employee.firstName?.[0]}{employee.lastName?.[0]}
                                </span>
                              </div>
                            )}
                          </div>
                          <div>
                            <div className="fw-semibold">{employee.firstName} {employee.lastName}</div>
                            <small className="text-muted">{employee.mobile}</small>
                          </div>
                        </div>
                      </td>
                      <td>{employee.designation}</td>
                      <td>{employee.department}</td>
                      <td className={getEmployeeTypeColor(employee.employeeType)}>
                        {employee.employeeType}
                      </td>
                      <td>{employee.dateOfJoining}</td>
                      <td>{getStatusBadge(employee.employmentStatus)}</td>
                      <td>
                        <div className="d-flex gap-2">
                          <Button
                            variant="outline-primary"
                            size="sm"
                            title="View"
                            onClick={() => handleViewEmployee(employee.id || employee.employeeId)}
                          >
                            <Eye size={16} />
                          </Button>
                          <Button
                            variant="outline-warning"
                            size="sm"
                            title="Edit"
                            onClick={() => handleEditEmployee(employee.id || employee.employeeId)}
                          >
                            <Edit size={16} />
                          </Button>
                          <Button
                            variant="outline-danger"
                            size="sm"
                            title="Delete"
                            onClick={() => handleDeleteEmployee(
                              employee.id || employee.employeeId,
                              `${employee.firstName} ${employee.lastName}`
                            )}
                          >
                            <Trash2 size={16} />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </Table>
          </div>

          {/* Pagination */}
          {filteredEmployees.length > 0 && (
            <div className="d-flex justify-content-between align-items-center mt-3">
              <div className="text-muted">
                Showing {filteredEmployees.length} of {employees.length} employees
              </div>
              <div className="d-flex gap-2">
                <Button variant="outline-secondary" size="sm" disabled>
                  <i className="bi bi-chevron-left"></i> Previous
                </Button>
                <Button variant="outline-secondary" size="sm" onClick={() => alert('Navigate to next page')}>
                  Next <i className="bi bi-chevron-right"></i>
                </Button>
              </div>
            </div>
          )}
        </Card.Body>
      </Card>

      {/* View Employee Modal */}
      <Modal show={showViewModal} onHide={() => setShowViewModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>Employee Details</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {selectedEmployee && (
            <div>
              <Row className="mb-4">
                <Col md={3} className="text-center">
                  {selectedEmployee.employeePhoto ? (
                    <img
                      src={selectedEmployee.employeePhoto}
                      alt={selectedEmployee.firstName}
                      className="rounded-circle"
                      style={{ width: "120px", height: "120px", objectFit: "cover" }}
                    />
                  ) : (
                    <div className="bg-secondary rounded-circle d-flex align-items-center justify-content-center mx-auto"
                      style={{ width: "120px", height: "120px" }}>
                      <span className="text-white fw-bold" style={{ fontSize: "48px" }}>
                        {selectedEmployee.firstName?.[0]}{selectedEmployee.lastName?.[0]}
                      </span>
                    </div>
                  )}
                </Col>
                <Col md={9}>
                  <h5>{selectedEmployee.firstName} {selectedEmployee.lastName}</h5>
                  <p className="text-muted mb-2">{selectedEmployee.designation}</p>
                  <Badge bg="primary" className="me-2">{selectedEmployee.department}</Badge>
                  <Badge bg={selectedEmployee.employmentStatus === "Active" ? "success" : "danger"}>
                    {selectedEmployee.employmentStatus}
                  </Badge>
                </Col>
              </Row>

              <Row className="mb-3">
                <Col md={6}>
                  <p><strong>Employee ID:</strong> {selectedEmployee.employeeId}</p>
                  <p><strong>Email:</strong> {selectedEmployee.officialEmail}</p>
                  <p><strong>Mobile:</strong> {selectedEmployee.mobile}</p>
                </Col>
                <Col md={6}>
                  <p><strong>Joining Date:</strong> {selectedEmployee.dateOfJoining}</p>
                  <p><strong>Employment Type:</strong> {selectedEmployee.employeeType}</p>
                  <p><strong>Status:</strong> {selectedEmployee.employmentStatus}</p>
                </Col>
              </Row>

              <hr />

              <Row>
                <Col md={6}>
                  <h6>Salary Details</h6>
                  <p><strong>Basic Salary:</strong> ₹{selectedEmployee.basicSalary}</p>
                  <p><strong>Net Salary:</strong> ₹{selectedEmployee.netSalary || selectedEmployee.basicSalary}</p>
                </Col>
                <Col md={6}>
                  <h6>Contact Details</h6>
                  <p><strong>Personal Email:</strong> {selectedEmployee.personalEmail}</p>
                  <p><strong>Alternate Mobile:</strong> {selectedEmployee.altMobile}</p>
                </Col>
              </Row>
            </div>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowViewModal(false)}>
            Close
          </Button>
          <Button
            variant="primary"
            onClick={() => {
              setShowViewModal(false);
              handleEditEmployee(selectedEmployee.id || selectedEmployee.employeeId);
            }}
          >
            <Edit size={16} className="me-2" /> Edit Employee
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
}

export default EmployeeList;