import React, { useState } from "react";
import { Card, Form, Button, Row, Col, Alert, Table } from "react-bootstrap";
import { Save, RotateCcw, Calendar } from "lucide-react";

function AttendanceSettings() {
  const [settings, setSettings] = useState({
    attendanceType: "Manual",
    checkInCheckOut: true,
    geolocation: false,
    biometric: false,
    faceRecognition: false,
    autoCheckOut: true,
    autoCheckOutTime: "18:00",
    lateComingThreshold: "15",
    earlyLeavingThreshold: "30",
    halfDayThreshold: "4",
    markAbsentAfter: "2",
    weeklyOffDay: "Sunday",
    holidayCalendar: "Yes",
    wfhApproval: true,
    shiftAllocation: true,
    overtimeApproval: true,
    attendanceCorrection: true,
    notifyLatecoming: true,
    deductSalaryAbsent: true,
    deductPercentage: "100",
    gracePeriod: "5",
    bulkUpload: true,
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
      <h4 className="mb-4 text-primary fw-bold">Attendance Settings</h4>

      {saved && <Alert variant="success" className="mb-3">Attendance settings saved successfully!</Alert>}

      <Card className="mb-4">
        <Card.Header className="bg-light">
          <h5 className="mb-0">
            <Calendar size={20} className="me-2" style={{ display: "inline" }} />
            Attendance Method
          </h5>
        </Card.Header>
        <Card.Body>
          <Form.Group className="mb-3">
            <Form.Label className="fw-bold">Attendance Type</Form.Label>
            <Form.Select value={settings.attendanceType} onChange={(e) => handleChange("attendanceType", e.target.value)}>
              <option>Manual</option>
              <option>Biometric</option>
              <option>System Login</option>
              <option>Mobile App</option>
              <option>Hybrid</option>
            </Form.Select>
          </Form.Group>

          <Row className="mb-3">
            <Col md={6}>
              <Form.Check
                type="checkbox"
                label="Enable Check-In / Check-Out"
                checked={settings.checkInCheckOut}
                onChange={(e) => handleChange("checkInCheckOut", e.target.checked)}
              />
            </Col>
            <Col md={6}>
              <Form.Check
                type="checkbox"
                label="Require Geolocation"
                checked={settings.geolocation}
                onChange={(e) => handleChange("geolocation", e.target.checked)}
              />
            </Col>
          </Row>

          <Row>
            <Col md={6}>
              <Form.Check
                type="checkbox"
                label="Biometric Integration"
                checked={settings.biometric}
                onChange={(e) => handleChange("biometric", e.target.checked)}
              />
            </Col>
            <Col md={6}>
              <Form.Check
                type="checkbox"
                label="Face Recognition"
                checked={settings.faceRecognition}
                onChange={(e) => handleChange("faceRecognition", e.target.checked)}
              />
            </Col>
          </Row>
        </Card.Body>
      </Card>

      <Card className="mb-4">
        <Card.Header className="bg-light">
          <h5 className="mb-0">Working Hours & Shift</h5>
        </Card.Header>
        <Card.Body>
          <Row className="mb-4">
            <Col md={6}>
              <Form.Check
                type="checkbox"
                label="Auto Check-Out at End of Day"
                checked={settings.autoCheckOut}
                onChange={(e) => handleChange("autoCheckOut", e.target.checked)}
              />
            </Col>
            {settings.autoCheckOut && (
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label className="fw-bold">Auto Check-Out Time</Form.Label>
                  <Form.Control
                    type="time"
                    value={settings.autoCheckOutTime}
                    onChange={(e) => handleChange("autoCheckOutTime", e.target.value)}
                  />
                </Form.Group>
              </Col>
            )}
          </Row>

          <Row className="mb-4">
            <Col md={6}>
              <Form.Group className="mb-3">
                <Form.Label className="fw-bold">Grace Period (Minutes)</Form.Label>
                <Form.Control
                  type="number"
                  value={settings.gracePeriod}
                  onChange={(e) => handleChange("gracePeriod", e.target.value)}
                  min="0"
                  max="60"
                />
              </Form.Group>
            </Col>
            <Col md={6}>
              <Form.Group className="mb-3">
                <Form.Label className="fw-bold">Weekly Off Day</Form.Label>
                <Form.Select value={settings.weeklyOffDay} onChange={(e) => handleChange("weeklyOffDay", e.target.value)}>
                  <option>Sunday</option>
                  <option>Saturday</option>
                  <option>Saturday & Sunday</option>
                </Form.Select>
              </Form.Group>
            </Col>
          </Row>

          <Row>
            <Col md={6}>
              <Form.Check
                type="checkbox"
                label="Enable Shift Allocation"
                checked={settings.shiftAllocation}
                onChange={(e) => handleChange("shiftAllocation", e.target.checked)}
              />
            </Col>
            <Col md={6}>
              <Form.Check
                type="checkbox"
                label="Enable Holiday Calendar"
                checked={settings.holidayCalendar}
                onChange={(e) => handleChange("holidayCalendar", e.target.checked)}
              />
            </Col>
          </Row>
        </Card.Body>
      </Card>

      <Card className="mb-4">
        <Card.Header className="bg-light">
          <h5 className="mb-0">Attendance Thresholds</h5>
        </Card.Header>
        <Card.Body>
          <Row className="mb-4">
            <Col md={6}>
              <Form.Group className="mb-3">
                <Form.Label className="fw-bold">Late Coming Threshold (Minutes)</Form.Label>
                <Form.Control
                  type="number"
                  value={settings.lateComingThreshold}
                  onChange={(e) => handleChange("lateComingThreshold", e.target.value)}
                  min="1"
                />
              </Form.Group>
            </Col>
            <Col md={6}>
              <Form.Group className="mb-3">
                <Form.Label className="fw-bold">Early Leaving Threshold (Minutes)</Form.Label>
                <Form.Control
                  type="number"
                  value={settings.earlyLeavingThreshold}
                  onChange={(e) => handleChange("earlyLeavingThreshold", e.target.value)}
                  min="1"
                />
              </Form.Group>
            </Col>
          </Row>

          <Row className="mb-4">
            <Col md={6}>
              <Form.Group className="mb-3">
                <Form.Label className="fw-bold">Half Day Threshold (Hours)</Form.Label>
                <Form.Control
                  type="number"
                  value={settings.halfDayThreshold}
                  onChange={(e) => handleChange("halfDayThreshold", e.target.value)}
                  min="1"
                  max="8"
                />
              </Form.Group>
            </Col>
            <Col md={6}>
              <Form.Group className="mb-3">
                <Form.Label className="fw-bold">Mark Absent After (Days)</Form.Label>
                <Form.Control
                  type="number"
                  value={settings.markAbsentAfter}
                  onChange={(e) => handleChange("markAbsentAfter", e.target.value)}
                  min="1"
                />
              </Form.Group>
            </Col>
          </Row>
        </Card.Body>
      </Card>

      <Card className="mb-4">
        <Card.Header className="bg-light">
          <h5 className="mb-0">Flexible Work Arrangements</h5>
        </Card.Header>
        <Card.Body>
          <Row className="mb-3">
            <Col md={6}>
              <Form.Check
                type="checkbox"
                label="Require WFH Approval"
                checked={settings.wfhApproval}
                onChange={(e) => handleChange("wfhApproval", e.target.checked)}
              />
            </Col>
            <Col md={6}>
              <Form.Check
                type="checkbox"
                label="Enable Overtime Approval"
                checked={settings.overtimeApproval}
                onChange={(e) => handleChange("overtimeApproval", e.target.checked)}
              />
            </Col>
          </Row>
        </Card.Body>
      </Card>

      <Card className="mb-4">
        <Card.Header className="bg-light">
          <h5 className="mb-0">Attendance Corrections & Notifications</h5>
        </Card.Header>
        <Card.Body>
          <Row className="mb-3">
            <Col md={6}>
              <Form.Check
                type="checkbox"
                label="Allow Attendance Correction"
                checked={settings.attendanceCorrection}
                onChange={(e) => handleChange("attendanceCorrection", e.target.checked)}
              />
            </Col>
            <Col md={6}>
              <Form.Check
                type="checkbox"
                label="Notify Late Coming"
                checked={settings.notifyLatecoming}
                onChange={(e) => handleChange("notifyLatecoming", e.target.checked)}
              />
            </Col>
          </Row>

          <Form.Check
            type="checkbox"
            label="Allow Bulk Attendance Upload"
            checked={settings.bulkUpload}
            onChange={(e) => handleChange("bulkUpload", e.target.checked)}
          />
        </Card.Body>
      </Card>

      <Card className="mb-4">
        <Card.Header className="bg-light">
          <h5 className="mb-0">Salary Impact</h5>
        </Card.Header>
        <Card.Body>
          <Row className="mb-4">
            <Col md={6}>
              <Form.Check
                type="checkbox"
                label="Deduct Salary for Absent Days"
                checked={settings.deductSalaryAbsent}
                onChange={(e) => handleChange("deductSalaryAbsent", e.target.checked)}
              />
            </Col>
            {settings.deductSalaryAbsent && (
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label className="fw-bold">Deduction Percentage</Form.Label>
                  <Form.Control
                    type="number"
                    value={settings.deductPercentage}
                    onChange={(e) => handleChange("deductPercentage", e.target.value)}
                    min="0"
                    max="100"
                  />
                  %
                </Form.Group>
              </Col>
            )}
          </Row>
        </Card.Body>
      </Card>

      <div className="d-flex gap-2">
        <Button variant="primary" onClick={handleSave}>
          <Save size={18} className="me-2" style={{ display: "inline" }} />
          Save Attendance Settings
        </Button>
      </div>
    </div>
  );
}

export default AttendanceSettings;
