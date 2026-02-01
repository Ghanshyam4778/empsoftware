import React, { useState, useEffect } from "react";
import { Table, Card, Row, Col, Form, Badge, Button, Modal } from "react-bootstrap";
import { useEmployee } from "../../context/hooks";
import { Calendar, ChartLine, Clock, Eye, RotateCcw } from "lucide-react";

function InactiveEmployees() {
    const { employees, showToast, updateEmployee } = useEmployee();
    const [inactiveEmployees, setInactiveEmployees] = useState([]);
    const [searchTerm, setSearchTerm] = useState("");
    const [statusFilter, setStatusFilter] = useState("All");
    const [showViewModal, setShowViewModal] = useState(false);
    const [selectedEmployee, setSelectedEmployee] = useState(null);
    const [isReactivating, setIsReactivating] = useState(false);

    // Filter inactive employees (Terminated, Resigned)
    useEffect(() => {
        let result = employees.filter(emp =>
            emp.employmentStatus === "Terminated" ||
            emp.employmentStatus === "Resigned"
        );

        // Status filter
        if (statusFilter !== "All") {
            result = result.filter(emp => emp.employmentStatus === statusFilter);
        }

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

        // Sort by last working date (assumed to be dateOfJoining for now)
        result.sort((a, b) => new Date(b.dateOfJoining) - new Date(a.dateOfJoining));

        setInactiveEmployees(result);
    }, [employees, searchTerm, statusFilter]);

    const getStatusBadge = (status) => {
        switch (status) {
            case "Terminated": return <Badge bg="danger">Terminated</Badge>;
            case "Resigned": return <Badge bg="secondary">Resigned</Badge>;
            default: return <Badge bg="light" text="dark">{status}</Badge>;
        }
    };

    const handleViewEmployee = (id) => {
        const employee = inactiveEmployees.find(emp => emp.id === id || emp.employeeId === id);
        if (employee) {
            setSelectedEmployee(employee);
            setShowViewModal(true);
        } else {
            showToast("Employee not found", "danger");
        }
    };

    const handleReactivate = async (id, name) => {
        if (window.confirm(`Are you sure you want to reactivate ${name}? Status will be changed to Active.`)) {
            setIsReactivating(true);
            try {
                // Update employee status to Active using context
                await updateEmployee(id, {
                    employmentStatus: "Active",
                    lastUpdatedDate: new Date().toLocaleDateString(),
                });
                showToast(`Employee ${name} has been reactivated successfully!`, "success");
                // The employee list will automatically update from context
            } catch (error) {
                console.error("Error reactivating employee:", error);
                showToast("Error reactivating employee. Please try again.", "danger");
            } finally {
                setIsReactivating(false);
            }
        }
    };

    return (
        <div style={{ padding: "20px", backgroundColor: "#f8f9fa", minHeight: "100vh" }}>
            <Card className="shadow-sm border-0 mb-4">
                <Card.Header className="bg-white py-3">
                    <h5 className="text-danger mb-0">
                        <i className="bi bi-person-x-fill me-2"></i>
                        Inactive Employees
                    </h5>
                </Card.Header>
                <Card.Body>
                    {/* Filters */}
                    <Row className="mb-4">
                        <Col md={6}>
                            <Form.Group>
                                <Form.Label className="fw-semibold">Search Inactive Employees</Form.Label>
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
                                <Form.Label className="fw-semibold">Filter by Status</Form.Label>
                                <Form.Select
                                    value={statusFilter}
                                    onChange={(e) => setStatusFilter(e.target.value)}
                                >
                                    <option value="All">All Inactive</option>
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
                                    setStatusFilter("All");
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
                            <Card className="border-0 bg-danger bg-opacity-10">
                                <Card.Body className="p-3">
                                    <h6 className="text-muted mb-1">Total Inactive</h6>
                                    <h3 className="text-danger mb-0">{inactiveEmployees.length}</h3>
                                </Card.Body>
                            </Card>
                        </Col>
                        <Col md={3}>
                            <Card className="border-0 bg-secondary bg-opacity-10">
                                <Card.Body className="p-3">
                                    <h6 className="text-muted mb-1">Resigned</h6>
                                    <h3 className="text-secondary mb-0">
                                        {inactiveEmployees.filter(emp => emp.employmentStatus === "Resigned").length}
                                    </h3>
                                </Card.Body>
                            </Card>
                        </Col>
                        <Col md={3}>
                            <Card className="border-0 bg-dark bg-opacity-10">
                                <Card.Body className="p-3">
                                    <h6 className="text-muted mb-1">Terminated</h6>
                                    <h3 className="text-dark mb-0">
                                        {inactiveEmployees.filter(emp => emp.employmentStatus === "Terminated").length}
                                    </h3>
                                </Card.Body>
                            </Card>
                        </Col>
                        <Col md={3}>
                            <Card className="border-0 bg-warning bg-opacity-10">
                                <Card.Body className="p-3">
                                    <h6 className="text-muted mb-1">Avg. Tenure</h6>
                                    <h3 className="text-warning mb-0">
                                        {inactiveEmployees.length > 0 ?
                                            Math.round(inactiveEmployees.reduce((acc, emp) => {
                                                const joinDate = new Date(emp.dateOfJoining);
                                                const today = new Date();
                                                const months = (today.getFullYear() - joinDate.getFullYear()) * 12 +
                                                    (today.getMonth() - joinDate.getMonth());
                                                return acc + months;
                                            }, 0) / inactiveEmployees.length / 12) : 0} years
                                    </h3>
                                </Card.Body>
                            </Card>
                        </Col>
                    </Row>

                    {/* Inactive Employees Table */}
                    <div className="table-responsive">
                        <Table hover className="border">
                            <thead className="table-light">
                                <tr>
                                    <th>Employee ID</th>
                                    <th>Employee Name</th>
                                    <th>Designation</th>
                                    <th>Department</th>
                                    <th>Status</th>
                                    <th>Joining Date</th>
                                    <th>Last Working Date</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {inactiveEmployees.length === 0 ? (
                                    <tr>
                                        <td colSpan="8" className="text-center py-4">
                                            <div className="text-muted">
                                                <i className="bi bi-person-check fs-1"></i>
                                                <p className="mt-2">No inactive employees found</p>
                                            </div>
                                        </td>
                                    </tr>
                                ) : (
                                    inactiveEmployees.map((employee) => (
                                        <tr key={employee.id || employee.employeeId} className="text-muted">
                                            <td className="fw-bold">{employee.employeeId}</td>
                                            <td>
                                                <div className="d-flex align-items-center">
                                                    <div className="me-3">
                                                        {employee.employeePhoto ? (
                                                            <img
                                                                src={employee.employeePhoto}
                                                                alt={employee.firstName}
                                                                className="rounded-circle"
                                                                style={{ width: "40px", height: "40px", objectFit: "cover", opacity: 0.7 }}
                                                            />
                                                        ) : (
                                                            <div className="bg-secondary rounded-circle d-flex align-items-center justify-content-center"
                                                                style={{ width: "40px", height: "40px", opacity: 0.7 }}>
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
                                            <td>{employee.department}</td>
                                            <td>{getStatusBadge(employee.employmentStatus)}</td>
                                            <td>{employee.dateOfJoining}</td>
                                            <td>
                                                {/* Assuming lastUpdatedDate is the termination/resignation date */}
                                                {employee.lastUpdatedDate || "N/A"}
                                            </td>
                                            <td>
                                                <div className="d-flex gap-2">
                                                    <Button
                                                        variant="outline-primary"
                                                        size="sm"
                                                        onClick={() => handleViewEmployee(employee.id || employee.employeeId)}
                                                        title="View Details"
                                                    >
                                                        <Eye size={16} />
                                                    </Button>
                                                    <Button
                                                        variant="outline-success"
                                                        size="sm"
                                                        onClick={() => handleReactivate(
                                                            employee.id || employee.employeeId,
                                                            `${employee.firstName} ${employee.lastName}`
                                                        )}
                                                        title="Reactivate Employee"
                                                        disabled={isReactivating}
                                                    >
                                                        <RotateCcw size={16} />
                                                    </Button>
                                                </div>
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
                                        <div className="bg-danger rounded-circle p-2 me-3">
                                            <i className="bi bi-person-x text-white"></i>
                                        </div>
                                        <div>
                                            <h6 className="mb-0">Inactive Employees</h6>
                                            <p className="text-muted mb-0">
                                                {inactiveEmployees.length} total ({inactiveEmployees.filter(e => e.employmentStatus === "Terminated").length} terminated,
                                                {inactiveEmployees.filter(e => e.employmentStatus === "Resigned").length} resigned)
                                            </p>
                                        </div>
                                    </div>
                                </Col>
                                <Col md={4}>
                                    <div className="d-flex align-items-center">
                                        <div className="bg-warning rounded-circle p-2 me-3">
                                            <Calendar size={16} />
                                        </div>
                                        <div>
                                            <h6 className="mb-0">Last 6 Months</h6>
                                            <p className="text-muted mb-0">
                                                {inactiveEmployees.filter(emp => {
                                                    const lastDate = new Date(emp.lastUpdatedDate || emp.dateOfJoining);
                                                    const sixMonthsAgo = new Date();
                                                    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);
                                                    return lastDate > sixMonthsAgo;
                                                }).length} employees left
                                            </p>
                                        </div>
                                    </div>
                                </Col>
                                <Col md={4}>
                                    <div className="d-flex align-items-center">
                                        <div className="bg-info rounded-circle p-2 me-3">
                                            <ChartLine size={16} />
                                        </div>
                                        <div>
                                            <h6 className="mb-0">Turnover Rate</h6>
                                            <p className="text-muted mb-0">
                                                {employees.length > 0 ?
                                                    Math.round((inactiveEmployees.length / employees.length) * 100) : 0}%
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
                    <Modal.Title>Inactive Employee Details</Modal.Title>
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
                                    <Badge bg="secondary" className="me-2">{selectedEmployee.employmentStatus}</Badge>
                                    <Badge bg="danger">{selectedEmployee.department}</Badge>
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
                                    <p><strong>Status:</strong> {selectedEmployee.employmentStatus}</p>
                                    <p><strong>Last Updated:</strong> {selectedEmployee.lastUpdatedDate || "N/A"}</p>
                                </Col>
                            </Row>

                            <hr />

                            <Row>
                                <Col md={6}>
                                    <h6>Employment Details</h6>
                                    <p><strong>Department:</strong> {selectedEmployee.department}</p>
                                    <p><strong>Employee Type:</strong> {selectedEmployee.employeeType}</p>
                                </Col>
                                <Col md={6}>
                                    <h6>Salary Details</h6>
                                    <p><strong>Basic Salary:</strong> ₹{selectedEmployee.basicSalary}</p>
                                    <p><strong>Net Salary:</strong> ₹{selectedEmployee.netSalary || selectedEmployee.basicSalary}</p>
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
                        variant="success"
                        onClick={() => {
                            setShowViewModal(false);
                            handleReactivate(
                                selectedEmployee.id || selectedEmployee.employeeId,
                                `${selectedEmployee.firstName} ${selectedEmployee.lastName}`
                            );
                        }}
                        disabled={isReactivating}
                    >
                        <RotateCcw size={16} className="me-2" /> Reactivate Employee
                    </Button>
                </Modal.Footer>
            </Modal>
        </div>
    );
}

export default InactiveEmployees;