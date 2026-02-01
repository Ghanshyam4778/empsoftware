import React, { useState } from "react";
import { Card, Form, Button, Row, Col, Alert, ProgressBar, ListGroup } from "react-bootstrap";
import { Save, RotateCcw, Database, Zap, AlertTriangle, CheckCircle } from "lucide-react";

function SystemSettings() {
  const [settings, setSettings] = useState({
    databaseBackup: "Daily",
    backupTime: "02:00",
    backupRetention: "30",
    enableAutoBackup: true,
    cloudBackup: false,
    cloudProvider: "AWS S3",
    maintenanceMode: false,
    maintenanceMessage: "System under maintenance. Please try again later.",
    apiRateLimit: "1000",
    sessionTimeoutMinutes: "30",
    maxConcurrentUsers: "500",
    enableLogging: true,
    logLevel: "Info",
    logRetention: "90",
    enableAudit: true,
    enableDeepLink: true,
    enableIntegrations: true,
    enableReports: true,
    customization: true,
    systemVersion: "1.0.0",
    buildNumber: "001",
    buildDate: "2026-01-31",
  });

  const [saved, setSaved] = useState(false);
  const systemHealth = {
    database: "Healthy",
    storage: 65,
    uptime: "99.9%",
    responseTime: "125ms",
  };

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
      <h4 className="mb-4 text-primary fw-bold">System Settings & Maintenance</h4>

      {saved && <Alert variant="success" className="mb-3">System settings saved successfully!</Alert>}

      {/* System Health */}
      <Card className="mb-4">
        <Card.Header className="bg-light">
          <h5 className="mb-0">
            <Zap size={20} className="me-2" style={{ display: "inline" }} />
            System Health Status
          </h5>
        </Card.Header>
        <Card.Body>
          <ListGroup variant="flush">
            <ListGroup.Item className="d-flex justify-content-between align-items-center">
              <strong>Database Status:</strong>
              <div>
                <CheckCircle size={20} className="text-success me-2" style={{ display: "inline" }} />
                {systemHealth.database}
              </div>
            </ListGroup.Item>
            <ListGroup.Item className="d-flex justify-content-between align-items-center">
              <strong>Storage Usage:</strong>
              <div style={{ width: "200px" }}>
                <ProgressBar now={systemHealth.storage} label={`${systemHealth.storage}%`} />
              </div>
            </ListGroup.Item>
            <ListGroup.Item className="d-flex justify-content-between align-items-center">
              <strong>System Uptime:</strong>
              <span>{systemHealth.uptime}</span>
            </ListGroup.Item>
            <ListGroup.Item className="d-flex justify-content-between align-items-center">
              <strong>Average Response Time:</strong>
              <span>{systemHealth.responseTime}</span>
            </ListGroup.Item>
          </ListGroup>
        </Card.Body>
      </Card>

      {/* Database & Backup */}
      <Card className="mb-4">
        <Card.Header className="bg-light">
          <h5 className="mb-0">
            <Database size={20} className="me-2" style={{ display: "inline" }} />
            Database & Backup Settings
          </h5>
        </Card.Header>
        <Card.Body>
          <Row className="mb-4">
            <Col md={6}>
              <Form.Group className="mb-3">
                <Form.Label className="fw-bold">Backup Frequency</Form.Label>
                <Form.Select value={settings.databaseBackup} onChange={(e) => handleChange("databaseBackup", e.target.value)}>
                  <option>Hourly</option>
                  <option>Daily</option>
                  <option>Weekly</option>
                  <option>Monthly</option>
                </Form.Select>
              </Form.Group>
            </Col>
            <Col md={6}>
              <Form.Group className="mb-3">
                <Form.Label className="fw-bold">Backup Time</Form.Label>
                <Form.Control
                  type="time"
                  value={settings.backupTime}
                  onChange={(e) => handleChange("backupTime", e.target.value)}
                />
                <Form.Text className="text-muted">Time to run automated backups (24-hour format)</Form.Text>
              </Form.Group>
            </Col>
          </Row>

          <Row className="mb-4">
            <Col md={6}>
              <Form.Group className="mb-3">
                <Form.Label className="fw-bold">Backup Retention (Days)</Form.Label>
                <Form.Control
                  type="number"
                  value={settings.backupRetention}
                  onChange={(e) => handleChange("backupRetention", e.target.value)}
                  min="7"
                  max="365"
                />
              </Form.Group>
            </Col>
            <Col md={6}>
              <Form.Check
                type="checkbox"
                label="Enable Automatic Backup"
                checked={settings.enableAutoBackup}
                onChange={(e) => handleChange("enableAutoBackup", e.target.checked)}
                className="mt-2"
              />
            </Col>
          </Row>

          <Row>
            <Col md={6}>
              <Form.Check
                type="checkbox"
                label="Enable Cloud Backup"
                checked={settings.cloudBackup}
                onChange={(e) => handleChange("cloudBackup", e.target.checked)}
              />
            </Col>
            {settings.cloudBackup && (
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label className="fw-bold">Cloud Provider</Form.Label>
                  <Form.Select value={settings.cloudProvider} onChange={(e) => handleChange("cloudProvider", e.target.value)}>
                    <option>AWS S3</option>
                    <option>Google Cloud</option>
                    <option>Microsoft Azure</option>
                    <option>DigitalOcean</option>
                  </Form.Select>
                </Form.Group>
              </Col>
            )}
          </Row>
        </Card.Body>
      </Card>

      {/* Maintenance Mode */}
      <Card className="mb-4 border-start border-warning border-3">
        <Card.Header className="bg-light">
          <h5 className="mb-0">
            <AlertTriangle size={20} className="me-2 text-warning" style={{ display: "inline" }} />
            Maintenance Mode
          </h5>
        </Card.Header>
        <Card.Body>
          <Row className="mb-4">
            <Col md={12}>
              <Form.Check
                type="checkbox"
                label="Enable Maintenance Mode"
                checked={settings.maintenanceMode}
                onChange={(e) => handleChange("maintenanceMode", e.target.checked)}
              />
              <Form.Text className="text-muted d-block mt-2">
                When enabled, only admins can access the system
              </Form.Text>
            </Col>
          </Row>

          {settings.maintenanceMode && (
            <Form.Group className="mb-3">
              <Form.Label className="fw-bold">Maintenance Message</Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                value={settings.maintenanceMessage}
                onChange={(e) => handleChange("maintenanceMessage", e.target.value)}
                placeholder="Display message to users"
              />
            </Form.Group>
          )}
        </Card.Body>
      </Card>

      {/* Performance Settings */}
      <Card className="mb-4">
        <Card.Header className="bg-light">
          <h5 className="mb-0">Performance & Limits</h5>
        </Card.Header>
        <Card.Body>
          <Row className="mb-4">
            <Col md={6}>
              <Form.Group className="mb-3">
                <Form.Label className="fw-bold">API Rate Limit (requests/hour)</Form.Label>
                <Form.Control
                  type="number"
                  value={settings.apiRateLimit}
                  onChange={(e) => handleChange("apiRateLimit", e.target.value)}
                  min="100"
                />
              </Form.Group>
            </Col>
            <Col md={6}>
              <Form.Group className="mb-3">
                <Form.Label className="fw-bold">Session Timeout (Minutes)</Form.Label>
                <Form.Control
                  type="number"
                  value={settings.sessionTimeoutMinutes}
                  onChange={(e) => handleChange("sessionTimeoutMinutes", e.target.value)}
                  min="5"
                />
              </Form.Group>
            </Col>
          </Row>

          <Form.Group className="mb-3">
            <Form.Label className="fw-bold">Maximum Concurrent Users</Form.Label>
            <Form.Control
              type="number"
              value={settings.maxConcurrentUsers}
              onChange={(e) => handleChange("maxConcurrentUsers", e.target.value)}
              min="10"
            />
          </Form.Group>
        </Card.Body>
      </Card>

      {/* Logging & Audit */}
      <Card className="mb-4">
        <Card.Header className="bg-light">
          <h5 className="mb-0">Logging & Audit Trail</h5>
        </Card.Header>
        <Card.Body>
          <Row className="mb-4">
            <Col md={6}>
              <Form.Check
                type="checkbox"
                label="Enable System Logging"
                checked={settings.enableLogging}
                onChange={(e) => handleChange("enableLogging", e.target.checked)}
              />
            </Col>
            <Col md={6}>
              <Form.Check
                type="checkbox"
                label="Enable Audit Trail"
                checked={settings.enableAudit}
                onChange={(e) => handleChange("enableAudit", e.target.checked)}
              />
            </Col>
          </Row>

          <Row className="mb-4">
            <Col md={6}>
              <Form.Group className="mb-3">
                <Form.Label className="fw-bold">Log Level</Form.Label>
                <Form.Select value={settings.logLevel} onChange={(e) => handleChange("logLevel", e.target.value)}>
                  <option>Debug</option>
                  <option>Info</option>
                  <option>Warning</option>
                  <option>Error</option>
                </Form.Select>
              </Form.Group>
            </Col>
            <Col md={6}>
              <Form.Group className="mb-3">
                <Form.Label className="fw-bold">Log Retention (Days)</Form.Label>
                <Form.Control
                  type="number"
                  value={settings.logRetention}
                  onChange={(e) => handleChange("logRetention", e.target.value)}
                  min="30"
                />
              </Form.Group>
            </Col>
          </Row>
        </Card.Body>
      </Card>

      {/* Features */}
      <Card className="mb-4">
        <Card.Header className="bg-light">
          <h5 className="mb-0">System Features</h5>
        </Card.Header>
        <Card.Body>
          <Row>
            <Col md={6}>
              <Form.Check
                type="checkbox"
                label="Enable Deep Linking"
                checked={settings.enableDeepLink}
                onChange={(e) => handleChange("enableDeepLink", e.target.checked)}
                className="mb-2"
              />
              <Form.Check
                type="checkbox"
                label="Enable External Integrations"
                checked={settings.enableIntegrations}
                onChange={(e) => handleChange("enableIntegrations", e.target.checked)}
                className="mb-2"
              />
            </Col>
            <Col md={6}>
              <Form.Check
                type="checkbox"
                label="Enable Reports"
                checked={settings.enableReports}
                onChange={(e) => handleChange("enableReports", e.target.checked)}
                className="mb-2"
              />
              <Form.Check
                type="checkbox"
                label="Allow System Customization"
                checked={settings.customization}
                onChange={(e) => handleChange("customization", e.target.checked)}
                className="mb-2"
              />
            </Col>
          </Row>
        </Card.Body>
      </Card>

      {/* System Information */}
      <Card className="mb-4">
        <Card.Header className="bg-light">
          <h5 className="mb-0">System Information</h5>
        </Card.Header>
        <Card.Body>
          <Row className="mb-3">
            <Col md={6}>
              <strong>System Version:</strong> {settings.systemVersion}
            </Col>
            <Col md={6}>
              <strong>Build Number:</strong> {settings.buildNumber}
            </Col>
          </Row>
          <Row>
            <Col md={12}>
              <strong>Build Date:</strong> {settings.buildDate}
            </Col>
          </Row>
        </Card.Body>
      </Card>

      <div className="d-flex gap-2">
        <Button variant="primary" onClick={handleSave}>
          <Save size={18} className="me-2" style={{ display: "inline" }} />
          Save System Settings
        </Button>
        <Button variant="outline-success">Create Backup Now</Button>
      </div>
    </div>
  );
}

export default SystemSettings;
