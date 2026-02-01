import React, { useState } from "react";
import { Card, Form, Button, Row, Col, Alert } from "react-bootstrap";
import { Save, RotateCcw, Users } from "lucide-react";

function EmployeeSettings() {
  const [settings, setSettings] = useState({
    employeeIDFormat: "EMP-YYYY-MM-00001",
    autoGenerateID: true,
    maxEmployees: "1000",
    probationPeriodMonths: "3",
    noticePeriodDays: "30",
    allowContractors: true,
    requireCompletionDate: true,
    enableEmployeePortal: true,
    allowSelfService: true,
    documentVerification: "Manual",
    backgroundCheck: true,
    medicalCheckup: true,
    drugTesting: false,
    enableEmployeeDocument: true,
    documentRetentionMonths: "24",
    allowReassignment: true,
    notifyManagerOnLeave: true,
    emailOnDeparture: true,
    offerLetterTemplate: "Standard",
    joiningLetterTemplate: "Standard",
  });

  const [saved, setSaved] = useState(false);

  const handleChange = (field, value) => {
    setSettings({ ...settings, [field]: value });
    setSaved(false);
  };

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div>
      <h4 className="mb-4 text-primary fw-bold">Employee Management Settings</h4>

      {saved && <Alert variant="success" className="mb-3">Employee settings saved successfully!</Alert>}

      {/* Employee ID Settings */}
      <Card className="mb-4">
        <Card.Header className="bg-light">
          <h5 className="mb-0">Employee ID Settings</h5>
        </Card.Header>
        <Card.Body>
          <Row className="mb-4">
            <Col md={12}>
              <Form.Group className="mb-3">
                <Form.Label className="fw-bold">Employee ID Format</Form.Label>
                <Form.Control
                  type="text"
                  value={settings.employeeIDFormat}
                  onChange={(e) => handleChange("employeeIDFormat", e.target.value)}
                  placeholder="EMP-YYYY-MM-00001"
                />
                <Form.Text className="text-muted">
                  Use YYYY for year, MM for month, 00001 for counter
                </Form.Text>
              </Form.Group>
            </Col>
          </Row>

          <Form.Check
            type="checkbox"
            label="Auto Generate Employee ID"
            checked={settings.autoGenerateID}
            onChange={(e) => handleChange("autoGenerateID", e.target.checked)}
          />
        </Card.Body>
      </Card>

      {/* Employee Lifecycle */}
      <Card className="mb-4">
        <Card.Header className="bg-light">
          <h5 className="mb-0">Employee Lifecycle Settings</h5>
        </Card.Header>
        <Card.Body>
          <Row className="mb-4">
            <Col md={6}>
              <Form.Group className="mb-3">
                <Form.Label className="fw-bold">Maximum Employees in System</Form.Label>
                <Form.Control
                  type="number"
                  value={settings.maxEmployees}
                  onChange={(e) => handleChange("maxEmployees", e.target.value)}
                  min="100"
                />
              </Form.Group>
            </Col>
            <Col md={6}>
              <Form.Group className="mb-3">
                <Form.Label className="fw-bold">Probation Period (Months)</Form.Label>
                <Form.Control
                  type="number"
                  value={settings.probationPeriodMonths}
                  onChange={(e) => handleChange("probationPeriodMonths", e.target.value)}
                  min="1"
                  max="12"
                />
              </Form.Group>
            </Col>
          </Row>

          <Row className="mb-4">
            <Col md={6}>
              <Form.Group className="mb-3">
                <Form.Label className="fw-bold">Notice Period (Days)</Form.Label>
                <Form.Control
                  type="number"
                  value={settings.noticePeriodDays}
                  onChange={(e) => handleChange("noticePeriodDays", e.target.value)}
                  min="0"
                  max="180"
                />
              </Form.Group>
            </Col>
            <Col md={6}>
              <Form.Check
                type="checkbox"
                label="Allow Contractor/Temporary Staff"
                checked={settings.allowContractors}
                onChange={(e) => handleChange("allowContractors", e.target.checked)}
                className="mt-2"
              />
            </Col>
          </Row>

          <Form.Check
            type="checkbox"
            label="Require Job Completion Date for Contracts"
            checked={settings.requireCompletionDate}
            onChange={(e) => handleChange("requireCompletionDate", e.target.checked)}
          />
        </Card.Body>
      </Card>

      {/* Onboarding & Verification */}
      <Card className="mb-4">
        <Card.Header className="bg-light">
          <h5 className="mb-0">Onboarding & Verification</h5>
        </Card.Header>
        <Card.Body>
          <Row className="mb-4">
            <Col md={6}>
              <Form.Check
                type="checkbox"
                label="Enable Employee Self-Service Portal"
                checked={settings.enableEmployeePortal}
                onChange={(e) => handleChange("enableEmployeePortal", e.target.checked)}
              />
            </Col>
            <Col md={6}>
              <Form.Check
                type="checkbox"
                label="Allow Self-Service Leave/Attendance"
                checked={settings.allowSelfService}
                onChange={(e) => handleChange("allowSelfService", e.target.checked)}
              />
            </Col>
          </Row>

          <Row className="mb-4">
            <Col md={6}>
              <Form.Group className="mb-3">
                <Form.Label className="fw-bold">Document Verification Method</Form.Label>
                <Form.Select value={settings.documentVerification} onChange={(e) => handleChange("documentVerification", e.target.value)}>
                  <option>Manual</option>
                  <option>Automated</option>
                  <option>Both</option>
                </Form.Select>
              </Form.Group>
            </Col>
          </Row>

          <Row>
            <Col md={6}>
              <Form.Check
                type="checkbox"
                label="Require Background Check"
                checked={settings.backgroundCheck}
                onChange={(e) => handleChange("backgroundCheck", e.target.checked)}
              />
            </Col>
            <Col md={6}>
              <Form.Check
                type="checkbox"
                label="Require Medical Checkup"
                checked={settings.medicalCheckup}
                onChange={(e) => handleChange("medicalCheckup", e.target.checked)}
              />
            </Col>
          </Row>

          <Row className="mt-3">
            <Col md={6}>
              <Form.Check
                type="checkbox"
                label="Require Drug Testing"
                checked={settings.drugTesting}
                onChange={(e) => handleChange("drugTesting", e.target.checked)}
              />
            </Col>
          </Row>
        </Card.Body>
      </Card>

      {/* Employee Documents */}
      <Card className="mb-4">
        <Card.Header className="bg-light">
          <h5 className="mb-0">Employee Documents</h5>
        </Card.Header>
        <Card.Body>
          <Row className="mb-4">
            <Col md={12}>
              <Form.Check
                type="checkbox"
                label="Enable Employee Document Management"
                checked={settings.enableEmployeeDocument}
                onChange={(e) => handleChange("enableEmployeeDocument", e.target.checked)}
              />
            </Col>
          </Row>

          {settings.enableEmployeeDocument && (
            <Form.Group className="mb-3">
              <Form.Label className="fw-bold">Document Retention Period (Months)</Form.Label>
              <Form.Control
                type="number"
                value={settings.documentRetentionMonths}
                onChange={(e) => handleChange("documentRetentionMonths", e.target.value)}
                min="6"
                max="60"
              />
              <Form.Text className="text-muted">How long to keep employee documents after separation</Form.Text>
            </Form.Group>
          )}
        </Card.Body>
      </Card>

      {/* Employee Movement */}
      <Card className="mb-4">
        <Card.Header className="bg-light">
          <h5 className="mb-0">Employee Transfer & Separation</h5>
        </Card.Header>
        <Card.Body>
          <Row className="mb-3">
            <Col md={6}>
              <Form.Check
                type="checkbox"
                label="Allow Employee Reassignment"
                checked={settings.allowReassignment}
                onChange={(e) => handleChange("allowReassignment", e.target.checked)}
              />
            </Col>
            <Col md={6}>
              <Form.Check
                type="checkbox"
                label="Notify Manager on Leave"
                checked={settings.notifyManagerOnLeave}
                onChange={(e) => handleChange("notifyManagerOnLeave", e.target.checked)}
              />
            </Col>
          </Row>

          <Form.Check
            type="checkbox"
            label="Send Separation Email to Employee"
            checked={settings.emailOnDeparture}
            onChange={(e) => handleChange("emailOnDeparture", e.target.checked)}
          />
        </Card.Body>
      </Card>

      {/* Letter Templates */}
      <Card className="mb-4">
        <Card.Header className="bg-light">
          <h5 className="mb-0">Letter Templates</h5>
        </Card.Header>
        <Card.Body>
          <Row className="mb-4">
            <Col md={6}>
              <Form.Group className="mb-3">
                <Form.Label className="fw-bold">Offer Letter Template</Form.Label>
                <Form.Select value={settings.offerLetterTemplate} onChange={(e) => handleChange("offerLetterTemplate", e.target.value)}>
                  <option>Standard</option>
                  <option>Detailed</option>
                  <option>Simple</option>
                  <option>Custom</option>
                </Form.Select>
              </Form.Group>
            </Col>
            <Col md={6}>
              <Form.Group className="mb-3">
                <Form.Label className="fw-bold">Joining Letter Template</Form.Label>
                <Form.Select value={settings.joiningLetterTemplate} onChange={(e) => handleChange("joiningLetterTemplate", e.target.value)}>
                  <option>Standard</option>
                  <option>Detailed</option>
                  <option>Simple</option>
                  <option>Custom</option>
                </Form.Select>
              </Form.Group>
            </Col>
          </Row>
        </Card.Body>
      </Card>

      <div className="d-flex gap-2">
        <Button variant="primary" onClick={handleSave}>
          <Save size={18} className="me-2" style={{ display: "inline" }} />
          Save Employee Settings
        </Button>
      </div>
    </div>
  );
}

export default EmployeeSettings;
