import React, { useState, useEffect } from "react";
import { Table, Card, Row, Col, Form, Badge, Button, Modal } from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import { useEmployee } from "../../context/hooks";
import { Building, Calendar, Eye, UserCheck, Edit } from "lucide-react";

function ActiveEmployees() {
    const navigate = useNavigate();
    const { employees, showToast } = useEmployee();
    const [activeEmployees, setActiveEmployees] = useState([]);
    const [searchTerm, setSearchTerm] = useState("");
    const [departmentFilter, setDepartmentFilter] = useState("All");
    const [showViewModal, setShowViewModal] = useState(false);
    const [selectedEmployee, setSelectedEmployee] = useState(null);

    // Filter only active employees
    useEffect(() => {
        let result = employees.filter(emp => emp.employmentStatus === "Active");

        // Search filter
        if (searchTerm) {
            const term = searchTerm.toLowerCase();
            result = result.filter(emp =>
                emp.firstName?.toLowerCase().includes(term) ||
                emp.lastName?.toLowerCase().includes(term) ||
                emp.employeeId?.toLowerCase().includes(term) ||
                emp.designation?.toLowerCase().includes(term)
            );
        }

        // Department filter
        if (departmentFilter !== "All") {
            result = result.filter(emp => emp.department === departmentFilter);
        }

        // Update state in a separate effect to avoid the warning
        const timeoutId = setTimeout(() => {
            setActiveEmployees(result);
        }, 0);

        return () => clearTimeout(timeoutId);
    }, [employees, searchTerm, departmentFilter]);

    // Get unique departments
    const departments = ["All", ...new Set(employees
        .filter(emp => emp.employmentStatus === "Active")
        .map(emp => emp.department)
    )];

    const handleViewEmployee = (id) => {
        const employee = activeEmployees.find(emp => emp.id === id || emp.employeeId === id);
        if (employee) {
            setSelectedEmployee(employee);
            setShowViewModal(true);
        } else {
            showToast("Employee not found", "danger");
        }
    };

    return (
        <div style={{ padding: "20px", backgroundColor: "#f8f9fa", minHeight: "100vh" }}>
            <Card className="shadow-sm border-0 mb-4">
                <Card.Header className="bg-white py-3">
                    <h5 className="text-primary mb-0">
                        <i className="bi bi-person-check-fill me-2"></i>
                        Active Employees
                    </h5>
                </Card.Header>
                <Card.Body>
                    {/* Filters */}
                    <Row className="mb-4">
                        <Col md={6}>
                            <Form.Group>
                                <Form.Label className="fw-semibold">Search Active Employees</Form.Label>
                                <Form.Control
                                    type="text"
                                    placeholder="Search by name, ID, designation..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                />
                            </Form.Group>
                        </Col>
                        <Col md={4}>
                            <Form.Group>
                                <Form.Label className="fw-semibold">Filter by Department</Form.Label>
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
                        <Col md={2} className="d-flex align-items-end">
                            <Button
                                variant="outline-secondary"
                                onClick={() => {
                                    setSearchTerm("");
                                    setDepartmentFilter("All");
                                }}
                                className="w-100"
                            >
                                Clear
                            </Button>
                        </Col>
                    </Row>

                    {/* Stats */}
                    <Row className="mb-4">
                        <Col md={3}>
                            <Card className="border-0 bg-success bg-opacity-10">
                                <Card.Body className="p-3">
                                    <h6 className="text-muted mb-1">Total Active</h6>
                                    <h3 className="text-success mb-0">{activeEmployees.length}</h3>
                                </Card.Body>
                            </Card>
                        </Col>
                        <Col md={3}>
                            <Card className="border-0 bg-primary bg-opacity-10">
                                <Card.Body className="p-3">
                                    <h6 className="text-muted mb-1">Full Time</h6>
                                    <h3 className="text-primary mb-0">
                                        {activeEmployees.filter(emp => emp.employeeType === "Full Time").length}
                                    </h3>
                                </Card.Body>
                            </Card>
                        </Col>
                        <Col md={3}>
                            <Card className="border-0 bg-warning bg-opacity-10">
                                <Card.Body className="p-3">
                                    <h6 className="text-muted mb-1">Part Time</h6>
                                    <h3 className="text-warning mb-0">
                                        {activeEmployees.filter(emp => emp.employeeType === "Part Time").length}
                                    </h3>
                                </Card.Body>
                            </Card>
                        </Col>
                        <Col md={3}>
                            <Card className="border-0 bg-info bg-opacity-10">
                                <Card.Body className="p-3">
                                    <h6 className="text-muted mb-1">Contract/Intern</h6>
                                    <h3 className="text-info mb-0">
                                        {activeEmployees.filter(emp =>
                                            emp.employeeType === "Contract" || emp.employeeType === "Intern"
                                        ).length}
                                    </h3>
                                </Card.Body>
                            </Card>
                        </Col>
                    </Row>

                    {/* Active Employees Table */}
                    <div className="table-responsive">
                        <Table hover className="border">
                            <thead className="table-light">
                                <tr>
                                    <th>Employee ID</th>
                                    <th>Employee Name</th>
                                    <th>Designation</th>
                                    <th>Department</th>
                                    <th>Type</th>
                                    <th>Joining Date</th>
                                    <th>Contact</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {activeEmployees.length === 0 ? (
                                    <tr>
                                        <td colSpan="8" className="text-center py-4">
                                            <div className="text-muted">
                                                <i className="bi bi-person-slash fs-1"></i>
                                                <p className="mt-2">No active employees found</p>
                                            </div>
                                        </td>
                                    </tr>
                                ) : (
                                    activeEmployees.map((employee) => (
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
                                                            <div className="bg-success rounded-circle d-flex align-items-center justify-content-center"
                                                                style={{ width: "40px", height: "40px" }}>
                                                                <span className="text-white fw-bold">
                                                                    {employee.firstName?.[0]}{employee.lastName?.[0]}
                                                                </span>
                                                            </div>
                                                        )}
                                                    </div>
                                                    <div>
                                                        <div className="fw-semibold">{employee.firstName} {employee.lastName}</div>
                                                        <small className="text-muted">{employee.officialEmail}</small>
                                                    </div>
                                                </div>
                                            </td>
                                            <td>{employee.designation}</td>
                                            <td>
                                                <Badge bg="primary">{employee.department}</Badge>
                                            </td>
                                            <td>
                                                <Badge bg={
                                                    employee.employeeType === "Full Time" ? "success" :
                                                        employee.employeeType === "Part Time" ? "warning" :
                                                            employee.employeeType === "Contract" ? "info" : "secondary"
                                                }>
                                                    {employee.employeeType}
                                                </Badge>
                                            </td>
                                            <td>{employee.dateOfJoining}</td>
                                            <td>
                                                <div className="small">
                                                    <div>{employee.mobile}</div>
                                                    <div className="text-truncate" style={{ maxWidth: "150px" }}>
                                                        {employee.officialEmail}
                                                    </div>
                                                </div>
                                            </td>
                                            <td>
                                                <Button
                                                    variant="outline-primary"
                                                    size="sm"
                                                    onClick={() => handleViewEmployee(employee.id || employee.employeeId)}
                                                >
                                                    <Eye size={16} /> View
                                                </Button>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </Table>
                    </div>

                    {/* Summary */}
                    <Card className="border-0 bg-light mt-4">
                        <Card.Body className="p-3">
                            <Row>
                                <Col md={4}>
                                    <div className="d-flex align-items-center">
                                        <div className="bg-success rounded-circle p-2 me-3">
                                            <UserCheck size={24} />
                                        </div>
                                        <div>
                                            <h6 className="mb-0">Total Active Employees</h6>
                                            <p className="text-muted mb-0">{activeEmployees.length} employees</p>
                                        </div>
                                    </div>
                                </Col>
                                <Col md={4}>
                                    <div className="d-flex align-items-center">
                                        <div className="bg-primary rounded-circle p-2 me-3">
                                            <Building size={24} />
                                        </div>
                                        <div>
                                            <h6 className="mb-0">Departments</h6>
                                            <p className="text-muted mb-0">{departments.length - 1} departments</p>
                                        </div>
                                    </div>
                                </Col>
                                <Col md={4}>
                                    <div className="d-flex align-items-center">
                                        <div className="bg-warning rounded-circle p-2 me-3">
                                            <Calendar size={24} />
                                        </div>
                                        <div>
                                            <h6 className="mb-0">Recent Joinings</h6>
                                            <p className="text-muted mb-0">
                                                {activeEmployees.filter(emp => {
                                                    const joinDate = new Date(emp.dateOfJoining);
                                                    const monthAgo = new Date();
                                                    monthAgo.setMonth(monthAgo.getMonth() - 1);
                                                    return joinDate > monthAgo;
                                                }).length} this month
                                            </p>
                                        </div>
                                    </div>
                                </Col>
                            </Row>
                        </Card.Body>
                    </Card>
                </Card.Body>
            </Card>

            {/* View Employee Modal */}
            <Modal show={showViewModal} onHide={() => setShowViewModal(false)} size="lg">
                <Modal.Header closeButton>
                    <Modal.Title>Employee Details - {selectedEmployee?.firstName} {selectedEmployee?.lastName}</Modal.Title>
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
                                        <div className="bg-success rounded-circle d-flex align-items-center justify-content-center mx-auto"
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
                                    <Badge bg="success" className="me-2">{selectedEmployee.employeeType}</Badge>
                                    <Badge bg="primary">{selectedEmployee.department}</Badge>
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
                                    <p><strong>Designation:</strong> {selectedEmployee.designation}</p>
                                    <p><strong>Department:</strong> {selectedEmployee.department}</p>
                                </Col>
                            </Row>

                            <hr />

                            <Row>
                                <Col md={6}>
                                    <h6>Salary Information</h6>
                                    <p><strong>Basic Salary:</strong> ₹{selectedEmployee.basicSalary}</p>
                                    <p><strong>Status:</strong> <Badge bg="success">Active</Badge></p>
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
                            sessionStorage.setItem('editEmployeeData', JSON.stringify(selectedEmployee));
                            navigate(`/employees/edit/${selectedEmployee.id || selectedEmployee.employeeId}`);
                        }}
                    >
                        <Edit size={16} className="me-2" /> Edit Employee
                    </Button>
                </Modal.Footer>
            </Modal>
        </div>
    );
}

export default ActiveEmployees;