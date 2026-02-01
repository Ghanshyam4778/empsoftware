import React, { useState } from "react";
import { Card, Form, Button, Row, Col, Alert, Table } from "react-bootstrap";
import { Save, RotateCcw, Calendar } from "lucide-react";

function LeaveSettings() {
  const [settings, setSettings] = useState({
    leaveAllocationMethod: "Yearly",
    allocationMonth: "April",
    carryForwardDays: "5",
    carryForwardLimit: "10",
    expireUnusedLeaves: true,
    expiryMonths: "12",
    leaveEncashment: true,
    encashmentRate: "Salary/30",
    requireLeaveBalance: true,
    negativeLeavesAllowed: false,
    leaveApprovalRequired: true,
    minApprovers: "1",
    leaveRequestDays: "1",
    weeklyOffPaid: true,
    holidayPaid: true,
    emergencyLeave: "3",
    emergencyLeaveApproval: "Manager",
    halfDayLeave: true,
    shortLeave: true,
    shortLeaveDuration: "2",
    leaveRoundoff: "Full",
    weekendAttendance: false,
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

  const leaveTypes = [
    { id: "sickLeave", label: "Sick Leave", defaultDays: 10 },
    { id: "casualLeave", label: "Casual Leave", defaultDays: 8 },
    { id: "vacationLeave", label: "Vacation Leave", defaultDays: 15 },
    { id: "maternityLeave", label: "Maternity Leave", defaultDays: 180 },
    { id: "paternityLeave", label: "Paternity Leave", defaultDays: 10 },
    { id: "unpaidLeave", label: "Unpaid Leave", defaultDays: 0 },
  ];

  return (
    <div>
      <h4 className="mb-4 text-primary fw-bold">Leave Management Settings</h4>

      {saved && <Alert variant="success" className="mb-3">Leave settings saved successfully!</Alert>}

      <Card className="mb-4">
        <Card.Header className="bg-light">
          <h5 className="mb-0">Leave Allocation & Policy</h5>
        </Card.Header>
        <Card.Body>
          <Row className="mb-4">
            <Col md={6}>
              <Form.Group className="mb-3">
                <Form.Label className="fw-bold">Leave Allocation Method</Form.Label>
                <Form.Select value={settings.leaveAllocationMethod} onChange={(e) => handleChange("leaveAllocationMethod", e.target.value)}>
                  <option>Yearly</option>
                  <option>Monthly</option>
                  <option>Quarterly</option>
                </Form.Select>
              </Form.Group>
            </Col>
            <Col md={6}>
              <Form.Group className="mb-3">
                <Form.Label className="fw-bold">Allocation Month (for Yearly)</Form.Label>
                <Form.Select value={settings.allocationMonth} onChange={(e) => handleChange("allocationMonth", e.target.value)}>
                  <option>April</option>
                  <option>January</option>
                  <option>July</option>
                </Form.Select>
              </Form.Group>
            </Col>
          </Row>

          <Row className="mb-4">
            <Col md={6}>
              <Form.Group className="mb-3">
                <Form.Label className="fw-bold">Carry Forward Days (Maximum)</Form.Label>
                <Form.Control
                  type="number"
                  value={settings.carryForwardDays}
                  onChange={(e) => handleChange("carryForwardDays", e.target.value)}
                  min="0"
                />
              </Form.Group>
            </Col>
            <Col md={6}>
              <Form.Group className="mb-3">
                <Form.Label className="fw-bold">Carry Forward Limit</Form.Label>
                <Form.Control
                  type="number"
                  value={settings.carryForwardLimit}
                  onChange={(e) => handleChange("carryForwardLimit", e.target.value)}
                  min="0"
                />
              </Form.Group>
            </Col>
          </Row>

          <Row className="mb-3">
            <Col md={6}>
              <Form.Check
                type="checkbox"
                label="Expire Unused Leaves"
                checked={settings.expireUnusedLeaves}
                onChange={(e) => handleChange("expireUnusedLeaves", e.target.checked)}
              />
            </Col>
            {settings.expireUnusedLeaves && (
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label className="fw-bold">Expiry Period (Months)</Form.Label>
                  <Form.Control
                    type="number"
                    value={settings.expiryMonths}
                    onChange={(e) => handleChange("expiryMonths", e.target.value)}
                    min="1"
                  />
                </Form.Group>
              </Col>
            )}
          </Row>

          <Row>
            <Col md={6}>
              <Form.Check
                type="checkbox"
                label="Weekend Counted as Attendance"
                checked={settings.weekendAttendance}
                onChange={(e) => handleChange("weekendAttendance", e.target.checked)}
              />
            </Col>
          </Row>
        </Card.Body>
      </Card>

      <Card className="mb-4">
        <Card.Header className="bg-light">
          <h5 className="mb-0">Leave Encashment</h5>
        </Card.Header>
        <Card.Body>
          <Row className="mb-4">
            <Col md={6}>
              <Form.Check
                type="checkbox"
                label="Enable Leave Encashment"
                checked={settings.leaveEncashment}
                onChange={(e) => handleChange("leaveEncashment", e.target.checked)}
              />
            </Col>
            {settings.leaveEncashment && (
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label className="fw-bold">Encashment Rate</Form.Label>
                  <Form.Select value={settings.encashmentRate} onChange={(e) => handleChange("encashmentRate", e.target.value)}>
                    <option>Salary/30</option>
                    <option>Salary/26</option>
                    <option>Fixed Amount</option>
                  </Form.Select>
                </Form.Group>
              </Col>
            )}
          </Row>
        </Card.Body>
      </Card>

      <Card className="mb-4">
        <Card.Header className="bg-light">
          <h5 className="mb-0">Leave Request & Approval</h5>
        </Card.Header>
        <Card.Body>
          <Row className="mb-4">
            <Col md={6}>
              <Form.Check
                type="checkbox"
                label="Require Leave Balance Check"
                checked={settings.requireLeaveBalance}
                onChange={(e) => handleChange("requireLeaveBalance", e.target.checked)}
              />
            </Col>
            <Col md={6}>
              <Form.Check
                type="checkbox"
                label="Allow Negative Leave Balance"
                checked={settings.negativeLeavesAllowed}
                onChange={(e) => handleChange("negativeLeavesAllowed", e.target.checked)}
              />
            </Col>
          </Row>

          <Row className="mb-4">
            <Col md={6}>
              <Form.Check
                type="checkbox"
                label="Require Leave Approval"
                checked={settings.leaveApprovalRequired}
                onChange={(e) => handleChange("leaveApprovalRequired", e.target.checked)}
              />
            </Col>
            {settings.leaveApprovalRequired && (
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label className="fw-bold">Minimum Approvers Required</Form.Label>
                  <Form.Control
                    type="number"
                    value={settings.minApprovers}
                    onChange={(e) => handleChange("minApprovers", e.target.value)}
                    min="1"
                  />
                </Form.Group>
              </Col>
            )}
          </Row>

          <Form.Group className="mb-3">
            <Form.Label className="fw-bold">Leave Request Advance Notice (Days)</Form.Label>
            <Form.Control
              type="number"
              value={settings.leaveRequestDays}
              onChange={(e) => handleChange("leaveRequestDays", e.target.value)}
              min="0"
            />
            <Form.Text className="text-muted">Employees must request leave at least this many days in advance</Form.Text>
          </Form.Group>
        </Card.Body>
      </Card>

      <Card className="mb-4">
        <Card.Header className="bg-light">
          <h5 className="mb-0">Special Leave Provisions</h5>
        </Card.Header>
        <Card.Body>
          <Row className="mb-4">
            <Col md={6}>
              <Form.Group className="mb-3">
                <Form.Label className="fw-bold">Emergency Leave (Days/Year)</Form.Label>
                <Form.Control
                  type="number"
                  value={settings.emergencyLeave}
                  onChange={(e) => handleChange("emergencyLeave", e.target.value)}
                  min="0"
                />
              </Form.Group>
            </Col>
            <Col md={6}>
              <Form.Group className="mb-3">
                <Form.Label className="fw-bold">Emergency Leave Approval</Form.Label>
                <Form.Select value={settings.emergencyLeaveApproval} onChange={(e) => handleChange("emergencyLeaveApproval", e.target.value)}>
                  <option>No Approval</option>
                  <option>Manager</option>
                  <option>HR</option>
                </Form.Select>
              </Form.Group>
            </Col>
          </Row>

          <Row>
            <Col md={6}>
              <Form.Check
                type="checkbox"
                label="Allow Half Day Leave"
                checked={settings.halfDayLeave}
                onChange={(e) => handleChange("halfDayLeave", e.target.checked)}
              />
            </Col>
            <Col md={6}>
              <Form.Check
                type="checkbox"
                label="Allow Short Leave"
                checked={settings.shortLeave}
                onChange={(e) => handleChange("shortLeave", e.target.checked)}
              />
            </Col>
          </Row>

          {settings.shortLeave && (
            <Form.Group className="mt-3">
              <Form.Label className="fw-bold">Short Leave Duration (Hours)</Form.Label>
              <Form.Control
                type="number"
                value={settings.shortLeaveDuration}
                onChange={(e) => handleChange("shortLeaveDuration", e.target.value)}
                min="1"
                max="4"
              />
            </Form.Group>
          )}
        </Card.Body>
      </Card>

      <Card className="mb-4">
        <Card.Header className="bg-light">
          <h5 className="mb-0">Leave Rounding & Holiday Policy</h5>
        </Card.Header>
        <Card.Body>
          <Row className="mb-4">
            <Col md={6}>
              <Form.Group className="mb-3">
                <Form.Label className="fw-bold">Leave Rounding Method</Form.Label>
                <Form.Select value={settings.leaveRoundoff} onChange={(e) => handleChange("leaveRoundoff", e.target.value)}>
                  <option>Full</option>
                  <option>Half</option>
                  <option>No Rounding</option>
                </Form.Select>
              </Form.Group>
            </Col>
          </Row>

          <Row>
            <Col md={6}>
              <Form.Check
                type="checkbox"
                label="Weekly Off Days are Paid"
                checked={settings.weeklyOffPaid}
                onChange={(e) => handleChange("weeklyOffPaid", e.target.checked)}
              />
            </Col>
            <Col md={6}>
              <Form.Check
                type="checkbox"
                label="Public Holidays are Paid"
                checked={settings.holidayPaid}
                onChange={(e) => handleChange("holidayPaid", e.target.checked)}
              />
            </Col>
          </Row>
        </Card.Body>
      </Card>

      <Card className="mb-4">
        <Card.Header className="bg-light">
          <h5 className="mb-0">Default Leave Types</h5>
        </Card.Header>
        <Card.Body>
          <Table responsive>
            <thead className="bg-light">
              <tr>
                <th>Leave Type</th>
                <th className="text-center">Default Days/Year</th>
              </tr>
            </thead>
            <tbody>
              {leaveTypes.map((type) => (
                <tr key={type.id}>
                  <td className="fw-bold">{type.label}</td>
                  <td className="text-center">{type.defaultDays}</td>
                </tr>
              ))}
            </tbody>
          </Table>
        </Card.Body>
      </Card>

      <div className="d-flex gap-2">
        <Button variant="primary" onClick={handleSave}>
          <Save size={18} className="me-2" style={{ display: "inline" }} />
          Save Leave Settings
        </Button>
      </div>
    </div>
  );
}

export default LeaveSettings;
