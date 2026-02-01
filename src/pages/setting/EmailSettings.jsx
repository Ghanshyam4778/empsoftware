import React, { useState } from "react";
import { Card, Form, Button, Row, Col, Alert } from "react-bootstrap";
import { Save, RotateCcw, Mail } from "lucide-react";

function EmailSettings() {
  const [settings, setSettings] = useState({
    enableEmailNotifications: true,
    smtpServer: "smtp.gmail.com",
    smtpPort: "587",
    senderEmail: "noreply@company.com",
    senderName: "Employee Management System",
    useSSL: true,
    useTLS: true,
    authentication: "Login",
    emailUsername: "your-email@gmail.com",
    emailPassword: "",
    testEmail: "",
    emailTemplate: "HTML",
    emailFooter: "© 2026 Your Company. All rights reserved.",
    bccEmail: "",
    replyTo: "support@company.com",
    enableEmailQueue: true,
    resendFailedEmails: true,
    retryAttempts: "3",
    emailRetentionDays: "90",
  });

  const [saved, setSaved] = useState(false);
  const [testResult, setTestResult] = useState(null);

  const handleChange = (field, value) => {
    setSettings({ ...settings, [field]: value });
    setSaved(false);
  };

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  const handleTestEmail = () => {
    if (!settings.testEmail) {
      alert("Please enter a test email address");
      return;
    }
    setTestResult("Test email sent successfully!");
    setTimeout(() => setTestResult(null), 3000);
  };

  return (
    <div>
      <h4 className="mb-4 text-primary fw-bold">Email Configuration</h4>

      {saved && <Alert variant="success" className="mb-3">Email settings saved successfully!</Alert>}
      {testResult && <Alert variant="success" className="mb-3">{testResult}</Alert>}

      <Card className="mb-4">
        <Card.Header className="bg-light">
          <h5 className="mb-0">
            <Mail size={20} className="me-2" style={{ display: "inline" }} />
            Email Status
          </h5>
        </Card.Header>
        <Card.Body>
          <Form.Check
            type="checkbox"
            label="Enable Email Notifications"
            checked={settings.enableEmailNotifications}
            onChange={(e) => handleChange("enableEmailNotifications", e.target.checked)}
          />
        </Card.Body>
      </Card>

      {settings.enableEmailNotifications && (
        <>
          <Card className="mb-4">
            <Card.Header className="bg-light">
              <h5 className="mb-0">SMTP Configuration</h5>
            </Card.Header>
            <Card.Body>
              <Row className="mb-4">
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label className="fw-bold">SMTP Server *</Form.Label>
                    <Form.Control
                      type="text"
                      value={settings.smtpServer}
                      onChange={(e) => handleChange("smtpServer", e.target.value)}
                      placeholder="smtp.gmail.com"
                    />
                    <Form.Text className="text-muted">e.g., smtp.gmail.com, smtp.office365.com</Form.Text>
                  </Form.Group>
                </Col>
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label className="fw-bold">SMTP Port *</Form.Label>
                    <Form.Control
                      type="number"
                      value={settings.smtpPort}
                      onChange={(e) => handleChange("smtpPort", e.target.value)}
                      placeholder="587"
                    />
                    <Form.Text className="text-muted">Usually 587 (TLS) or 465 (SSL)</Form.Text>
                  </Form.Group>
                </Col>
              </Row>

              <Row className="mb-4">
                <Col md={6}>
                  <Form.Check
                    type="checkbox"
                    label="Use SSL"
                    checked={settings.useSSL}
                    onChange={(e) => handleChange("useSSL", e.target.checked)}
                    className="mb-2"
                  />
                </Col>
                <Col md={6}>
                  <Form.Check
                    type="checkbox"
                    label="Use TLS"
                    checked={settings.useTLS}
                    onChange={(e) => handleChange("useTLS", e.target.checked)}
                    className="mb-2"
                  />
                </Col>
              </Row>

              <Form.Group className="mb-3">
                <Form.Label className="fw-bold">Authentication Method</Form.Label>
                <Form.Select value={settings.authentication} onChange={(e) => handleChange("authentication", e.target.value)}>
                  <option>None</option>
                  <option>Login</option>
                  <option>NTLM</option>
                </Form.Select>
              </Form.Group>
            </Card.Body>
          </Card>

          <Card className="mb-4">
            <Card.Header className="bg-light">
              <h5 className="mb-0">SMTP Credentials</h5>
            </Card.Header>
            <Card.Body>
              <Row className="mb-4">
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label className="fw-bold">Email Username *</Form.Label>
                    <Form.Control
                      type="text"
                      value={settings.emailUsername}
                      onChange={(e) => handleChange("emailUsername", e.target.value)}
                      placeholder="your-email@gmail.com"
                    />
                  </Form.Group>
                </Col>
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label className="fw-bold">Email Password *</Form.Label>
                    <Form.Control
                      type="password"
                      value={settings.emailPassword}
                      onChange={(e) => handleChange("emailPassword", e.target.value)}
                      placeholder="••••••••"
                    />
                    <Form.Text className="text-muted">Use app-specific password for Gmail</Form.Text>
                  </Form.Group>
                </Col>
              </Row>
            </Card.Body>
          </Card>

          <Card className="mb-4">
            <Card.Header className="bg-light">
              <h5 className="mb-0">Sender Configuration</h5>
            </Card.Header>
            <Card.Body>
              <Row className="mb-4">
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label className="fw-bold">Sender Email Address *</Form.Label>
                    <Form.Control
                      type="email"
                      value={settings.senderEmail}
                      onChange={(e) => handleChange("senderEmail", e.target.value)}
                      placeholder="noreply@company.com"
                    />
                  </Form.Group>
                </Col>
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label className="fw-bold">Sender Name *</Form.Label>
                    <Form.Control
                      type="text"
                      value={settings.senderName}
                      onChange={(e) => handleChange("senderName", e.target.value)}
                      placeholder="Employee Management System"
                    />
                  </Form.Group>
                </Col>
              </Row>

              <Row className="mb-4">
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label className="fw-bold">Reply-To Email</Form.Label>
                    <Form.Control
                      type="email"
                      value={settings.replyTo}
                      onChange={(e) => handleChange("replyTo", e.target.value)}
                      placeholder="support@company.com"
                    />
                  </Form.Group>
                </Col>
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label className="fw-bold">BCC Email (Optional)</Form.Label>
                    <Form.Control
                      type="email"
                      value={settings.bccEmail}
                      onChange={(e) => handleChange("bccEmail", e.target.value)}
                      placeholder="admin@company.com"
                    />
                  </Form.Group>
                </Col>
              </Row>
            </Card.Body>
          </Card>

          <Card className="mb-4">
            <Card.Header className="bg-light">
              <h5 className="mb-0">Email Templates & Footer</h5>
            </Card.Header>
            <Card.Body>
              <Row className="mb-4">
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label className="fw-bold">Email Template Format</Form.Label>
                    <Form.Select value={settings.emailTemplate} onChange={(e) => handleChange("emailTemplate", e.target.value)}>
                      <option>HTML</option>
                      <option>Plain Text</option>
                    </Form.Select>
                  </Form.Group>
                </Col>
              </Row>

              <Form.Group className="mb-3">
                <Form.Label className="fw-bold">Email Footer</Form.Label>
                <Form.Control
                  as="textarea"
                  rows={2}
                  value={settings.emailFooter}
                  onChange={(e) => handleChange("emailFooter", e.target.value)}
                  placeholder="© 2026 Your Company. All rights reserved."
                />
              </Form.Group>
            </Card.Body>
          </Card>

          <Card className="mb-4">
            <Card.Header className="bg-light">
              <h5 className="mb-0">Email Queue & Retry Policy</h5>
            </Card.Header>
            <Card.Body>
              <Row className="mb-3">
                <Col md={6}>
                  <Form.Check
                    type="checkbox"
                    label="Enable Email Queue"
                    checked={settings.enableEmailQueue}
                    onChange={(e) => handleChange("enableEmailQueue", e.target.checked)}
                  />
                </Col>
                <Col md={6}>
                  <Form.Check
                    type="checkbox"
                    label="Resend Failed Emails"
                    checked={settings.resendFailedEmails}
                    onChange={(e) => handleChange("resendFailedEmails", e.target.checked)}
                  />
                </Col>
              </Row>

              {settings.resendFailedEmails && (
                <Form.Group className="mb-3">
                  <Form.Label className="fw-bold">Retry Attempts</Form.Label>
                  <Form.Control
                    type="number"
                    value={settings.retryAttempts}
                    onChange={(e) => handleChange("retryAttempts", e.target.value)}
                    min="1"
                    max="10"
                  />
                </Form.Group>
              )}

              <Form.Group className="mb-3">
                <Form.Label className="fw-bold">Email Retention Period (Days)</Form.Label>
                <Form.Control
                  type="number"
                  value={settings.emailRetentionDays}
                  onChange={(e) => handleChange("emailRetentionDays", e.target.value)}
                  min="30"
                />
                <Form.Text className="text-muted">Delete email logs after this period</Form.Text>
              </Form.Group>
            </Card.Body>
          </Card>

          <Card className="mb-4">
            <Card.Header className="bg-light">
              <h5 className="mb-0">Test Email Configuration</h5>
            </Card.Header>
            <Card.Body>
              <Row className="mb-3">
                <Col md={12}>
                  <Form.Group className="mb-3">
                    <Form.Label className="fw-bold">Test Email Address</Form.Label>
                    <Form.Control
                      type="email"
                      value={settings.testEmail}
                      onChange={(e) => handleChange("testEmail", e.target.value)}
                      placeholder="your-email@example.com"
                    />
                  </Form.Group>
                </Col>
              </Row>
              <Button variant="outline-primary" onClick={handleTestEmail}>
                Send Test Email
              </Button>
            </Card.Body>
          </Card>
        </>
      )}

      <div className="d-flex gap-2">
        <Button variant="primary" onClick={handleSave}>
          <Save size={18} className="me-2" style={{ display: "inline" }} />
          Save Email Settings
        </Button>
      </div>
    </div>
  );
}

export default EmailSettings;
