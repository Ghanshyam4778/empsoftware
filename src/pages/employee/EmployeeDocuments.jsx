import React, { useState, useEffect } from "react";
import { Table, Card, Row, Col, Form, Badge, Button, Modal } from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import { useEmployee } from "../../context/hooks";
import { CheckSquare, Download, Eye, Upload } from "lucide-react";
// import { uploadEmployeeDocument } from "../../services/firebaseService";

function EmployeeDocuments() {
    const navigate = useNavigate();
    const { employees, showToast } = useEmployee();
    const [employeeDocs, setEmployeeDocs] = useState([]);
    const [filteredDocs, setFilteredDocs] = useState([]);
    const [searchTerm, setSearchTerm] = useState("");
    const [documentFilter, setDocumentFilter] = useState("All");
    const [verificationFilter, setVerificationFilter] = useState("All");
    const [showUploadModal, setShowUploadModal] = useState(false);
    const [selectedEmployee, setSelectedEmployee] = useState(null);
    const [documentType, setDocumentType] = useState("");
    const [documentFile, setDocumentFile] = useState(null);
    const [isUploading] = useState(false); // const [isUploading, setIsUploading] = useState(false);
    const [verifiedDocs, setVerifiedDocs] = useState({});

    // Document types for filtering
    const documentTypes = [
        "All",
        "Aadhaar Card",
        "PAN Card",
        "Passport",
        "Driving License",
        "Resume/CV",
        "Offer Letter",
        "Experience Certificate",
        "Education Certificate",
        "Appointment Letter",
        "ID Card",
        "Medical Certificate",
        "Background Verification",
        "Police Verification",
        "Bank Details",
        "PF Documents"
    ];

    // Prepare document data from employees
    useEffect(() => {
        const docs = [];

        employees.forEach(employee => {
            // Add identity documents
            if (employee.aadhaarNumber) {
                docs.push({
                    id: `${employee.employeeId}_aadhaar`,
                    employeeId: employee.employeeId,
                    employeeName: `${employee.firstName} ${employee.lastName}`,
                    documentType: "Aadhaar Card",
                    documentNumber: employee.aadhaarNumber,
                    uploadDate: employee.createdDate,
                    verificationStatus: employee.bgVerificationStatus === "Completed" ? "Verified" : "Pending",
                    lastVerified: employee.lastUpdatedDate,
                    department: employee.department,
                    status: employee.employmentStatus,
                    fileUrl: employee.documents?.aadhaarUpload
                });
            }

            if (employee.panCardNumber) {
                docs.push({
                    id: `${employee.employeeId}_pan`,
                    employeeId: employee.employeeId,
                    employeeName: `${employee.firstName} ${employee.lastName}`,
                    documentType: "PAN Card",
                    documentNumber: employee.panCardNumber,
                    uploadDate: employee.createdDate,
                    verificationStatus: "Verified",
                    lastVerified: employee.lastUpdatedDate,
                    department: employee.department,
                    status: employee.employmentStatus,
                    fileUrl: employee.documents?.panUpload
                });
            }

            // Add other document types from the documents object
            const docFields = [
                { key: 'resumeUpload', type: 'Resume/CV' },
                { key: 'offerLetterUpload', type: 'Offer Letter' },
                { key: 'experienceCertificate', type: 'Experience Certificate' },
                { key: 'educationCertificates', type: 'Education Certificate' }
            ];

            docFields.forEach(docField => {
                if (employee.documents && employee.documents[docField.key]) {
                    docs.push({
                        id: `${employee.employeeId}_${docField.key}`,
                        employeeId: employee.employeeId,
                        employeeName: `${employee.firstName} ${employee.lastName}`,
                        documentType: docField.type,
                        documentNumber: "N/A",
                        uploadDate: employee.createdDate,
                        verificationStatus: "Pending",
                        lastVerified: "N/A",
                        department: employee.department,
                        status: employee.employmentStatus,
                        fileUrl: employee.documents[docField.key]
                    });
                }
            });
        });

        // Use setTimeout to defer state update
        const timeoutId = setTimeout(() => {
            setEmployeeDocs(docs);
            setFilteredDocs(docs);
        }, 0);

        return () => clearTimeout(timeoutId);
    }, [employees]);

    // Apply filters
    useEffect(() => {
        let result = [...employeeDocs];

        // Search filter
        if (searchTerm) {
            const term = searchTerm.toLowerCase();
            result = result.filter(doc =>
                doc.employeeName.toLowerCase().includes(term) ||
                doc.employeeId.toLowerCase().includes(term) ||
                doc.documentType.toLowerCase().includes(term) ||
                doc.documentNumber.toLowerCase().includes(term)
            );
        }

        // Document type filter
        if (documentFilter !== "All") {
            result = result.filter(doc => doc.documentType === documentFilter);
        }

        // Verification filter
        if (verificationFilter !== "All") {
            result = result.filter(doc => doc.verificationStatus === verificationFilter);
        }

        // Use setTimeout to defer state update
        const timeoutId = setTimeout(() => {
            setFilteredDocs(result);
        }, 0);

        return () => clearTimeout(timeoutId);
    }, [searchTerm, documentFilter, verificationFilter, employeeDocs]);

    const getVerificationBadge = (status) => {
        switch (status) {
            case "Verified": return <Badge bg="success">Verified</Badge>;
            case "Pending": return <Badge bg="warning" text="dark">Pending</Badge>;
            case "Expired": return <Badge bg="danger">Expired</Badge>;
            case "Rejected": return <Badge bg="secondary">Rejected</Badge>;
            default: return <Badge bg="light" text="dark">{status}</Badge>;
        }
    };

    const getStatusBadge = (status) => {
        switch (status) {
            case "Active": return <Badge bg="success">Active</Badge>;
            case "Terminated": return <Badge bg="danger">Terminated</Badge>;
            case "Resigned": return <Badge bg="secondary">Resigned</Badge>;
            default: return <Badge bg="light" text="dark">{status}</Badge>;
        }
    };

    const handleViewDocument = (doc) => {
        if (doc.fileUrl) {
            window.open(doc.fileUrl, '_blank');
        } else {
            alert("No document file available for preview.");
        }
    };

    const handleDownloadDocument = (doc) => {
        if (doc.fileUrl) {
            // Simulate download
            const link = document.createElement('a');
            link.href = doc.fileUrl;
            link.download = `${doc.employeeId}_${doc.documentType.replace(/\s+/g, '_')}.pdf`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        } else {
            alert("No document file available for download.");
        }
    };

    const handleUploadClick = (employee) => {
        setSelectedEmployee(employee);
        setShowUploadModal(true);
    };

    const handleFileUpload = () => {
        if (!documentFile || !documentType) {
            alert("Please select a document type and file.");
            return;
        }

        // TODO: Implement actual file upload logic
        alert(`Document ${documentType} uploaded for ${selectedEmployee.employeeName}`);
        setShowUploadModal(false);
        setDocumentFile(null);
        setDocumentType("");
        setSelectedEmployee(null);
    };

    const handleVerifyDocument = (docId) => {
        if (window.confirm("Mark this document as verified?")) {
            setVerifiedDocs(prev => ({
                ...prev,
                [docId]: true
            }));
            showToast("Document verified successfully!", "success");
        }
    };

    return (
        <div style={{ padding: "20px", backgroundColor: "#f8f9fa", minHeight: "100vh" }}>
            <Card className="shadow-sm border-0 mb-4">
                <Card.Header className="bg-white py-3 d-flex justify-content-between align-items-center">
                    <h5 className="text-primary mb-0">
                        <i className="bi bi-folder-fill me-2"></i>
                        Employee Documents Management
                    </h5>
                    <Button
                        variant="primary"
                        onClick={() => navigate("/employees/add")}
                    >
                        <i className="bi bi-person-plus me-2"></i>
                        Add Employee
                    </Button>
                </Card.Header>
                <Card.Body>
                    {/* Filters */}
                    <Row className="mb-4">
                        <Col md={3}>
                            <Form.Group>
                                <Form.Label className="fw-semibold">Search Documents</Form.Label>
                                <Form.Control
                                    type="text"
                                    placeholder="Search by employee, document..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                />
                            </Form.Group>
                        </Col>
                        <Col md={3}>
                            <Form.Group>
                                <Form.Label className="fw-semibold">Document Type</Form.Label>
                                <Form.Select
                                    value={documentFilter}
                                    onChange={(e) => setDocumentFilter(e.target.value)}
                                >
                                    {documentTypes.map((type, index) => (
                                        <option key={index} value={type}>{type}</option>
                                    ))}
                                </Form.Select>
                            </Form.Group>
                        </Col>
                        <Col md={3}>
                            <Form.Group>
                                <Form.Label className="fw-semibold">Verification Status</Form.Label>
                                <Form.Select
                                    value={verificationFilter}
                                    onChange={(e) => setVerificationFilter(e.target.value)}
                                >
                                    <option value="All">All Status</option>
                                    <option value="Verified">Verified</option>
                                    <option value="Pending">Pending</option>
                                    <option value="Expired">Expired</option>
                                    <option value="Rejected">Rejected</option>
                                </Form.Select>
                            </Form.Group>
                        </Col>
                        <Col md={3} className="d-flex align-items-end">
                            <Button
                                variant="outline-secondary"
                                onClick={() => {
                                    setSearchTerm("");
                                    setDocumentFilter("All");
                                    setVerificationFilter("All");
                                }}
                                className="w-100"
                            >
                                Clear Filters
                            </Button>
                        </Col>
                    </Row>

                    {/* Stats */}
                    <Row className="mb-4">
                        <Col md={3}>
                            <Card className="border-0 bg-primary bg-opacity-10">
                                <Card.Body className="p-3">
                                    <h6 className="text-muted mb-1">Total Documents</h6>
                                    <h3 className="text-primary mb-0">{employeeDocs.length}</h3>
                                </Card.Body>
                            </Card>
                        </Col>
                        <Col md={3}>
                            <Card className="border-0 bg-success bg-opacity-10">
                                <Card.Body className="p-3">
                                    <h6 className="text-muted mb-1">Verified</h6>
                                    <h3 className="text-success mb-0">
                                        {employeeDocs.filter(doc => doc.verificationStatus === "Verified").length}
                                    </h3>
                                </Card.Body>
                            </Card>
                        </Col>
                        <Col md={3}>
                            <Card className="border-0 bg-warning bg-opacity-10">
                                <Card.Body className="p-3">
                                    <h6 className="text-muted mb-1">Pending</h6>
                                    <h3 className="text-warning mb-0">
                                        {employeeDocs.filter(doc => doc.verificationStatus === "Pending").length}
                                    </h3>
                                </Card.Body>
                            </Card>
                        </Col>
                        <Col md={3}>
                            <Card className="border-0 bg-danger bg-opacity-10">
                                <Card.Body className="p-3">
                                    <h6 className="text-muted mb-1">Missing</h6>
                                    <h3 className="text-danger mb-0">
                                        {/* Calculate missing essential documents */}
                                        {employees.length * 3 - employeeDocs.filter(doc =>
                                            ["Aadhaar Card", "PAN Card", "Resume/CV"].includes(doc.documentType)
                                        ).length}
                                    </h3>
                                </Card.Body>
                            </Card>
                        </Col>
                    </Row>

                    {/* Documents Table */}
                    <div className="table-responsive">
                        <Table hover className="border">
                            <thead className="table-light">
                                <tr>
                                    <th>Employee ID</th>
                                    <th>Employee Name</th>
                                    <th>Document Type</th>
                                    <th>Document Number</th>
                                    <th>Department</th>
                                    <th>Upload Date</th>
                                    <th>Verification</th>
                                    <th>Employee Status</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredDocs.length === 0 ? (
                                    <tr>
                                        <td colSpan="9" className="text-center py-4">
                                            <div className="text-muted">
                                                <i className="bi bi-folder-x fs-1"></i>
                                                <p className="mt-2">No documents found</p>
                                            </div>
                                        </td>
                                    </tr>
                                ) : (
                                    filteredDocs.map((doc) => (
                                        <tr key={doc.id}>
                                            <td className="fw-bold">{doc.employeeId}</td>
                                            <td>
                                                <div className="fw-semibold">{doc.employeeName}</div>
                                            </td>
                                            <td>
                                                <div className="d-flex align-items-center">
                                                    <i className={`bi ${doc.documentType.includes("Aadhaar") ? "bi-card-text" :
                                                        doc.documentType.includes("PAN") ? "bi-credit-card" :
                                                            doc.documentType.includes("Passport") ? "bi-passport" :
                                                                doc.documentType.includes("License") ? "bi-car-front" :
                                                                    doc.documentType.includes("Resume") ? "bi-file-earmark-person" :
                                                                        doc.documentType.includes("Certificate") ? "bi-award" :
                                                                            "bi-file-earmark"
                                                        } me-2 text-primary`}></i>
                                                    <span>{doc.documentType}</span>
                                                </div>
                                            </td>
                                            <td>
                                                <code>{doc.documentNumber}</code>
                                            </td>
                                            <td>
                                                <Badge bg="info">{doc.department}</Badge>
                                            </td>
                                            <td>{doc.uploadDate}</td>
                                            <td>{getVerificationBadge(doc.verificationStatus)}</td>
                                            <td>{getStatusBadge(doc.status)}</td>
                                            <td>
                                                <div className="d-flex gap-2">
                                                    <Button
                                                        variant="outline-primary"
                                                        size="sm"
                                                        title="View"
                                                        onClick={() => handleViewDocument(doc)}
                                                        disabled={!doc.fileUrl}
                                                    >
                                                        <Eye size={16} />
                                                    </Button>
                                                    <Button
                                                        variant="outline-success"
                                                        size="sm"
                                                        title="Download"
                                                        onClick={() => handleDownloadDocument(doc)}
                                                        disabled={!doc.fileUrl}
                                                    >
                                                        <Download size={16} />
                                                    </Button>
                                                    <Button
                                                        variant="outline-warning"
                                                        size="sm"
                                                        title="Verify"
                                                        onClick={() => handleVerifyDocument(doc.id)}
                                                        disabled={doc.verificationStatus === "Verified" || verifiedDocs[doc.id]}
                                                    >
                                                        <CheckSquare size={16} />
                                                    </Button>
                                                    <Button
                                                        variant="outline-secondary"
                                                        size="sm"
                                                        title="Upload New"
                                                        onClick={() => handleUploadClick({
                                                            employeeId: doc.employeeId,
                                                            employeeName: doc.employeeName
                                                        })}
                                                    >
                                                        <Upload size={16} />
                                                    </Button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </Table>
                    </div>

                    {/* Document Types Summary */}
                    <Card className="border-0 bg-light mt-4">
                        <Card.Body className="p-3">
                            <h6 className="fw-bold mb-3">Document Compliance Summary</h6>
                            <Row>
                                {["Aadhaar Card", "PAN Card", "Resume/CV", "Experience Certificate"].map((type) => (
                                    <Col md={3} key={type} className="mb-3">
                                        <div className="d-flex align-items-center">
                                            <div className={`rounded-circle p-2 me-3 ${employeeDocs.filter(doc => doc.documentType === type).length >= employees.length * 0.9 ? "bg-success" :
                                                employeeDocs.filter(doc => doc.documentType === type).length >= employees.length * 0.7 ? "bg-warning" : "bg-danger"
                                                }`}>
                                                <i className="bi bi-file-text text-white"></i>
                                            </div>
                                            <div>
                                                <h6 className="mb-0">{type}</h6>
                                                <p className="text-muted mb-0">
                                                    {employeeDocs.filter(doc => doc.documentType === type).length} of {employees.length} employees
                                                    ({Math.round((employeeDocs.filter(doc => doc.documentType === type).length / employees.length) * 100)}%)
                                                </p>
                                            </div>
                                        </div>
                                    </Col>
                                ))}
                            </Row>
                        </Card.Body>
                    </Card>
                </Card.Body>
            </Card>

            {/* Upload Document Modal */}
            <Modal show={showUploadModal} onHide={() => setShowUploadModal(false)}>
                <Modal.Header closeButton>
                    <Modal.Title>Upload Document</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    {selectedEmployee && (
                        <div className="mb-3">
                            <p>
                                <strong>Employee:</strong> {selectedEmployee.employeeName} ({selectedEmployee.employeeId})
                            </p>
                        </div>
                    )}
                    <Form.Group className="mb-3">
                        <Form.Label>Document Type</Form.Label>
                        <Form.Select
                            value={documentType}
                            onChange={(e) => setDocumentType(e.target.value)}
                        >
                            <option value="">Select Document Type</option>
                            {documentTypes.filter(type => type !== "All").map((type, index) => (
                                <option key={index} value={type}>{type}</option>
                            ))}
                        </Form.Select>
                    </Form.Group>
                    <Form.Group className="mb-3">
                        <Form.Label>Upload File</Form.Label>
                        <Form.Control
                            type="file"
                            onChange={(e) => setDocumentFile(e.target.files[0])}
                            accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
                        />
                        <Form.Text className="text-muted">
                            Accepted formats: PDF, JPG, PNG, DOC, DOCX (Max 10MB)
                        </Form.Text>
                    </Form.Group>
                </Modal.Body>
                <Modal.Footer>
                    <Button
                        variant="secondary"
                        onClick={() => setShowUploadModal(false)}
                        disabled={isUploading}
                    >
                        Cancel
                    </Button>
                    <Button
                        variant="primary"
                        onClick={handleFileUpload}
                        disabled={isUploading}
                    >
                        {isUploading ? "Uploading..." : "Upload Document"}
                    </Button>
                </Modal.Footer>
            </Modal>
        </div>
    );
}

export default EmployeeDocuments;