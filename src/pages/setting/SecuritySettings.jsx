import React, { useState } from "react";
import { Card, Form, Button, Row, Col, Alert, Badge } from "react-bootstrap";
import { Save, RotateCcw, Key, Shield, AlertTriangle } from "lucide-react";

function SecuritySettings() {
  const [settings, setSettings] = useState({
    passwordMinLength: "8",
    passwordRequireSpecial: true,
    passwordRequireNumbers: true,
    passwordRequireUppercase: true,
    passwordExpiryDays: "90",
    loginAttempts: "5",
    lockoutDuration: "15",
    twoFactorAuth: false,
    sessionTimeout: "30",
    enableIPWhitelist: false,
    ipWhitelist: "",
    enableSSL: true,
    enableBiometric: false,
    dataEncryption: "AES-256",
    auditLogging: true,
    gdprCompliance: true,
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
      <h4 className="mb-4 text-primary fw-bold">Security Settings</h4>

      {saved && <Alert variant="success" className="mb-3">Security settings saved successfully!</Alert>}

      {/* Password Policy */}
      <Card className="mb-4 border-start border-danger border-3">
        <Card.Header className="bg-light">
          <h5 className="mb-0">
            <Key size={20} className="me-2" style={{ display: "inline" }} />
            Password Policy
          </h5>
        </Card.Header>
        <Card.Body>
          <Row className="mb-4">
            <Col md={6}>
              <Form.Group className="mb-3">
                <Form.Label className="fw-bold">Minimum Password Length</Form.Label>
                <Form.Control
                  type="number"
                  value={settings.passwordMinLength}
                  onChange={(e) => handleChange("passwordMinLength", e.target.value)}
                  min="6"
                  max="20"
                />
              </Form.Group>
            </Col>
            <Col md={6}>
              <Form.Group className="mb-3">
                <Form.Label className="fw-bold">Password Expiry (Days)</Form.Label>
                <Form.Control
                  type="number"
                  value={settings.passwordExpiryDays}
                  onChange={(e) => handleChange("passwordExpiryDays", e.target.value)}
                  min="30"
                  max="365"
                />
              </Form.Group>
            </Col>
          </Row>

          <Row className="mb-3">
            <Col md={6}>
              <Form.Check
                type="checkbox"
                label="Require Special Characters (!@#$%^&*)"
                checked={settings.passwordRequireSpecial}
                onChange={(e) => handleChange("passwordRequireSpecial", e.target.checked)}
              />
            </Col>
            <Col md={6}>
              <Form.Check
                type="checkbox"
                label="Require Numbers (0-9)"
                checked={settings.passwordRequireNumbers}
                onChange={(e) => handleChange("passwordRequireNumbers", e.target.checked)}
              />
            </Col>
          </Row>

          <Form.Check
            type="checkbox"
            label="Require Uppercase Letters (A-Z)"
            checked={settings.passwordRequireUppercase}
            onChange={(e) => handleChange("passwordRequireUppercase", e.target.checked)}
          />
        </Card.Body>
      </Card>

      {/* Login Security */}
      <Card className="mb-4 border-start border-warning border-3">
        <Card.Header className="bg-light">
          <h5 className="mb-0">
            <Shield size={20} className="me-2" style={{ display: "inline" }} />
            Login Security
          </h5>
        </Card.Header>
        <Card.Body>
          <Row className="mb-4">
            <Col md={6}>
              <Form.Group className="mb-3">
                <Form.Label className="fw-bold">Maximum Login Attempts</Form.Label>
                <Form.Control
                  type="number"
                  value={settings.loginAttempts}
                  onChange={(e) => handleChange("loginAttempts", e.target.value)}
                  min="3"
                  max="10"
                />
                <Form.Text className="text-muted">Account locks after failed attempts</Form.Text>
              </Form.Group>
            </Col>
            <Col md={6}>
              <Form.Group className="mb-3">
                <Form.Label className="fw-bold">Lockout Duration (Minutes)</Form.Label>
                <Form.Control
                  type="number"
                  value={settings.lockoutDuration}
                  onChange={(e) => handleChange("lockoutDuration", e.target.value)}
                  min="5"
                  max="120"
                />
              </Form.Group>
            </Col>
          </Row>

          <Row className="mb-3">
            <Col md={6}>
              <Form.Check
                type="checkbox"
                label="Enable Two-Factor Authentication (2FA)"
                checked={settings.twoFactorAuth}
                onChange={(e) => handleChange("twoFactorAuth", e.target.checked)}
              />
            </Col>
            <Col md={6}>
              <Form.Check
                type="checkbox"
                label="Enable Biometric Authentication"
                checked={settings.enableBiometric}
                onChange={(e) => handleChange("enableBiometric", e.target.checked)}
              />
            </Col>
          </Row>

          <Row className="mb-3">
            <Col md={6}>
              <Form.Check
                type="checkbox"
                label="Enable SSL/HTTPS"
                checked={settings.enableSSL}
                onChange={(e) => handleChange("enableSSL", e.target.checked)}
              />
            </Col>
          </Row>

          <Form.Group className="mb-3">
            <Form.Label className="fw-bold">Session Timeout (Minutes)</Form.Label>
            <Form.Control
              type="number"
              value={settings.sessionTimeout}
              onChange={(e) => handleChange("sessionTimeout", e.target.value)}
              min="5"
              max="480"
            />
            <Form.Text className="text-muted">Auto logout after inactivity</Form.Text>
          </Form.Group>
        </Card.Body>
      </Card>

      {/* Data Protection */}
      <Card className="mb-4 border-start border-info border-3">
        <Card.Header className="bg-light">
          <h5 className="mb-0">
            <AlertTriangle size={20} className="me-2" style={{ display: "inline" }} />
            Data Protection
          </h5>
        </Card.Header>
        <Card.Body>
          <Row className="mb-4">
            <Col md={6}>
              <Form.Group className="mb-3">
                <Form.Label className="fw-bold">Data Encryption</Form.Label>
                <Form.Select value={settings.dataEncryption} onChange={(e) => handleChange("dataEncryption", e.target.value)}>
                  <option>AES-128</option>
                  <option>AES-256</option>
                  <option>RSA-2048</option>
                  <option>RSA-4096</option>
                </Form.Select>
              </Form.Group>
            </Col>
            <Col md={6}>
              <Form.Group className="mb-3">
                <Form.Label className="fw-bold">IP Whitelist</Form.Label>
                <Form.Check
                  type="checkbox"
                  label="Enable IP Whitelist"
                  checked={settings.enableIPWhitelist}
                  onChange={(e) => handleChange("enableIPWhitelist", e.target.checked)}
                />
              </Form.Group>
            </Col>
          </Row>

          {settings.enableIPWhitelist && (
            <Form.Group className="mb-3">
              <Form.Label className="fw-bold">Allowed IP Addresses</Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                value={settings.ipWhitelist}
                onChange={(e) => handleChange("ipWhitelist", e.target.value)}
                placeholder="Enter IP addresses (one per line)&#10;e.g., 192.168.1.1&#10;10.0.0.0/8"
              />
              <Form.Text className="text-muted">Only these IPs can access the system</Form.Text>
            </Form.Group>
          )}

          <Row className="mb-3">
            <Col md={6}>
              <Form.Check
                type="checkbox"
                label="Enable Audit Logging"
                checked={settings.auditLogging}
                onChange={(e) => handleChange("auditLogging", e.target.checked)}
              />
              <Form.Text className="text-muted">Track all system activities</Form.Text>
            </Col>
            <Col md={6}>
              <Form.Check
                type="checkbox"
                label="GDPR Compliance Enabled"
                checked={settings.gdprCompliance}
                onChange={(e) => handleChange("gdprCompliance", e.target.checked)}
              />
              <Form.Text className="text-muted">Enforce GDPR regulations</Form.Text>
            </Col>
          </Row>
        </Card.Body>
      </Card>

      <div className="d-flex gap-2">
        <Button variant="primary" onClick={handleSave}>
          <Save size={18} className="me-2" style={{ display: "inline" }} />
          Save Security Settings
        </Button>
      </div>
    </div>
  );
}

export default SecuritySettings;
