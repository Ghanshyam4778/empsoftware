import React, { useState } from "react";
import { Card, Form, Button, Row, Col, Alert, Badge, Table } from "react-bootstrap";
import { Save, RotateCcw, Bell, Mail, MessageSquare } from "lucide-react";

function NotificationSettings() {
  const [settings, setSettings] = useState({
    enableEmailNotifications: true,
    enableInAppNotifications: true,
    enableSMSNotifications: false,
    employeeLeaveApproval: true,
    employeeLeaveRequest: true,
    performanceReview: true,
    attendanceAlert: true,
    birthdayReminder: true,
    payrollNotification: true,
    projectDeadline: true,
    taskAssignment: true,
    leaveBalance: true,
    systemMaintenance: true,
    emailTemplate: "Standard",
    notificationFrequency: "Immediate",
    quietHoursStart: "18:00",
    quietHoursEnd: "09:00",
    enableQuietHours: true,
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

  const notificationTypes = [
    { id: "employeeLeaveApproval", label: "Employee Leave Approval Notification", icon: Bell },
    { id: "employeeLeaveRequest", label: "New Leave Request Notification", icon: Bell },
    { id: "performanceReview", label: "Performance Review Notification", icon: Bell },
    { id: "attendanceAlert", label: "Attendance Alert", icon: Bell },
    { id: "birthdayReminder", label: "Birthday Reminder", icon: Bell },
    { id: "payrollNotification", label: "Payroll Processing Notification", icon: Bell },
    { id: "projectDeadline", label: "Project Deadline Alert", icon: Bell },
    { id: "taskAssignment", label: "Task Assignment Notification", icon: Bell },
    { id: "leaveBalance", label: "Leave Balance Update", icon: Bell },
    { id: "systemMaintenance", label: "System Maintenance Alert", icon: Bell },
  ];

  return (
    <div>
      <h4 className="mb-4 text-primary fw-bold">Notification Settings</h4>

      {saved && <Alert variant="success" className="mb-3">Notification settings saved successfully!</Alert>}

      {/* Notification Channels */}
      <Card className="mb-4">
        <Card.Header className="bg-light">
          <h5 className="mb-0">
            <Bell size={20} className="me-2" style={{ display: "inline" }} />
            Notification Channels
          </h5>
        </Card.Header>
        <Card.Body>
          <Row className="mb-3">
            <Col md={6}>
              <Form.Check
                type="checkbox"
                label={
                  <span>
                    <Mail size={16} className="me-2" style={{ display: "inline" }} />
                    Email Notifications
                  </span>
                }
                checked={settings.enableEmailNotifications}
                onChange={(e) => handleChange("enableEmailNotifications", e.target.checked)}
              />
            </Col>
            <Col md={6}>
              <Form.Check
                type="checkbox"
                label={
                  <span>
                    <MessageSquare size={16} className="me-2" style={{ display: "inline" }} />
                    In-App Notifications
                  </span>
                }
                checked={settings.enableInAppNotifications}
                onChange={(e) => handleChange("enableInAppNotifications", e.target.checked)}
              />
            </Col>
          </Row>
          <Row>
            <Col md={6}>
              <Form.Check
                type="checkbox"
                label="SMS Notifications (Beta)"
                checked={settings.enableSMSNotifications}
                onChange={(e) => handleChange("enableSMSNotifications", e.target.checked)}
              />
            </Col>
          </Row>
        </Card.Body>
      </Card>

      {/* Notification Preferences */}
      <Card className="mb-4">
        <Card.Header className="bg-light">
          <h5 className="mb-0">Notification Preferences</h5>
        </Card.Header>
        <Card.Body>
          <Table responsive className="mb-0">
            <thead className="bg-light">
              <tr>
                <th>Notification Type</th>
                <th className="text-center">Email</th>
                <th className="text-center">In-App</th>
              </tr>
            </thead>
            <tbody>
              {notificationTypes.map((type) => (
                <tr key={type.id}>
                  <td>
                    <strong>{type.label}</strong>
                  </td>
                  <td className="text-center">
                    <Form.Check
                      type="checkbox"
                      checked={settings[type.id]}
                      onChange={(e) => handleChange(type.id, e.target.checked)}
                    />
                  </td>
                  <td className="text-center">
                    <Form.Check
                      type="checkbox"
                      checked={settings[type.id]}
                      onChange={(e) => handleChange(type.id, e.target.checked)}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        </Card.Body>
      </Card>

      {/* Notification Schedule */}
      <Card className="mb-4">
        <Card.Header className="bg-light">
          <h5 className="mb-0">Notification Schedule</h5>
        </Card.Header>
        <Card.Body>
          <Row className="mb-4">
            <Col md={6}>
              <Form.Group className="mb-3">
                <Form.Label className="fw-bold">Notification Frequency</Form.Label>
                <Form.Select value={settings.notificationFrequency} onChange={(e) => handleChange("notificationFrequency", e.target.value)}>
                  <option>Immediate</option>
                  <option>Real-time (Every 5 mins)</option>
                  <option>Hourly</option>
                  <option>Daily Digest</option>
                  <option>Weekly Digest</option>
                </Form.Select>
              </Form.Group>
            </Col>
            <Col md={6}>
              <Form.Group className="mb-3">
                <Form.Label className="fw-bold">Email Template</Form.Label>
                <Form.Select value={settings.emailTemplate} onChange={(e) => handleChange("emailTemplate", e.target.value)}>
                  <option>Standard</option>
                  <option>Minimal</option>
                  <option>Detailed</option>
                  <option>HTML</option>
                </Form.Select>
              </Form.Group>
            </Col>
          </Row>

          <Form.Check
            type="checkbox"
            label="Enable Quiet Hours"
            checked={settings.enableQuietHours}
            onChange={(e) => handleChange("enableQuietHours", e.target.checked)}
            className="mb-3"
          />

          {settings.enableQuietHours && (
            <Row className="mb-3 p-3 bg-light rounded">
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label className="fw-bold">Quiet Hours Start</Form.Label>
                  <Form.Control
                    type="time"
                    value={settings.quietHoursStart}
                    onChange={(e) => handleChange("quietHoursStart", e.target.value)}
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label className="fw-bold">Quiet Hours End</Form.Label>
                  <Form.Control
                    type="time"
                    value={settings.quietHoursEnd}
                    onChange={(e) => handleChange("quietHoursEnd", e.target.value)}
                  />
                </Form.Group>
              </Col>
              <Col md={12}>
                <Form.Text className="text-muted">
                  No notifications will be sent between {settings.quietHoursStart} and {settings.quietHoursEnd}
                </Form.Text>
              </Col>
            </Row>
          )}
        </Card.Body>
      </Card>

      <div className="d-flex gap-2">
        <Button variant="primary" onClick={handleSave}>
          <Save size={18} className="me-2" style={{ display: "inline" }} />
          Save Notification Settings
        </Button>
      </div>
    </div>
  );
}

export default NotificationSettings;
