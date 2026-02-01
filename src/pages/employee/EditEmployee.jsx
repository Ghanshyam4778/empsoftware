import React, { useEffect, useState } from "react";
import { Form, Row, Col, Card } from "react-bootstrap";
import { useNavigate, useParams } from "react-router-dom";
import { useEmployee } from "../../context/hooks";
import { useDepartment } from "../../context/hooks";
import CustomButton from "../../components/buttons/CustomButton";

function EditEmployee() {
  const navigate = useNavigate();
  const { id } = useParams();
  const { 
    updateEmployee, 
    showToast, 
    getEmployeeById,
    uploadEmployeePhoto,
    uploadEmployeeDocument
  } = useEmployee();
  const { departments } = useDepartment();
  
  const [isLoading, setIsLoading] = useState(true);
  const [formData, setFormData] = useState({
    // Basic Information
    employeeId: "",
    firstName: "",
    lastName: "",
    fullName: "",
    gender: "",
    dob: "",
    age: "",
    bloodGroup: "",
    maritalStatus: "",
    nationality: "",
    employeePhoto: "",

    // Contact Information
    mobile: "",
    altMobile: "",
    officialEmail: "",
    personalEmail: "",
    emergencyName: "",
    emergencyPhone: "",

    // Address Details
    currentAddress: "",
    currentCity: "",
    currentState: "",
    currentCountry: "",
    currentPincode: "",
    permanentAddress: "",
    permanentCity: "",
    permanentState: "",
    permanentCountry: "",
    permanentPincode: "",
    sameAsCurrent: false,

    // Job/Company Details
    department: "",
    designation: "",
    role: "",
    employeeType: "Full Time",
    dateOfJoining: "",
    reportingManager: "",
    workLocation: "",
    shiftTiming: "",
    probationPeriod: "",
    employmentStatus: "Active",

    // Salary & Payroll Details
    salaryType: "Monthly",
    basicSalary: "",
    hra: "",
    allowances: "",
    deductions: "",
    netSalary: "",
    bankName: "",
    bankAccountNumber: "",
    ifscCode: "",
    uanNumber: "",
    pfAccountNumber: "",
    panNumber: "",

    // Education Details
    education: [],

    // Experience Details
    experience: [],

    // Identity & Documents
    aadhaarNumber: "",
    panCardNumber: "",
    passportNumber: "",
    drivingLicenseNumber: "",
    documents: {
      aadhaarUpload: "",
      panUpload: "",
      resumeUpload: "",
      offerLetterUpload: "",
      experienceCertificate: "",
      educationCertificates: "",
    },

    // System Access Details
    username: "",
    password: "",
    systemRole: "",
    systemAccess: "",
  });

  const [uploadedFiles, setUploadedFiles] = useState({});
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Load employee data when component mounts
  useEffect(() => {
    const loadEmployeeData = async () => {
      try {
        setIsLoading(true);
        
        let employee = null;
        
        // First try to get from sessionStorage
        const sessionData = sessionStorage.getItem('editEmployeeData');
        if (sessionData) {
          try {
            employee = JSON.parse(sessionData);
            console.log("Employee loaded from sessionStorage:", employee);
          } catch (parseError) {
            console.error("Error parsing sessionStorage data:", parseError);
            employee = null;
          }
          // Clear sessionStorage after reading
          sessionStorage.removeItem('editEmployeeData');
        }
        
        // If no sessionStorage data and we have an ID, fetch from Firebase
        if (!employee && id) {
          console.log("Fetching from Firebase with ID:", id);
          try {
            employee = await getEmployeeById(id);
            console.log("Employee loaded from context:", employee);
          } catch (firebaseError) {
            console.error("Context fetch error:", firebaseError);
            // If fetch fails, just continue with null employee
          }
        }

        // Set the form data with employee info
        if (employee && (employee.firstName || employee.lastName || employee.employeeId)) {
          setFormData(prev => ({
            ...prev,
            ...employee,
            id: employee.id || id || "",
            firstName: employee.firstName || "",
            lastName: employee.lastName || "",
            employeeId: employee.employeeId || "",
          }));
          console.log("Form data updated successfully");
          setIsLoading(false);
        } else {
          console.warn("No valid employee data found");
          showToast("Employee not found. Redirecting to employee list...", "danger");
          try { window.dispatchEvent(new CustomEvent('app:addNotification',{ detail: { title: 'Employee', body: 'Employee not found. Redirecting to employee list...', type: 'danger' } })); } catch(e){console.error(e)}
          setTimeout(() => {
            navigate("/employees/all");
          }, 1500);
          setIsLoading(false);
        }
      } catch (error) {
        console.error("Error loading employee data:", error);
        showToast("Error loading employee data", "danger");
        try { window.dispatchEvent(new CustomEvent('app:addNotification',{ detail: { title: 'Employee', body: 'Error loading employee data', type: 'danger' } })); } catch(e){console.error(e)}
        setTimeout(() => {
          navigate("/employees/all");
        }, 1500);
        setIsLoading(false);
      }
    };

    // Only load if we're on the edit page
    if (id) {
      loadEmployeeData();
    } else {
      // No ID provided, redirect back
      navigate("/employees/all");
    }
  }, [id, navigate, showToast, getEmployeeById]);

  // Validation
  const validateField = (fieldName, value) => {
    if (!value && ["firstName", "lastName", "mobile", "officialEmail", "department", "designation", "dateOfJoining", "basicSalary"].includes(fieldName)) {
      return `${fieldName.replace(/([A-Z])/g, " $1").trim()} is required`;
    }

    switch (fieldName) {
      case "mobile":
      case "altMobile":
        if (value && !/^\d{10}$/.test(value.replace(/\D/g, ""))) {
          return "Mobile number must be 10 digits";
        }
        break;
      case "officialEmail":
      case "personalEmail":
        if (value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
          return "Invalid email format";
        }
        break;
      case "panNumber":
        if (value && !/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/.test(value)) {
          return "Invalid PAN format";
        }
        break;
      case "aadhaarNumber":
        if (value && !/^\d{12}$/.test(value.replace(/\D/g, ""))) {
          return "Aadhaar number must be 12 digits";
        }
        break;
      case "age":
        if (value && (value < 18 || value > 70)) {
          return "Age must be between 18 and 70";
        }
        break;
      case "basicSalary":
        if (value && value < 0) {
          return "Salary cannot be negative";
        }
        break;
      default:
        return "";
    }
    return "";
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    if (type === "checkbox") {
      if (name === "sameAsCurrent") {
        if (checked) {
          setFormData((prev) => ({
            ...prev,
            permanentAddress: prev.currentAddress,
            permanentCity: prev.currentCity,
            permanentState: prev.currentState,
            permanentCountry: prev.currentCountry,
            permanentPincode: prev.currentPincode,
            sameAsCurrent: true,
          }));
        } else {
          setFormData((prev) => ({
            ...prev,
            sameAsCurrent: false,
          }));
        }
      }
      return;
    }

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    setErrors((prev) => ({
      ...prev,
      [name]: "",
    }));
  };

  // Calculate total experience
  const calculateTotalExperience = () => {
    if (formData.experience.length === 0) return "0 years";

    let totalMonths = 0;
    formData.experience.forEach((exp) => {
      if (exp.fromDate && exp.toDate) {
        const from = new Date(exp.fromDate);
        const to = new Date(exp.toDate);
        const months = (to.getFullYear() - from.getFullYear()) * 12 + (to.getMonth() - from.getMonth());
        totalMonths += months;
      }
    });

    const years = Math.floor(totalMonths / 12);
    const months = totalMonths % 12;

    return years > 0 ? `${years} years ${months} months` : `${months} months`;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const newErrors = {};
    const requiredFields = [
      "firstName",
      "lastName",
      "mobile",
      "officialEmail",
      "department",
      "designation",
      "dateOfJoining",
      "basicSalary",
    ];

    // Validate required fields
    requiredFields.forEach((field) => {
      const error = validateField(field, formData[field]);
      if (error) newErrors[field] = error;
    });

    // If there are errors
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);

      // Scroll to first error
      setTimeout(() => {
        const firstError = document.querySelector(".is-invalid");
        firstError?.scrollIntoView({
          behavior: "smooth",
          block: "center",
        });
        firstError?.focus();
      }, 100);

      return;
    }

    setIsSubmitting(true);

    try {
      const finalEmployeeData = {
        ...formData,
        lastUpdatedDate: new Date().toLocaleDateString(),
        totalExperience: calculateTotalExperience(),
      };

      // Get the employee ID for Firebase reference
      const employeeId = formData.id || id;

      // Upload employee photo if new file selected
      if (uploadedFiles.employeePhoto) {
        try {
          const photoUrl = await uploadEmployeePhoto(
            employeeId,
            uploadedFiles.employeePhoto
          );
          finalEmployeeData.employeePhoto = photoUrl;
          showToast("Employee photo updated successfully!", "success");
          try { window.dispatchEvent(new CustomEvent('app:addNotification',{ detail: { title: 'Employee', body: 'Employee photo updated successfully!', type: 'success' } })); } catch(e){console.error(e)}
        } catch (error) {
          console.error("Error uploading photo:", error);
          showToast("Error uploading photo", "warning");
          try { window.dispatchEvent(new CustomEvent('app:addNotification',{ detail: { title: 'Employee', body: 'Error uploading photo', type: 'warning' } })); } catch(e){console.error(e)}
        }
      }

      // Upload documents if selected
      const documentFields = [
        "aadhaarUpload",
        "panUpload",
        "resumeUpload",
        "offerLetterUpload",
        "experienceCertificate",
        "educationCertificates",
      ];

      for (const field of documentFields) {
        if (uploadedFiles[field]) {
          try {
            const docUrl = await uploadEmployeeDocument(
              employeeId,
              field,
              uploadedFiles[field]
            );
            finalEmployeeData.documents[field] = docUrl;
            showToast(`${field} updated successfully!`, "success");
          } catch (error) {
            console.error(`Error uploading ${field}:`, error);
            showToast(`Error uploading ${field}`, "warning");
          }
        }
      }

      // Update employee in Firebase
      await updateEmployee(employeeId, finalEmployeeData);
      showToast("Employee updated successfully!", "success");
      try { window.dispatchEvent(new CustomEvent('app:addNotification',{ detail: { title: 'Employee', body: 'Employee updated successfully!', type: 'success' } })); } catch(e){console.error(e)}

      // Navigate back to employees list
      setTimeout(() => {
        navigate("/employees/all");
      }, 1500);
    } catch (error) {
      console.error("Error updating employee:", error);
      showToast("Error updating employee", "danger");
      try { window.dispatchEvent(new CustomEvent('app:addNotification',{ detail: { title: 'Employee', body: 'Error updating employee', type: 'danger' } })); } catch(e){console.error(e)}
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div style={{
        padding: "20px",
        backgroundColor: "#f8f9fa",
        minHeight: "100vh",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
      }}>
        <div className="text-center">
          <div className="spinner-border text-primary mb-3" role="status" style={{ width: "50px", height: "50px" }}>
            <span className="visually-hidden">Loading...</span>
          </div>
          <h5 className="mb-2 text-dark">Loading Employee Data</h5>
          <p className="text-muted">Please wait while we fetch employee information...</p>
          <small className="text-muted d-block mt-3">
            If this takes more than 10 seconds, please try again or navigate back.
          </small>
        </div>
      </div>
    );
  }

  return (
    <div style={{
      padding: "20px",
      backgroundColor: "#f8f9fa",
      minHeight: "100vh",
    }}>
      <Form onSubmit={handleSubmit}>
        {/* Header Card */}
        <Card className="shadow-sm border-0 mb-4">
          <Card.Header className="bg-primary text-white py-3">
            <h4 className="mb-0">
              <i className="bi bi-pencil-square me-2"></i>
              Edit Employee: {formData.firstName} {formData.lastName}
            </h4>
            <small>Update employee information</small>
          </Card.Header>
        </Card>

        {/* Basic Information Section */}
        <Card className="shadow-sm border-0 mb-4">
          <Card.Header className="bg-light py-3">
            <h6 className="mb-0 text-dark">
              <i className="bi bi-person-fill me-2"></i>
              Basic Information
            </h6>
          </Card.Header>
          <Card.Body>
            <Row>
              <Col md={6} className="mb-3">
                <Form.Group>
                  <Form.Label className="fw-semibold">Employee ID (Read-only)</Form.Label>
                  <Form.Control type="text" value={formData.employeeId} disabled />
                </Form.Group>
              </Col>
              <Col md={6} className="mb-3">
                <Form.Group>
                  <Form.Label className="fw-semibold">Gender</Form.Label>
                  <Form.Select
                    name="gender"
                    value={formData.gender}
                    onChange={handleChange}
                  >
                    <option value="">Select Gender</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </Form.Select>
                </Form.Group>
              </Col>
            </Row>

            <Row>
              <Col md={6} className="mb-3">
                <Form.Group>
                  <Form.Label className="fw-semibold">First Name *</Form.Label>
                  <Form.Control
                    type="text"
                    name="firstName"
                    value={formData.firstName}
                    onChange={handleChange}
                    isInvalid={!!errors.firstName}
                    placeholder="Enter first name"
                  />
                  <Form.Control.Feedback type="invalid">
                    {errors.firstName}
                  </Form.Control.Feedback>
                </Form.Group>
              </Col>
              <Col md={6} className="mb-3">
                <Form.Group>
                  <Form.Label className="fw-semibold">Last Name *</Form.Label>
                  <Form.Control
                    type="text"
                    name="lastName"
                    value={formData.lastName}
                    onChange={handleChange}
                    isInvalid={!!errors.lastName}
                    placeholder="Enter last name"
                  />
                  <Form.Control.Feedback type="invalid">
                    {errors.lastName}
                  </Form.Control.Feedback>
                </Form.Group>
              </Col>
            </Row>

            <Row>
              <Col md={6} className="mb-3">
                <Form.Group>
                  <Form.Label className="fw-semibold">Date of Birth</Form.Label>
                  <Form.Control
                    type="date"
                    name="dob"
                    value={formData.dob}
                    onChange={handleChange}
                  />
                </Form.Group>
              </Col>
              <Col md={6} className="mb-3">
                <Form.Group>
                  <Form.Label className="fw-semibold">Age</Form.Label>
                  <Form.Control
                    type="number"
                    name="age"
                    value={formData.age}
                    onChange={handleChange}
                    isInvalid={!!errors.age}
                    placeholder="Enter age"
                  />
                  <Form.Control.Feedback type="invalid">
                    {errors.age}
                  </Form.Control.Feedback>
                </Form.Group>
              </Col>
            </Row>

            <Row>
              <Col md={4} className="mb-3">
                <Form.Group>
                  <Form.Label className="fw-semibold">Blood Group</Form.Label>
                  <Form.Select
                    name="bloodGroup"
                    value={formData.bloodGroup}
                    onChange={handleChange}
                  >
                    <option value="">Select Blood Group</option>
                    <option value="A+">A+</option>
                    <option value="A-">A-</option>
                    <option value="B+">B+</option>
                    <option value="B-">B-</option>
                    <option value="O+">O+</option>
                    <option value="O-">O-</option>
                    <option value="AB+">AB+</option>
                    <option value="AB-">AB-</option>
                  </Form.Select>
                </Form.Group>
              </Col>
              <Col md={4} className="mb-3">
                <Form.Group>
                  <Form.Label className="fw-semibold">Marital Status</Form.Label>
                  <Form.Select
                    name="maritalStatus"
                    value={formData.maritalStatus}
                    onChange={handleChange}
                  >
                    <option value="">Select Status</option>
                    <option value="Single">Single</option>
                    <option value="Married">Married</option>
                    <option value="Divorced">Divorced</option>
                    <option value="Widowed">Widowed</option>
                  </Form.Select>
                </Form.Group>
              </Col>
              <Col md={4} className="mb-3">
                <Form.Group>
                  <Form.Label className="fw-semibold">Nationality</Form.Label>
                  <Form.Control
                    type="text"
                    name="nationality"
                    value={formData.nationality}
                    onChange={handleChange}
                    placeholder="Enter nationality"
                  />
                </Form.Group>
              </Col>
            </Row>

            {/* Employee Photo */}
            <Row>
              <Col md={12} className="mb-3">
                <Form.Group>
                  <Form.Label className="fw-semibold">Employee Photo</Form.Label>
                  <Form.Control
                    type="file"
                    accept="image/*"
                    onChange={(e) => setUploadedFiles(prev => ({
                      ...prev,
                      employeePhoto: e.target.files[0]
                    }))}
                  />
                  {formData.employeePhoto && (
                    <div className="mt-2">
                      <img
                        src={formData.employeePhoto}
                        alt="Employee"
                        style={{ maxHeight: "150px", borderRadius: "8px" }}
                      />
                    </div>
                  )}
                </Form.Group>
              </Col>
            </Row>
          </Card.Body>
        </Card>

        {/* Contact Information Section */}
        <Card className="shadow-sm border-0 mb-4">
          <Card.Header className="bg-light py-3">
            <h6 className="mb-0 text-dark">
              <i className="bi bi-telephone me-2"></i>
              Contact Information
            </h6>
          </Card.Header>
          <Card.Body>
            <Row>
              <Col md={6} className="mb-3">
                <Form.Group>
                  <Form.Label className="fw-semibold">Mobile Number *</Form.Label>
                  <Form.Control
                    type="tel"
                    name="mobile"
                    value={formData.mobile}
                    onChange={handleChange}
                    isInvalid={!!errors.mobile}
                    placeholder="10-digit mobile number"
                  />
                  <Form.Control.Feedback type="invalid">
                    {errors.mobile}
                  </Form.Control.Feedback>
                </Form.Group>
              </Col>
              <Col md={6} className="mb-3">
                <Form.Group>
                  <Form.Label className="fw-semibold">Alternate Mobile</Form.Label>
                  <Form.Control
                    type="tel"
                    name="altMobile"
                    value={formData.altMobile}
                    onChange={handleChange}
                    isInvalid={!!errors.altMobile}
                    placeholder="Alternate mobile number"
                  />
                  <Form.Control.Feedback type="invalid">
                    {errors.altMobile}
                  </Form.Control.Feedback>
                </Form.Group>
              </Col>
            </Row>

            <Row>
              <Col md={6} className="mb-3">
                <Form.Group>
                  <Form.Label className="fw-semibold">Official Email *</Form.Label>
                  <Form.Control
                    type="email"
                    name="officialEmail"
                    value={formData.officialEmail}
                    onChange={handleChange}
                    isInvalid={!!errors.officialEmail}
                    placeholder="company@email.com"
                  />
                  <Form.Control.Feedback type="invalid">
                    {errors.officialEmail}
                  </Form.Control.Feedback>
                </Form.Group>
              </Col>
              <Col md={6} className="mb-3">
                <Form.Group>
                  <Form.Label className="fw-semibold">Personal Email</Form.Label>
                  <Form.Control
                    type="email"
                    name="personalEmail"
                    value={formData.personalEmail}
                    onChange={handleChange}
                    isInvalid={!!errors.personalEmail}
                    placeholder="personal@email.com"
                  />
                  <Form.Control.Feedback type="invalid">
                    {errors.personalEmail}
                  </Form.Control.Feedback>
                </Form.Group>
              </Col>
            </Row>

            <Row>
              <Col md={6} className="mb-3">
                <Form.Group>
                  <Form.Label className="fw-semibold">Emergency Contact Name</Form.Label>
                  <Form.Control
                    type="text"
                    name="emergencyName"
                    value={formData.emergencyName}
                    onChange={handleChange}
                    placeholder="Emergency contact name"
                  />
                </Form.Group>
              </Col>
              <Col md={6} className="mb-3">
                <Form.Group>
                  <Form.Label className="fw-semibold">Emergency Contact Phone</Form.Label>
                  <Form.Control
                    type="tel"
                    name="emergencyPhone"
                    value={formData.emergencyPhone}
                    onChange={handleChange}
                    placeholder="Emergency contact phone"
                  />
                </Form.Group>
              </Col>
            </Row>
          </Card.Body>
        </Card>

        {/* Address Information Section */}
        <Card className="shadow-sm border-0 mb-4">
          <Card.Header className="bg-light py-3">
            <h6 className="mb-0 text-dark">
              <i className="bi bi-house me-2"></i>
              Address Information
            </h6>
          </Card.Header>
          <Card.Body>
            <h6 className="mb-3">Current Address</h6>
            <Row>
              <Col md={12} className="mb-3">
                <Form.Group>
                  <Form.Label className="fw-semibold">Address</Form.Label>
                  <Form.Control
                    type="text"
                    name="currentAddress"
                    value={formData.currentAddress}
                    onChange={handleChange}
                    placeholder="Enter current address"
                  />
                </Form.Group>
              </Col>
            </Row>
            <Row>
              <Col md={6} className="mb-3">
                <Form.Group>
                  <Form.Label className="fw-semibold">City</Form.Label>
                  <Form.Control
                    type="text"
                    name="currentCity"
                    value={formData.currentCity}
                    onChange={handleChange}
                    placeholder="City"
                  />
                </Form.Group>
              </Col>
              <Col md={6} className="mb-3">
                <Form.Group>
                  <Form.Label className="fw-semibold">State</Form.Label>
                  <Form.Control
                    type="text"
                    name="currentState"
                    value={formData.currentState}
                    onChange={handleChange}
                    placeholder="State"
                  />
                </Form.Group>
              </Col>
            </Row>
            <Row>
              <Col md={6} className="mb-3">
                <Form.Group>
                  <Form.Label className="fw-semibold">Country</Form.Label>
                  <Form.Control
                    type="text"
                    name="currentCountry"
                    value={formData.currentCountry}
                    onChange={handleChange}
                    placeholder="Country"
                  />
                </Form.Group>
              </Col>
              <Col md={6} className="mb-3">
                <Form.Group>
                  <Form.Label className="fw-semibold">Pincode</Form.Label>
                  <Form.Control
                    type="text"
                    name="currentPincode"
                    value={formData.currentPincode}
                    onChange={handleChange}
                    placeholder="Pincode"
                  />
                </Form.Group>
              </Col>
            </Row>

            <Row className="my-3">
              <Col md={12}>
                <Form.Check
                  type="checkbox"
                  name="sameAsCurrent"
                  label="Permanent address same as current address"
                  checked={formData.sameAsCurrent}
                  onChange={handleChange}
                />
              </Col>
            </Row>

            {!formData.sameAsCurrent && (
              <>
                <h6 className="mb-3 mt-4">Permanent Address</h6>
                <Row>
                  <Col md={12} className="mb-3">
                    <Form.Group>
                      <Form.Label className="fw-semibold">Address</Form.Label>
                      <Form.Control
                        type="text"
                        name="permanentAddress"
                        value={formData.permanentAddress}
                        onChange={handleChange}
                        placeholder="Enter permanent address"
                      />
                    </Form.Group>
                  </Col>
                </Row>
                <Row>
                  <Col md={6} className="mb-3">
                    <Form.Group>
                      <Form.Label className="fw-semibold">City</Form.Label>
                      <Form.Control
                        type="text"
                        name="permanentCity"
                        value={formData.permanentCity}
                        onChange={handleChange}
                        placeholder="City"
                      />
                    </Form.Group>
                  </Col>
                  <Col md={6} className="mb-3">
                    <Form.Group>
                      <Form.Label className="fw-semibold">State</Form.Label>
                      <Form.Control
                        type="text"
                        name="permanentState"
                        value={formData.permanentState}
                        onChange={handleChange}
                        placeholder="State"
                      />
                    </Form.Group>
                  </Col>
                </Row>
                <Row>
                  <Col md={6} className="mb-3">
                    <Form.Group>
                      <Form.Label className="fw-semibold">Country</Form.Label>
                      <Form.Control
                        type="text"
                        name="permanentCountry"
                        value={formData.permanentCountry}
                        onChange={handleChange}
                        placeholder="Country"
                      />
                    </Form.Group>
                  </Col>
                  <Col md={6} className="mb-3">
                    <Form.Group>
                      <Form.Label className="fw-semibold">Pincode</Form.Label>
                      <Form.Control
                        type="text"
                        name="permanentPincode"
                        value={formData.permanentPincode}
                        onChange={handleChange}
                        placeholder="Pincode"
                      />
                    </Form.Group>
                  </Col>
                </Row>
              </>
            )}
          </Card.Body>
        </Card>

        {/* Job/Company Details Section */}
        <Card className="shadow-sm border-0 mb-4">
          <Card.Header className="bg-light py-3">
            <h6 className="mb-0 text-dark">
              <i className="bi bi-briefcase me-2"></i>
              Job/Company Details
            </h6>
          </Card.Header>
          <Card.Body>
            <Row>
              <Col md={6} className="mb-3">
                <Form.Group>
                  <Form.Label className="fw-semibold">Department *</Form.Label>
                  <Form.Select
                    name="department"
                    value={formData.department}
                    onChange={handleChange}
                    isInvalid={!!errors.department}
                  >
                    <option value="">Select Department</option>
                    {departments && departments.length > 0 ? (
                      departments.map(dept => (
                        <option key={dept.id || dept.departmentId} value={dept.departmentName || dept.id}>
                          {dept.departmentName}
                        </option>
                      ))
                    ) : (
                      <>
                        <option value="HR">HR</option>
                        <option value="Finance">Finance</option>
                        <option value="IT">IT</option>
                        <option value="Operations">Operations</option>
                        <option value="Sales">Sales</option>
                        <option value="Marketing">Marketing</option>
                        <option value="Medical">Medical</option>
                      </>
                    )}
                  </Form.Select>
                  <Form.Control.Feedback type="invalid">
                    {errors.department}
                  </Form.Control.Feedback>
                </Form.Group>
              </Col>
              <Col md={6} className="mb-3">
                <Form.Group>
                  <Form.Label className="fw-semibold">Designation *</Form.Label>
                  <Form.Control
                    type="text"
                    name="designation"
                    value={formData.designation}
                    onChange={handleChange}
                    isInvalid={!!errors.designation}
                    placeholder="Enter designation"
                  />
                  <Form.Control.Feedback type="invalid">
                    {errors.designation}
                  </Form.Control.Feedback>
                </Form.Group>
              </Col>
            </Row>

            <Row>
              <Col md={6} className="mb-3">
                <Form.Group>
                  <Form.Label className="fw-semibold">Employee Type</Form.Label>
                  <Form.Select
                    name="employeeType"
                    value={formData.employeeType}
                    onChange={handleChange}
                  >
                    <option value="Full Time">Full Time</option>
                    <option value="Part Time">Part Time</option>
                    <option value="Contract">Contract</option>
                    <option value="Intern">Intern</option>
                  </Form.Select>
                </Form.Group>
              </Col>
              <Col md={6} className="mb-3">
                <Form.Group>
                  <Form.Label className="fw-semibold">Date of Joining *</Form.Label>
                  <Form.Control
                    type="date"
                    name="dateOfJoining"
                    value={formData.dateOfJoining}
                    onChange={handleChange}
                    isInvalid={!!errors.dateOfJoining}
                  />
                  <Form.Control.Feedback type="invalid">
                    {errors.dateOfJoining}
                  </Form.Control.Feedback>
                </Form.Group>
              </Col>
            </Row>

            <Row>
              <Col md={6} className="mb-3">
                <Form.Group>
                  <Form.Label className="fw-semibold">Work Location</Form.Label>
                  <Form.Control
                    type="text"
                    name="workLocation"
                    value={formData.workLocation}
                    onChange={handleChange}
                    placeholder="Enter work location"
                  />
                </Form.Group>
              </Col>
              <Col md={6} className="mb-3">
                <Form.Group>
                  <Form.Label className="fw-semibold">Employment Status</Form.Label>
                  <Form.Select
                    name="employmentStatus"
                    value={formData.employmentStatus}
                    onChange={handleChange}
                  >
                    <option value="Active">Active</option>
                    <option value="On Hold">On Hold</option>
                    <option value="Terminated">Terminated</option>
                    <option value="Resigned">Resigned</option>
                  </Form.Select>
                </Form.Group>
              </Col>
            </Row>
          </Card.Body>
        </Card>

        {/* Salary & Payroll Details Section */}
        <Card className="shadow-sm border-0 mb-4">
          <Card.Header className="bg-light py-3">
            <h6 className="mb-0 text-dark">
              <i className="bi bi-currency-rupee me-2"></i>
              Salary & Payroll Details
            </h6>
          </Card.Header>
          <Card.Body>
            <Row>
              <Col md={6} className="mb-3">
                <Form.Group>
                  <Form.Label className="fw-semibold">Basic Salary *</Form.Label>
                  <Form.Control
                    type="number"
                    name="basicSalary"
                    value={formData.basicSalary}
                    onChange={handleChange}
                    isInvalid={!!errors.basicSalary}
                    placeholder="Enter basic salary"
                  />
                  <Form.Control.Feedback type="invalid">
                    {errors.basicSalary}
                  </Form.Control.Feedback>
                </Form.Group>
              </Col>
              <Col md={6} className="mb-3">
                <Form.Group>
                  <Form.Label className="fw-semibold">HRA</Form.Label>
                  <Form.Control
                    type="number"
                    name="hra"
                    value={formData.hra}
                    onChange={handleChange}
                    placeholder="Enter HRA"
                  />
                </Form.Group>
              </Col>
            </Row>

            <Row>
              <Col md={6} className="mb-3">
                <Form.Group>
                  <Form.Label className="fw-semibold">Allowances</Form.Label>
                  <Form.Control
                    type="number"
                    name="allowances"
                    value={formData.allowances}
                    onChange={handleChange}
                    placeholder="Enter allowances"
                  />
                </Form.Group>
              </Col>
              <Col md={6} className="mb-3">
                <Form.Group>
                  <Form.Label className="fw-semibold">Deductions</Form.Label>
                  <Form.Control
                    type="number"
                    name="deductions"
                    value={formData.deductions}
                    onChange={handleChange}
                    placeholder="Enter deductions"
                  />
                </Form.Group>
              </Col>
            </Row>

            <Row>
              <Col md={6} className="mb-3">
                <Form.Group>
                  <Form.Label className="fw-semibold">Net Salary</Form.Label>
                  <Form.Control
                    type="number"
                    name="netSalary"
                    value={formData.netSalary}
                    onChange={handleChange}
                    placeholder="Net salary will be calculated"
                  />
                </Form.Group>
              </Col>
              <Col md={6} className="mb-3">
                <Form.Group>
                  <Form.Label className="fw-semibold">Bank Account Number</Form.Label>
                  <Form.Control
                    type="text"
                    name="bankAccountNumber"
                    value={formData.bankAccountNumber}
                    onChange={handleChange}
                    placeholder="Enter bank account number"
                  />
                </Form.Group>
              </Col>
            </Row>

            <Row>
              <Col md={6} className="mb-3">
                <Form.Group>
                  <Form.Label className="fw-semibold">Bank Name</Form.Label>
                  <Form.Control
                    type="text"
                    name="bankName"
                    value={formData.bankName}
                    onChange={handleChange}
                    placeholder="Enter bank name"
                  />
                </Form.Group>
              </Col>
              <Col md={6} className="mb-3">
                <Form.Group>
                  <Form.Label className="fw-semibold">IFSC Code</Form.Label>
                  <Form.Control
                    type="text"
                    name="ifscCode"
                    value={formData.ifscCode}
                    onChange={handleChange}
                    placeholder="Enter IFSC code"
                  />
                </Form.Group>
              </Col>
            </Row>

            <Row>
              <Col md={6} className="mb-3">
                <Form.Group>
                  <Form.Label className="fw-semibold">PAN Number</Form.Label>
                  <Form.Control
                    type="text"
                    name="panNumber"
                    value={formData.panNumber}
                    onChange={handleChange}
                    isInvalid={!!errors.panNumber}
                    placeholder="Enter PAN number"
                  />
                  <Form.Control.Feedback type="invalid">
                    {errors.panNumber}
                  </Form.Control.Feedback>
                </Form.Group>
              </Col>
              <Col md={6} className="mb-3">
                <Form.Group>
                  <Form.Label className="fw-semibold">Aadhaar Number</Form.Label>
                  <Form.Control
                    type="text"
                    name="aadhaarNumber"
                    value={formData.aadhaarNumber}
                    onChange={handleChange}
                    isInvalid={!!errors.aadhaarNumber}
                    placeholder="Enter Aadhaar number"
                  />
                  <Form.Control.Feedback type="invalid">
                    {errors.aadhaarNumber}
                  </Form.Control.Feedback>
                </Form.Group>
              </Col>
            </Row>
          </Card.Body>
        </Card>

        {/* Action Buttons */}
        <Card className="shadow-sm border-0 mb-4">
          <Card.Body>
            <Row>
              <Col className="d-flex gap-2 justify-content-end">
                <CustomButton
                  variant="outline-secondary"
                  onClick={() => navigate("/employees/all")}
                  disabled={isSubmitting}
                >
                  <i className="bi bi-arrow-left me-2"></i>
                  Cancel
                </CustomButton>
                <CustomButton
                  variant="primary"
                  type="submit"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? (
                    <>
                      <span
                        className="spinner-border spinner-border-sm me-2"
                        role="status"
                        aria-hidden="true"
                      ></span>
                      Updating...
                    </>
                  ) : (
                    <>
                      <i className="bi bi-check-circle me-2"></i>
                      Update Employee
                    </>
                  )}
                </CustomButton>
              </Col>
            </Row>
          </Card.Body>
        </Card>
      </Form>
    </div>
  );
}

export default EditEmployee;