import React, { useEffect, useState } from "react";
import { Form, Row, Col, Card } from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import { useEmployee } from "../../context/hooks";
import { useDepartment } from "../../context/hooks";
import { useAuth } from "../../context/hooks";
import CustomButton from "../../components/buttons/CustomButton";

function AddEmployee() {
  const navigate = useNavigate();
  const {
    addEmployee,
    showToast,
    uploadEmployeePhoto,
    uploadEmployeeDocument,
    employees
  } = useEmployee();
  const { departments } = useDepartment();
  const { signup, user } = useAuth();

  // Initialize State
  const [formData, setFormData] = useState({
    // Basic Information
    employeeId: `EMP${String(Date.now()).slice(-6)}`,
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
    dateOfJoining: new Date().toISOString().split("T")[0],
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

    // Education Details (will store as array)
    education: [],

    // Experience Details (will store as array)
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
    accountStatus: "Active",

    // Security & Verification
    bgVerificationStatus: "Pending",
    policeVerification: "No",
    referenceName: "",
    referenceContact: "",

    // Other Information
    skills: "",
    certifications: "",
    languagesKnown: "",
    medicalConditions: "",
    remarks: "",

    // System Information
    createdBy: "Admin",
    createdDate: new Date().toLocaleDateString(),
    lastUpdatedDate: new Date().toLocaleDateString(),
  });

  const [errors, setErrors] = useState({});
  const [currentEducation, setCurrentEducation] = useState({
    qualification: "",
    university: "",
    passingYear: "",
    percentage: "",
  });
  const [currentExperience, setCurrentExperience] = useState({
    companyName: "",
    jobTitle: "",
    fromDate: "",
    toDate: "",
    reasonForLeaving: "",
  });
  const [uploadedFiles, setUploadedFiles] = useState({
    employeePhoto: null,
    aadhaarUpload: null,
    panUpload: null,
    resumeUpload: null,
    offerLetterUpload: null,
    experienceCertificate: null,
    educationCertificates: null,
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Validation logic
  const validateField = (name, value) => {
    let error = "";
    const stringValue = value ? value.toString().trim() : "";

    // 1. Mandatory Fields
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

    if (requiredFields.includes(name) && stringValue === "") {
      return "This field is required";
    }

    switch (name) {
      /* ================= TEXT ONLY ================= */
      case "firstName":
      case "lastName":
      case "emergencyName":
      case "referenceName":
      case "currentCity":
      case "currentState":
        if (stringValue && !/^[a-zA-Z\s]+$/.test(stringValue))
          error = "Only alphabets allowed";
        break;

      /* ================= MOBILE NUMBERS ================= */
      case "mobile":
      case "altMobile":
      case "emergencyPhone":
      case "referenceContact":
        if (stringValue && !/^[6-9]\d{9}$/.test(stringValue))
          error = "Valid 10-digit number required (starts with 6-9)";
        break;

      /* ================= EMAIL ================= */
      case "officialEmail":
      case "personalEmail":
        if (stringValue && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(stringValue))
          error = "Invalid email address";
        break;

      /* ================= PINCODE ================= */
      case "currentPincode":
      case "permanentPincode":
        if (stringValue && !/^\d{6}$/.test(stringValue))
          error = "Must be exactly 6 digits";
        break;

      /* ================= AGE ================= */
      case "age":
        if (stringValue && (Number(value) < 18 || Number(value) > 70))
          error = "Age must be between 18 and 70";
        break;

      /* ================= SALARY ================= */
      case "basicSalary":
      case "hra":
      case "allowances":
      case "deductions":
        if (stringValue && Number(value) < 0)
          error = "Amount cannot be negative";
        break;

      /* ================= BANK DETAILS ================= */
      case "bankAccountNumber":
        if (stringValue && !/^\d{9,18}$/.test(stringValue))
          error = "Must be 9-18 digits";
        break;

      case "ifscCode":
        if (stringValue && !/^[A-Z]{4}0[A-Z0-9]{6}$/.test(stringValue))
          error = "Invalid IFSC Code format";
        break;

      /* ================= AADHAAR ================= */
      case "aadhaarNumber":
        if (stringValue && !/^\d{12}$/.test(stringValue))
          error = "Aadhaar must be 12 digits";
        break;

      /* ================= PAN ================= */
      case "panNumber":
      case "panCardNumber":
        if (stringValue && !/^[A-Z]{5}[0-9]{4}[A-Z]$/.test(stringValue))
          error = "Invalid PAN format (ABCDE1234F)";
        break;

      /* ================= DATE VALIDATION ================= */
      case "dateOfJoining":
        if (stringValue) {
          const joinDate = new Date(value);
          const today = new Date();
          if (joinDate > today) error = "Date cannot be in future";
        }
        break;

      default:
        break;
    }

    return error;
  };

  // Auto age calculate
  const calculateAge = (dob) => {
    if (!dob) return "";
    const birthDate = new Date(dob);
    const today = new Date();

    let age = today.getFullYear() - birthDate.getFullYear();
    const m = today.getMonth() - birthDate.getMonth();

    if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    return age;
  };

  useEffect(() => {
    if (formData.dob) {
      const age = calculateAge(formData.dob);
      setFormData((prev) => ({
        ...prev,
        age: age,
      }));
    } else {
      setFormData((prev) => ({
        ...prev,
        age: "",
      }));
    }
  }, [formData.dob]);

  // Auto calculate full name
  useEffect(() => {
    const fullName = `${formData.firstName} ${formData.middleName || ""} ${formData.lastName}`.trim();
    setFormData((prev) => ({
      ...prev,
      fullName: fullName,
    }));
  }, [formData.firstName, formData.lastName, formData.middleName]);

  // Auto calculate net salary
  useEffect(() => {
    const basic = parseFloat(formData.basicSalary) || 0;
    const hra = parseFloat(formData.hra) || 0;
    const allowances = parseFloat(formData.allowances) || 0;
    const deductions = parseFloat(formData.deductions) || 0;

    const netSalary = basic + hra + allowances - deductions;
    setFormData((prev) => ({
      ...prev,
      netSalary: netSalary || "",
    }));
  }, [formData.basicSalary, formData.hra, formData.allowances, formData.deductions]);

  // Handle same address checkbox
  const handleSameAddress = (checked) => {
    setFormData((prev) => ({
      ...prev,
      sameAsCurrent: checked,
      permanentAddress: checked ? prev.currentAddress : "",
      permanentCity: checked ? prev.currentCity : "",
      permanentState: checked ? prev.currentState : "",
      permanentCountry: checked ? prev.currentCountry : "",
      permanentPincode: checked ? prev.currentPincode : "",
    }));
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    if (type === "checkbox") {
      if (name === "sameAsCurrent") {
        handleSameAddress(checked);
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

  // Education Methods
  const handleAddEducation = () => {
    if (!currentEducation.qualification || !currentEducation.university) {
      showToast("Please fill Qualification and University fields", "danger");
      try { window.dispatchEvent(new CustomEvent('app:addNotification',{ detail: { title: 'Employee', body: 'Please fill Qualification and University fields', type: 'danger' } })); } catch(e){console.error(e)}
      return;
    }

    const newEducation = {
      id: Date.now(),
      ...currentEducation,
    };

    setFormData((prev) => ({
      ...prev,
      education: [...prev.education, newEducation],
    }));

    setCurrentEducation({
      qualification: "",
      university: "",
      passingYear: "",
      percentage: "",
    });

    showToast("Education added successfully!", "success");
    try { window.dispatchEvent(new CustomEvent('app:addNotification',{ detail: { title: 'Employee', body: 'Education added successfully!', type: 'success' } })); } catch(e){console.error(e)}
  };

  const handleDeleteEducation = (id) => {
    if (window.confirm("Are you sure you want to delete this education record?")) {
      setFormData((prev) => ({
        ...prev,
        education: prev.education.filter((edu) => edu.id !== id),
      }));
      showToast("Education deleted successfully!", "danger");
      try { window.dispatchEvent(new CustomEvent('app:addNotification',{ detail: { title: 'Employee', body: 'Education deleted', type: 'danger' } })); } catch(e){console.error(e)}
    }
  };

  // Experience Methods
  const handleAddExperience = () => {
    if (!currentExperience.companyName || !currentExperience.jobTitle) {
      showToast("Please fill Company Name and Job Title fields", "danger");
      try { window.dispatchEvent(new CustomEvent('app:addNotification',{ detail: { title: 'Employee', body: 'Please fill Company Name and Job Title fields', type: 'danger' } })); } catch(e){console.error(e)}
      return;
    }

    const newExperience = {
      id: Date.now(),
      ...currentExperience,
    };

    setFormData((prev) => ({
      ...prev,
      experience: [...prev.experience, newExperience],
    }));

    setCurrentExperience({
      companyName: "",
      jobTitle: "",
      fromDate: "",
      toDate: "",
      reasonForLeaving: "",
    });

    showToast("Experience added successfully!", "success");
    try { window.dispatchEvent(new CustomEvent('app:addNotification',{ detail: { title: 'Employee', body: 'Experience added successfully!', type: 'success' } })); } catch(e){console.error(e)}
  };

  const handleDeleteExperience = (id) => {
    if (window.confirm("Are you sure you want to delete this experience record?")) {
      setFormData((prev) => ({
        ...prev,
        experience: prev.experience.filter((exp) => exp.id !== id),
      }));
      showToast("Experience deleted successfully!", "danger");
      try { window.dispatchEvent(new CustomEvent('app:addNotification',{ detail: { title: 'Employee', body: 'Experience deleted', type: 'danger' } })); } catch(e){console.error(e)}
    }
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
    console.log("Form submit initiated");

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

    // Validate system access - remove username check since we now use officialEmail
    // System role is now optional and can be set without password

    // If there are errors
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      console.log("Validation errors:", newErrors);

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
    console.log("Starting employee submission...");

    try {
      // Only admin can create employee system accounts
      if (!user || user.role !== "admin") {
        console.log("User check failed:", user);
        showToast("Unauthorized: only admins can add employees.", "danger");
        navigate('/dashboard');
        setIsSubmitting(false);
        return;
      }
      console.log("Admin check passed");
      // Prepare final employee data
      const finalEmployeeData = {
        ...formData,
        employeeId: `EMP${String(Date.now()).slice(-6)}`,
        lastUpdatedDate: new Date().toLocaleDateString(),
        totalExperience: calculateTotalExperience(),
        documents: {
          aadhaarUpload: "",
          panUpload: "",
          resumeUpload: "",
          offerLetterUpload: "",
          experienceCertificate: "",
          educationCertificates: "",
        },
        employeePhotoUrl: "",
      };

      // Create temporary employee ID for file uploads
      const tempEmployeeId = `EMP${String(Date.now()).slice(-6)}`;

      // Upload employee photo if selected
      if (uploadedFiles.employeePhoto) {
        try {
          const photoUrl = await uploadEmployeePhoto(
            tempEmployeeId,
            uploadedFiles.employeePhoto
          );
          finalEmployeeData.employeePhotoUrl = photoUrl;
          showToast("Employee photo uploaded successfully!", "success");
          try { window.dispatchEvent(new CustomEvent('app:addNotification',{ detail: { title: 'Employee', body: 'Employee photo uploaded successfully!', type: 'success' } })); } catch(e){console.error(e)}
        } catch (error) {
          console.error("Error uploading photo:", error);
          showToast("Error uploading photo", "danger");
          try { window.dispatchEvent(new CustomEvent('app:addNotification',{ detail: { title: 'Employee', body: 'Error uploading photo', type: 'danger' } })); } catch(e){console.error(e)}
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
              tempEmployeeId,
              field,
              uploadedFiles[field]
            );
            finalEmployeeData.documents[field] = docUrl;
            showToast(`${field} uploaded successfully!`, "success");
          } catch (error) {
            console.error(`Error uploading ${field}:`, error);
            showToast(`Error uploading ${field}`, "warning");
          }
        }
      }

      // If a system account was provided (password present), create auth user
      if (formData.password && formData.officialEmail) {
        console.log("Creating signup for email:", formData.officialEmail);
        const created = signup(formData.officialEmail, `${formData.firstName} ${formData.lastName}`.trim(), formData.password, 'employee');
        if (!created) {
          console.log("Signup failed - account exists");
          showToast('Employee account already exists for this email and role', 'danger');
          setIsSubmitting(false);
          return;
        }
        console.log("Signup successful");
      }

      // Add employee to Firebase
      console.log("Adding employee to database...");
      await addEmployee(finalEmployeeData);
      showToast("Employee added successfully!", "success");
      try { window.dispatchEvent(new CustomEvent('app:addNotification',{ detail: { title: 'Employee', body: 'Employee added successfully!', type: 'success' } })); } catch(e){console.error(e)}

      // Navigate to employees list
      setTimeout(() => {
        navigate("/employees/all");
      }, 1500);
    } catch (error) {
      console.error("Error adding employee:", error);
      showToast("Error adding employee to database: " + error.message, "danger");
      try { window.dispatchEvent(new CustomEvent('app:addNotification',{ detail: { title: 'Employee', body: 'Error adding employee to database: ' + error.message, type: 'danger' } })); } catch(e){console.error(e)}
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div style={{
      padding: "20px",
      backgroundColor: "#f8f9fa",
      minHeight: "100vh",
    }}>
      <Form onSubmit={handleSubmit}>
        <div className="d-flex justify-content-between align-items-center mb-4">
          <h2 className="text-primary fw-bold">Add New Employee</h2>
          <div className="d-flex gap-2">
            <CustomButton
              variant="outline-secondary"
              onClick={() => navigate(-1)}
              disabled={isSubmitting}
            >
              Cancel
            </CustomButton>
            <CustomButton
              variant="primary"
              type="submit"
              disabled={isSubmitting}
            >
              {isSubmitting ? "Saving..." : "Save Employee"}
            </CustomButton>
          </div>
        </div>

        {/* Rest of the form remains the same */}
        {/* 1. Basic Employee Information */}
        <Card className="shadow-sm border-0 mb-4">
          <Card.Header className="bg-white py-3">
            <h5 className="text-primary">Basic Employee Information</h5>
          </Card.Header>
          <Card.Body>
            <Row className="mb-3">
              <Form.Group as={Col} md={3}>
                <Form.Label>Employee ID</Form.Label>
                <Form.Control
                  type="text"
                  value={formData.employeeId}
                  readOnly
                  className="bg-light fw-bold"
                />
              </Form.Group>
              <Form.Group as={Col} md={3}>
                <Form.Label>First Name *</Form.Label>
                <Form.Control
                  type="text"
                  name="firstName"
                  value={formData.firstName}
                  onChange={handleChange}
                  isInvalid={!!errors.firstName}
                />
                <Form.Control.Feedback type="invalid">
                  {errors.firstName}
                </Form.Control.Feedback>
              </Form.Group>
              <Form.Group as={Col} md={3}>
                <Form.Label>Last Name *</Form.Label>
                <Form.Control
                  name="lastName"
                  value={formData.lastName}
                  onChange={handleChange}
                  isInvalid={!!errors.lastName}
                />
                <Form.Control.Feedback type="invalid">
                  {errors.lastName}
                </Form.Control.Feedback>
              </Form.Group>
              <Form.Group as={Col} md={3}>
                <Form.Label>Full Name</Form.Label>
                <Form.Control
                  name="fullName"
                  value={formData.fullName}
                  readOnly
                  className="bg-light"
                />
              </Form.Group>
            </Row>
            <Row className="mb-3">
              <Form.Group as={Col} md={2}>
                <Form.Label>Gender</Form.Label>
                <Form.Select
                  name="gender"
                  value={formData.gender}
                  onChange={handleChange}
                >
                  <option value="">Select</option>
                  <option>Male</option>
                  <option>Female</option>
                  <option>Other</option>
                </Form.Select>
              </Form.Group>
              <Form.Group as={Col} md={2}>
                <Form.Label>Date of Birth</Form.Label>
                <Form.Control
                  type="date"
                  name="dob"
                  value={formData.dob}
                  onChange={handleChange}
                />
              </Form.Group>
              <Form.Group as={Col} md={1}>
                <Form.Label>Age</Form.Label>
                <Form.Control
                  type="number"
                  name="age"
                  value={formData.age}
                  readOnly
                  className="bg-light"
                />
              </Form.Group>
              <Form.Group as={Col} md={2}>
                <Form.Label>Marital Status</Form.Label>
                <Form.Select
                  name="maritalStatus"
                  value={formData.maritalStatus}
                  onChange={handleChange}
                >
                  <option value="">Select</option>
                  <option>Single</option>
                  <option>Married</option>
                  <option>Divorced</option>
                  <option>Widowed</option>
                </Form.Select>
              </Form.Group>
              <Form.Group as={Col} md={2}>
                <Form.Label>Nationality</Form.Label>
                <Form.Control
                  name="nationality"
                  value={formData.nationality}
                  onChange={handleChange}
                />
              </Form.Group>
              <Form.Group as={Col} md={2}>
                <Form.Label>Blood Group</Form.Label>
                <Form.Control
                  name="bloodGroup"
                  value={formData.bloodGroup}
                  onChange={handleChange}
                  placeholder="A+"
                />
              </Form.Group>
              <Form.Group as={Col} md={1}>
                <Form.Label>Photo</Form.Label>
                <Form.Control
                  type="file"
                  name="employeePhoto"
                  onChange={(e) => {
                    const file = e.target.files[0];
                    if (file) {
                      setUploadedFiles((prev) => ({
                        ...prev,
                        employeePhoto: file,
                      }));
                      showToast("Photo selected successfully!", "success");
                      try { window.dispatchEvent(new CustomEvent('app:addNotification',{ detail: { title: 'Employee', body: 'Photo selected successfully!', type: 'success' } })); } catch(e){console.error(e)}
                    }
                  }}
                  accept="image/*"
                />
              </Form.Group>
            </Row>
          </Card.Body>
        </Card>

        {/* 2. Contact Information */}
        <Card className="shadow-sm border-0 mb-4">
          <Card.Header className="bg-white py-3">
            <h5 className="mb-0 text-primary">Contact Information</h5>
          </Card.Header>
          <Card.Body className="p-4">
            <Row className="mb-4">
              <Form.Group as={Col} md={3}>
                <Form.Label className="fw-semibold">
                  Mobile Number *
                </Form.Label>
                <Form.Control
                  name="mobile"
                  value={formData.mobile}
                  onChange={handleChange}
                  isInvalid={!!errors.mobile}
                />
                <Form.Control.Feedback type="invalid">
                  {errors.mobile}
                </Form.Control.Feedback>
              </Form.Group>
              <Form.Group as={Col} md={3}>
                <Form.Label className="fw-semibold">Alternate Mobile</Form.Label>
                <Form.Control
                  name="altMobile"
                  value={formData.altMobile}
                  onChange={handleChange}
                />
              </Form.Group>
              <Form.Group as={Col} md={3}>
                <Form.Label className="fw-semibold">
                  Official Email *
                </Form.Label>
                <Form.Control
                  type="email"
                  name="officialEmail"
                  value={formData.officialEmail}
                  onChange={handleChange}
                  isInvalid={!!errors.officialEmail}
                />
                <Form.Control.Feedback type="invalid">
                  {errors.officialEmail}
                </Form.Control.Feedback>
              </Form.Group>
              <Form.Group as={Col} md={3}>
                <Form.Label className="fw-semibold">Personal Email</Form.Label>
                <Form.Control
                  type="email"
                  name="personalEmail"
                  value={formData.personalEmail}
                  onChange={handleChange}
                />
              </Form.Group>
            </Row>

            <hr className="my-4" />
            <h6 className="mb-3 text-secondary fw-bold">
              Emergency Contact Details
            </h6>

            <Row className="mb-4">
              <Form.Group as={Col} md={4}>
                <Form.Label className="fw-semibold">
                  Emergency Contact Name
                </Form.Label>
                <Form.Control
                  name="emergencyName"
                  placeholder="Full Name"
                  value={formData.emergencyName}
                  onChange={handleChange}
                />
              </Form.Group>
              <Form.Group as={Col} md={4}>
                <Form.Label className="fw-semibold">
                  Emergency Contact Number
                </Form.Label>
                <Form.Control
                  name="emergencyPhone"
                  value={formData.emergencyPhone}
                  onChange={handleChange}
                  placeholder="10-digit number"
                />
              </Form.Group>
            </Row>
          </Card.Body>
        </Card>

        {/* 3. Address Details */}
        <Card className="shadow-sm border-0 mb-4">
          <Card.Header className="bg-white py-3">
            <h5 className="mb-0 text-primary">Address Details</h5>
          </Card.Header>
          <Card.Body className="p-4">
            <h6 className="mb-3 text-secondary fw-bold">Current Address</h6>
            <Row className="mb-4">
              <Form.Group as={Col} md={12}>
                <Form.Label className="fw-semibold">Current Address</Form.Label>
                <Form.Control
                  as="textarea"
                  rows={2}
                  name="currentAddress"
                  value={formData.currentAddress}
                  onChange={handleChange}
                />
              </Form.Group>
            </Row>
            <Row className="mb-4">
              <Form.Group as={Col} md={3}>
                <Form.Label className="fw-semibold">City</Form.Label>
                <Form.Control
                  name="currentCity"
                  value={formData.currentCity}
                  onChange={handleChange}
                />
              </Form.Group>
              <Form.Group as={Col} md={3}>
                <Form.Label className="fw-semibold">State</Form.Label>
                <Form.Control
                  name="currentState"
                  value={formData.currentState}
                  onChange={handleChange}
                />
              </Form.Group>
              <Form.Group as={Col} md={3}>
                <Form.Label className="fw-semibold">Country</Form.Label>
                <Form.Control
                  name="currentCountry"
                  value={formData.currentCountry}
                  onChange={handleChange}
                />
              </Form.Group>
              <Form.Group as={Col} md={3}>
                <Form.Label className="fw-semibold">Pincode</Form.Label>
                <Form.Control
                  name="currentPincode"
                  value={formData.currentPincode}
                  onChange={handleChange}
                  maxLength="6"
                />
              </Form.Group>
            </Row>

            <hr className="my-4" />
            <h6 className="mb-3 text-secondary fw-bold">Permanent Address</h6>

            <div className="mb-3">
              <Form.Check
                type="checkbox"
                id="sameAsCurrent"
                label="Same as Current Address"
                checked={formData.sameAsCurrent}
                onChange={(e) => handleSameAddress(e.target.checked)}
              />
            </div>

            {!formData.sameAsCurrent && (
              <>
                <Row className="mb-4">
                  <Form.Group as={Col} md={12}>
                    <Form.Label className="fw-semibold">Permanent Address</Form.Label>
                    <Form.Control
                      as="textarea"
                      rows={2}
                      name="permanentAddress"
                      value={formData.permanentAddress}
                      onChange={handleChange}
                    />
                  </Form.Group>
                </Row>
                <Row className="mb-4">
                  <Form.Group as={Col} md={3}>
                    <Form.Label className="fw-semibold">City</Form.Label>
                    <Form.Control
                      name="permanentCity"
                      value={formData.permanentCity}
                      onChange={handleChange}
                    />
                  </Form.Group>
                  <Form.Group as={Col} md={3}>
                    <Form.Label className="fw-semibold">State</Form.Label>
                    <Form.Control
                      name="permanentState"
                      value={formData.permanentState}
                      onChange={handleChange}
                    />
                  </Form.Group>
                  <Form.Group as={Col} md={3}>
                    <Form.Label className="fw-semibold">Country</Form.Label>
                    <Form.Control
                      name="permanentCountry"
                      value={formData.permanentCountry}
                      onChange={handleChange}
                    />
                  </Form.Group>
                  <Form.Group as={Col} md={3}>
                    <Form.Label className="fw-semibold">Pincode</Form.Label>
                    <Form.Control
                      name="permanentPincode"
                      value={formData.permanentPincode}
                      onChange={handleChange}
                      maxLength="6"
                    />
                  </Form.Group>
                </Row>
              </>
            )}
          </Card.Body>
        </Card>

        {/* 4. Job / Company Details */}
        <Card className="shadow-sm border-0 mb-4">
          <Card.Header className="bg-white py-3">
            <h5 className="mb-0 text-primary">Job / Company Details</h5>
          </Card.Header>
          <Card.Body className="p-4">
            <Row className="mb-4">
              <Form.Group as={Col} md={3}>
                <Form.Label className="fw-semibold">
                  Department *
                </Form.Label>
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
                      <option>Administration</option>
                      <option>Human Resources</option>
                      <option>Finance</option>
                      <option>IT</option>
                      <option>Medical</option>
                      <option>Nursing</option>
                      <option>Support Staff</option>
                    </>
                  )}
                </Form.Select>
                <Form.Control.Feedback type="invalid">
                  {errors.department}
                </Form.Control.Feedback>
              </Form.Group>
              <Form.Group as={Col} md={3}>
                <Form.Label className="fw-semibold">
                  Designation *
                </Form.Label>
                <Form.Control
                  name="designation"
                  value={formData.designation}
                  onChange={handleChange}
                  isInvalid={!!errors.designation}
                />
                <Form.Control.Feedback type="invalid">
                  {errors.designation}
                </Form.Control.Feedback>
              </Form.Group>
              <Form.Group as={Col} md={3}>
                <Form.Label className="fw-semibold">Role</Form.Label>
                <Form.Control
                  name="role"
                  value={formData.role}
                  onChange={handleChange}
                />
              </Form.Group>
              <Form.Group as={Col} md={3}>
                <Form.Label className="fw-semibold">Employee Type</Form.Label>
                <Form.Select
                  name="employeeType"
                  value={formData.employeeType}
                  onChange={handleChange}
                >
                  <option>Full Time</option>
                  <option>Part Time</option>
                  <option>Intern</option>
                  <option>Contract</option>
                </Form.Select>
              </Form.Group>
            </Row>

            <Row className="mb-4">
              <Form.Group as={Col} md={3}>
                <Form.Label className="fw-semibold">
                  Date of Joining *
                </Form.Label>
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
              <Form.Group as={Col} md={3}>
                <Form.Label className="fw-semibold">Reporting Manager</Form.Label>
                <Form.Select
                  name="reportingManager"
                  value={formData.reportingManager}
                  onChange={handleChange}
                >
                  <option value="">Select Reporting Manager</option>
                  {employees && employees.length > 0 ? (
                    employees
                      .filter(emp => emp.employmentStatus === "Active")
                      .map(emp => (
                        <option key={emp.id || emp.employeeId} value={emp.firstName + " " + emp.lastName}>
                          {emp.firstName} {emp.lastName} - {emp.designation}
                        </option>
                      ))
                  ) : (
                    <option disabled>No employees available</option>
                  )}
                </Form.Select>
              </Form.Group>
              <Form.Group as={Col} md={3}>
                <Form.Label className="fw-semibold">Work Location</Form.Label>
                <Form.Control
                  name="workLocation"
                  value={formData.workLocation}
                  onChange={handleChange}
                />
              </Form.Group>
              <Form.Group as={Col} md={3}>
                <Form.Label className="fw-semibold">Shift Timing</Form.Label>
                <Form.Control
                  name="shiftTiming"
                  value={formData.shiftTiming}
                  onChange={handleChange}
                  placeholder="e.g., 9:00 AM - 6:00 PM"
                />
              </Form.Group>
            </Row>

            <Row className="mb-4">
              <Form.Group as={Col} md={3}>
                <Form.Label className="fw-semibold">Probation Period</Form.Label>
                <Form.Control
                  name="probationPeriod"
                  value={formData.probationPeriod}
                  onChange={handleChange}
                  placeholder="e.g., 3 months"
                />
              </Form.Group>
              <Form.Group as={Col} md={3}>
                <Form.Label className="fw-semibold">Employment Status</Form.Label>
                <Form.Select
                  name="employmentStatus"
                  value={formData.employmentStatus}
                  onChange={handleChange}
                >
                  <option>Active</option>
                  <option>On Hold</option>
                  <option>Terminated</option>
                  <option>Resigned</option>
                </Form.Select>
              </Form.Group>
            </Row>
          </Card.Body>
        </Card>

        {/* 5. Salary & Payroll Details */}
        <Card className="shadow-sm border-0 mb-4">
          <Card.Header className="bg-white py-3">
            <h5 className="mb-0 text-primary">Salary & Payroll Details</h5>
          </Card.Header>
          <Card.Body className="p-4">
            <Row className="mb-4">
              <Form.Group as={Col} md={3}>
                <Form.Label className="fw-semibold">Salary Type</Form.Label>
                <Form.Select
                  name="salaryType"
                  value={formData.salaryType}
                  onChange={handleChange}
                >
                  <option>Monthly</option>
                  <option>Hourly</option>
                </Form.Select>
              </Form.Group>
              <Form.Group as={Col} md={3}>
                <Form.Label className="fw-semibold">
                  Basic Salary *
                </Form.Label>
                <Form.Control
                  type="number"
                  name="basicSalary"
                  value={formData.basicSalary}
                  onChange={handleChange}
                  isInvalid={!!errors.basicSalary}
                />
                <Form.Control.Feedback type="invalid">
                  {errors.basicSalary}
                </Form.Control.Feedback>
              </Form.Group>
              <Form.Group as={Col} md={3}>
                <Form.Label className="fw-semibold">HRA</Form.Label>
                <Form.Control
                  type="number"
                  name="hra"
                  value={formData.hra}
                  onChange={handleChange}
                />
              </Form.Group>
              <Form.Group as={Col} md={3}>
                <Form.Label className="fw-semibold">Allowances</Form.Label>
                <Form.Control
                  type="number"
                  name="allowances"
                  value={formData.allowances}
                  onChange={handleChange}
                />
              </Form.Group>
            </Row>

            <Row className="mb-4">
              <Form.Group as={Col} md={3}>
                <Form.Label className="fw-semibold">Deductions</Form.Label>
                <Form.Control
                  type="number"
                  name="deductions"
                  value={formData.deductions}
                  onChange={handleChange}
                />
              </Form.Group>
              <Form.Group as={Col} md={3}>
                <Form.Label className="fw-semibold text-primary">
                  Net Salary
                </Form.Label>
                <Form.Control
                  type="number"
                  name="netSalary"
                  value={formData.netSalary}
                  readOnly
                  className="bg-light fw-bold"
                />
              </Form.Group>
            </Row>

            <hr className="my-4" />
            <h6 className="mb-3 text-secondary fw-bold">Bank Details</h6>

            <Row className="mb-4">
              <Form.Group as={Col} md={3}>
                <Form.Label className="fw-semibold">Bank Name</Form.Label>
                <Form.Control
                  name="bankName"
                  value={formData.bankName}
                  onChange={handleChange}
                />
              </Form.Group>
              <Form.Group as={Col} md={3}>
                <Form.Label className="fw-semibold">Account Number</Form.Label>
                <Form.Control
                  name="bankAccountNumber"
                  value={formData.bankAccountNumber}
                  onChange={handleChange}
                  maxLength="18"
                />
              </Form.Group>
              <Form.Group as={Col} md={3}>
                <Form.Label className="fw-semibold">IFSC Code</Form.Label>
                <Form.Control
                  name="ifscCode"
                  value={formData.ifscCode}
                  onChange={handleChange}
                  placeholder="e.g., SBIN0001234"
                />
              </Form.Group>
            </Row>

            <Row className="mb-4">
              <Form.Group as={Col} md={3}>
                <Form.Label className="fw-semibold">UAN Number</Form.Label>
                <Form.Control
                  name="uanNumber"
                  value={formData.uanNumber}
                  onChange={handleChange}
                  placeholder="12-digit UAN"
                />
              </Form.Group>
              <Form.Group as={Col} md={3}>
                <Form.Label className="fw-semibold">PF Account Number</Form.Label>
                <Form.Control
                  name="pfAccountNumber"
                  value={formData.pfAccountNumber}
                  onChange={handleChange}
                />
              </Form.Group>
              <Form.Group as={Col} md={3}>
                <Form.Label className="fw-semibold">PAN Number</Form.Label>
                <Form.Control
                  name="panNumber"
                  value={formData.panNumber}
                  onChange={handleChange}
                  placeholder="ABCDE1234F"
                />
              </Form.Group>
            </Row>
          </Card.Body>
        </Card>

        {/* 6. Education Details */}
        <Card className="shadow-sm border-0 mb-4">
          <Card.Header className="bg-white py-3 d-flex justify-content-between">
            <h5 className="mb-0 text-primary">Education Details</h5>
            <CustomButton
              variant="outline-success"
              size="sm"
              onClick={handleAddEducation}
            >
              ➕ Add Education
            </CustomButton>
          </Card.Header>
          <Card.Body className="p-4">
            <Row className="mb-4">
              <Form.Group as={Col} md={3}>
                <Form.Label className="fw-semibold">Highest Qualification</Form.Label>
                <Form.Control
                  name="qualification"
                  value={currentEducation.qualification}
                  onChange={(e) => setCurrentEducation({...currentEducation, qualification: e.target.value})}
                  placeholder="e.g., B.Tech, MBA"
                />
              </Form.Group>
              <Form.Group as={Col} md={3}>
                <Form.Label className="fw-semibold">University/College</Form.Label>
                <Form.Control
                  name="university"
                  value={currentEducation.university}
                  onChange={(e) => setCurrentEducation({...currentEducation, university: e.target.value})}
                  placeholder="University name"
                />
              </Form.Group>
              <Form.Group as={Col} md={2}>
                <Form.Label className="fw-semibold">Passing Year</Form.Label>
                <Form.Control
                  type="number"
                  name="passingYear"
                  value={currentEducation.passingYear}
                  onChange={(e) => setCurrentEducation({...currentEducation, passingYear: e.target.value})}
                  placeholder="YYYY"
                />
              </Form.Group>
              <Form.Group as={Col} md={2}>
                <Form.Label className="fw-semibold">Percentage/CGPA</Form.Label>
                <Form.Control
                  name="percentage"
                  value={currentEducation.percentage}
                  onChange={(e) => setCurrentEducation({...currentEducation, percentage: e.target.value})}
                  placeholder="e.g., 85% or 8.5"
                />
              </Form.Group>
            </Row>

            {/* Education History Table */}
            <h6 className="text-secondary fw-bold mb-3">Education History</h6>
            {formData.education.length === 0 ? (
              <p className="text-muted">No education records added yet.</p>
            ) : (
              <table className="table table-bordered">
                <thead className="table-light">
                  <tr>
                    <th>#</th>
                    <th>Qualification</th>
                    <th>University</th>
                    <th>Year</th>
                    <th>Percentage/CGPA</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {formData.education.map((edu, index) => (
                    <tr key={edu.id}>
                      <td>{index + 1}</td>
                      <td>{edu.qualification}</td>
                      <td>{edu.university}</td>
                      <td>{edu.passingYear}</td>
                      <td>{edu.percentage}</td>
                      <td className="text-center">
                        <CustomButton
                          variant="outline-danger"
                          size="sm"
                          onClick={() => handleDeleteEducation(edu.id)}
                        >
                          Delete
                        </CustomButton>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </Card.Body>
        </Card>

        {/* 7. Experience Details */}
        <Card className="shadow-sm border-0 mb-4">
          <Card.Header className="bg-white py-3 d-flex justify-content-between">
            <h5 className="mb-0 text-primary">Experience Details</h5>
            <CustomButton
              variant="outline-success"
              size="sm"
              onClick={handleAddExperience}
            >
              ➕ Add Experience
            </CustomButton>
          </Card.Header>
          <Card.Body className="p-4">
            <Row className="mb-4">
              <Form.Group as={Col} md={2}>
                <Form.Label className="fw-semibold">Total Experience</Form.Label>
                <Form.Control
                  value={calculateTotalExperience()}
                  readOnly
                  className="bg-light fw-bold"
                />
              </Form.Group>
              <Form.Group as={Col} md={3}>
                <Form.Label className="fw-semibold">Company Name</Form.Label>
                <Form.Control
                  name="companyName"
                  value={currentExperience.companyName}
                  onChange={(e) => setCurrentExperience({...currentExperience, companyName: e.target.value})}
                  placeholder="Previous employer"
                />
              </Form.Group>
              <Form.Group as={Col} md={3}>
                <Form.Label className="fw-semibold">Job Title</Form.Label>
                <Form.Control
                  name="jobTitle"
                  value={currentExperience.jobTitle}
                  onChange={(e) => setCurrentExperience({...currentExperience, jobTitle: e.target.value})}
                  placeholder="Designation/Role"
                />
              </Form.Group>
              <Form.Group as={Col} md={2}>
                <Form.Label className="fw-semibold">From Date</Form.Label>
                <Form.Control
                  type="date"
                  name="fromDate"
                  value={currentExperience.fromDate}
                  onChange={(e) => setCurrentExperience({...currentExperience, fromDate: e.target.value})}
                />
              </Form.Group>
              <Form.Group as={Col} md={2}>
                <Form.Label className="fw-semibold">To Date</Form.Label>
                <Form.Control
                  type="date"
                  name="toDate"
                  value={currentExperience.toDate}
                  onChange={(e) => setCurrentExperience({...currentExperience, toDate: e.target.value})}
                />
              </Form.Group>
            </Row>
            <Row className="mb-4">
              <Form.Group as={Col} md={12}>
                <Form.Label className="fw-semibold">Reason for Leaving</Form.Label>
                <Form.Control
                  as="textarea"
                  rows={1}
                  name="reasonForLeaving"
                  value={currentExperience.reasonForLeaving}
                  onChange={(e) => setCurrentExperience({...currentExperience, reasonForLeaving: e.target.value})}
                  placeholder="Brief reason for leaving"
                />
              </Form.Group>
            </Row>

            {/* Experience History Table */}
            <h6 className="text-secondary fw-bold mb-3">Experience History</h6>
            {formData.experience.length === 0 ? (
              <p className="text-muted">No experience records added yet.</p>
            ) : (
              <table className="table table-bordered">
                <thead className="table-light">
                  <tr>
                    <th>#</th>
                    <th>Company</th>
                    <th>Job Title</th>
                    <th>From</th>
                    <th>To</th>
                    <th>Reason for Leaving</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {formData.experience.map((exp, index) => (
                    <tr key={exp.id}>
                      <td>{index + 1}</td>
                      <td>{exp.companyName}</td>
                      <td>{exp.jobTitle}</td>
                      <td>{exp.fromDate}</td>
                      <td>{exp.toDate}</td>
                      <td>{exp.reasonForLeaving}</td>
                      <td className="text-center">
                        <CustomButton
                          variant="outline-danger"
                          size="sm"
                          onClick={() => handleDeleteExperience(exp.id)}
                        >
                          Delete
                        </CustomButton>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </Card.Body>
        </Card>

        {/* 8. Identity & Documents */}
        <Card className="shadow-sm border-0 mb-4">
          <Card.Header className="bg-white py-3">
            <h5 className="mb-0 text-primary">Identity & Documents</h5>
          </Card.Header>
          <Card.Body className="p-4">
            <Row className="mb-4">
              <Form.Group as={Col} md={3}>
                <Form.Label className="fw-semibold">Aadhaar Number</Form.Label>
                <Form.Control
                  name="aadhaarNumber"
                  value={formData.aadhaarNumber}
                  onChange={handleChange}
                  maxLength="12"
                  placeholder="12-digit Aadhaar"
                />
              </Form.Group>
              <Form.Group as={Col} md={3}>
                <Form.Label className="fw-semibold">PAN Card Number</Form.Label>
                <Form.Control
                  name="panCardNumber"
                  value={formData.panCardNumber}
                  onChange={handleChange}
                  placeholder="ABCDE1234F"
                />
              </Form.Group>
              <Form.Group as={Col} md={3}>
                <Form.Label className="fw-semibold">Passport Number</Form.Label>
                <Form.Control
                  name="passportNumber"
                  value={formData.passportNumber}
                  onChange={handleChange}
                />
              </Form.Group>
              <Form.Group as={Col} md={3}>
                <Form.Label className="fw-semibold">Driving License</Form.Label>
                <Form.Control
                  name="drivingLicenseNumber"
                  value={formData.drivingLicenseNumber}
                  onChange={handleChange}
                />
              </Form.Group>
            </Row>

            <hr className="my-4" />
            <h6 className="mb-3 text-secondary fw-bold">Document Uploads</h6>

            <Row className="mb-4">
              {[
                { label: "Aadhaar Upload", field: "aadhaarUpload" },
                { label: "PAN Upload", field: "panUpload" },
                { label: "Resume/CV", field: "resumeUpload" },
                { label: "Offer Letter", field: "offerLetterUpload" },
                { label: "Experience Certificate", field: "experienceCertificate" },
                { label: "Education Certificates", field: "educationCertificates" },
              ].map((doc, index) => (
                <Form.Group as={Col} md={4} key={index} className="mb-3">
                  <Form.Label className="fw-semibold">{doc.label}</Form.Label>
                  <Form.Control
                    type="file"
                    onChange={(e) => {
                      const file = e.target.files[0];
                      if (file) {
                        setUploadedFiles((prev) => ({
                          ...prev,
                          [doc.field]: file,
                        }));
                        showToast(`${doc.label} selected successfully!`, "success");
                      }
                    }}
                    accept=".pdf,.jpg,.jpeg,.png"
                  />
                </Form.Group>
              ))}
            </Row>
          </Card.Body>
        </Card>

        {/* 9. System Access Details */}
        <Card className="shadow-sm border-0 mb-4">
          <Card.Header className="bg-white py-3">
            <div className="d-flex justify-content-between align-items-center">
              <h5 className="mb-0 text-primary">System Access Details</h5>
              <small className="text-muted">Admin Only: Set credentials for employee login</small>
            </div>
          </Card.Header>
          <Card.Body className="p-4">
            <div className="alert alert-info" role="alert">
              <strong>Note:</strong> Only admins can register and set employee credentials. Employees will use the email and password provided here to log in to the system.
            </div>
            <Row className="mb-4">
              <Form.Group as={Col} md={3}>
                <Form.Label className="fw-semibold">Official Email for Login *</Form.Label>
                <Form.Control
                  type="email"
                  name="officialEmail"
                  value={formData.officialEmail}
                  onChange={handleChange}
                  isInvalid={!!errors.officialEmail}
                  placeholder="employee@company.com"
                />
                <Form.Control.Feedback type="invalid">
                  {errors.officialEmail}
                </Form.Control.Feedback>
                <Form.Text className="d-block mt-1 text-muted">This email will be used for system login</Form.Text>
              </Form.Group>
              <Form.Group as={Col} md={3}>
                <Form.Label className="fw-semibold">System Password</Form.Label>
                <Form.Control
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Set secure password"
                />
                <Form.Text className="d-block mt-1 text-muted">Leave empty if you don't want to enable login</Form.Text>
              </Form.Group>
              <Form.Group as={Col} md={3}>
                <Form.Label className="fw-semibold">Account Status</Form.Label>
                <Form.Select
                  name="accountStatus"
                  value={formData.accountStatus}
                  onChange={handleChange}
                >
                  <option>Active</option>
                  <option>Disabled</option>
                  <option>Suspended</option>
                </Form.Select>
              </Form.Group>
              <Form.Group as={Col} md={3}>
                <Form.Label className="fw-semibold">System Role</Form.Label>
                <Form.Select
                  name="systemRole"
                  value={formData.systemRole}
                  onChange={handleChange}
                >
                  <option value="">Select Role</option>
                  <option>Employee</option>
                  <option>Manager</option>
                  <option>Admin</option>
                </Form.Select>
              </Form.Group>
            </Row>
          </Card.Body>
        </Card>

        {/* 10. Security & Verification */}
        <Card className="shadow-sm border-0 mb-4">
          <Card.Header className="bg-white py-3">
            <h5 className="mb-0 text-primary">Security & Verification</h5>
          </Card.Header>
          <Card.Body className="p-4">
            <Row className="mb-4">
              <Form.Group as={Col} md={3}>
                <Form.Label className="fw-semibold">
                  Background Verification
                </Form.Label>
                <Form.Select
                  name="bgVerificationStatus"
                  value={formData.bgVerificationStatus}
                  onChange={handleChange}
                >
                  <option>Pending</option>
                  <option>In Progress</option>
                  <option>Completed</option>
                  <option>Failed</option>
                </Form.Select>
              </Form.Group>
              <Form.Group as={Col} md={3}>
                <Form.Label className="fw-semibold">
                  Police Verification
                </Form.Label>
                <Form.Select
                  name="policeVerification"
                  value={formData.policeVerification}
                  onChange={handleChange}
                >
                  <option>No</option>
                  <option>Yes</option>
                  <option>In Progress</option>
                </Form.Select>
              </Form.Group>
              <Form.Group as={Col} md={3}>
                <Form.Label className="fw-semibold">
                  Reference Name
                </Form.Label>
                <Form.Control
                  name="referenceName"
                  value={formData.referenceName}
                  onChange={handleChange}
                />
              </Form.Group>
              <Form.Group as={Col} md={3}>
                <Form.Label className="fw-semibold">
                  Reference Contact
                </Form.Label>
                <Form.Control
                  name="referenceContact"
                  value={formData.referenceContact}
                  onChange={handleChange}
                  placeholder="10-digit number"
                />
              </Form.Group>
            </Row>
          </Card.Body>
        </Card>

        {/* 11. Other Information */}
        <Card className="shadow-sm border-0 mb-4">
          <Card.Header className="bg-white py-3">
            <h5 className="mb-0 text-primary">Other Information</h5>
          </Card.Header>
          <Card.Body className="p-4">
            <Row className="mb-4">
              <Form.Group as={Col} md={6}>
                <Form.Label className="fw-semibold">Skills</Form.Label>
                <Form.Control
                  as="textarea"
                  rows={2}
                  name="skills"
                  value={formData.skills}
                  onChange={handleChange}
                  placeholder="Technical and soft skills"
                />
              </Form.Group>
              <Form.Group as={Col} md={6}>
                <Form.Label className="fw-semibold">Certifications</Form.Label>
                <Form.Control
                  as="textarea"
                  rows={2}
                  name="certifications"
                  value={formData.certifications}
                  onChange={handleChange}
                  placeholder="Professional certifications"
                />
              </Form.Group>
            </Row>

            <Row className="mb-4">
              <Form.Group as={Col} md={6}>
                <Form.Label className="fw-semibold">Languages Known</Form.Label>
                <Form.Control
                  as="textarea"
                  rows={1}
                  name="languagesKnown"
                  value={formData.languagesKnown}
                  onChange={handleChange}
                  placeholder="e.g., English, Hindi, Marathi"
                />
              </Form.Group>
              <Form.Group as={Col} md={6}>
                <Form.Label className="fw-semibold">
                  Medical Conditions (Optional)
                </Form.Label>
                <Form.Control
                  as="textarea"
                  rows={1}
                  name="medicalConditions"
                  value={formData.medicalConditions}
                  onChange={handleChange}
                  placeholder="Any medical conditions"
                />
              </Form.Group>
            </Row>

            <Row>
              <Form.Group as={Col} md={12}>
                <Form.Label className="fw-semibold">Notes / Remarks</Form.Label>
                <Form.Control
                  as="textarea"
                  rows={3}
                  name="remarks"
                  value={formData.remarks}
                  onChange={handleChange}
                  placeholder="Additional notes or remarks"
                />
              </Form.Group>
            </Row>
          </Card.Body>
        </Card>

        {/* 12. System Information */}
        <Card className="shadow-sm border-0 mb-5 bg-light">
          <Card.Header className="bg-transparent py-3">
            <h5 className="mb-0 text-secondary">System Information & Audit</h5>
          </Card.Header>
          <Card.Body className="p-4">
            <Row className="mb-4">
              <Form.Group as={Col} md={3}>
                <Form.Label className="text-muted small">Created By</Form.Label>
                <Form.Control
                  type="text"
                  value={formData.createdBy}
                  readOnly
                  className="bg-white border-0"
                />
              </Form.Group>
              <Form.Group as={Col} md={3}>
                <Form.Label className="text-muted small">
                  Created Date
                </Form.Label>
                <Form.Control
                  type="text"
                  value={formData.createdDate}
                  readOnly
                  className="bg-white border-0"
                />
              </Form.Group>
              <Form.Group as={Col} md={3}>
                <Form.Label className="text-muted small">
                  Last Updated
                </Form.Label>
                <Form.Control
                  type="text"
                  value={formData.lastUpdatedDate}
                  readOnly
                  className="bg-white border-0"
                />
              </Form.Group>
            </Row>
          </Card.Body>
        </Card>
      </Form>
    </div>
  );
}

export default AddEmployee;