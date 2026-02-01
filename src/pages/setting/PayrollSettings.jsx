import React, { useState } from "react";
import { Card, Form, Button, Row, Col, Alert, Table } from "react-bootstrap";
import { Save, RotateCcw, DollarSign } from "lucide-react";

function PayrollSettings() {
  const [settings, setSettings] = useState({
    payrollCycle: "Monthly",
    paymentDate: "25",
    paymentMethod: "Bank Transfer",
    enableCTC: true,
    ctcBreakdown: true,
    overtimeMultiplier: "1.5",
    weeklyOffDay: "Sunday",
    wagesRoundOff: "Yes",
    roundOffAmount: "Nearest",
    taxCalculation: "Manual",
    pfDeduction: true,
    pfPercentage: "12",
    esiDeduction: false,
    gratuity: true,
    bonusMonths: "1",
    salaryAdvance: true,
    maxAdvance: "50",
    advanceInterest: "0",
    leaveEncashment: true,
    leaveEncashmentRate: "Salary/30",
    increaseFrequency: "Yearly",
    increaseMonth: "April",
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
      <h4 className="mb-4 text-primary fw-bold">Payroll Settings</h4>

      {saved && <Alert variant="success" className="mb-3">Payroll settings saved successfully!</Alert>}

      {/* Payroll Cycle */}
      <Card className="mb-4">
        <Card.Header className="bg-light">
          <h5 className="mb-0">
            <DollarSign size={20} className="me-2" style={{ display: "inline" }} />
            Payroll Cycle Configuration
          </h5>
        </Card.Header>
        <Card.Body>
          <Row className="mb-4">
            <Col md={6}>
              <Form.Group className="mb-3">
                <Form.Label className="fw-bold">Payroll Cycle</Form.Label>
                <Form.Select value={settings.payrollCycle} onChange={(e) => handleChange("payrollCycle", e.target.value)}>
                  <option>Monthly</option>
                  <option>Bi-weekly</option>
                  <option>Weekly</option>
                  <option>Quarterly</option>
                </Form.Select>
              </Form.Group>
            </Col>
            <Col md={6}>
              <Form.Group className="mb-3">
                <Form.Label className="fw-bold">Payment Date (Day of Month)</Form.Label>
                <Form.Control
                  type="number"
                  value={settings.paymentDate}
                  onChange={(e) => handleChange("paymentDate", e.target.value)}
                  min="1"
                  max="31"
                />
              </Form.Group>
            </Col>
          </Row>

          <Row className="mb-4">
            <Col md={6}>
              <Form.Group className="mb-3">
                <Form.Label className="fw-bold">Payment Method</Form.Label>
                <Form.Select value={settings.paymentMethod} onChange={(e) => handleChange("paymentMethod", e.target.value)}>
                  <option>Bank Transfer</option>
                  <option>Check</option>
                  <option>Cash</option>
                  <option>Salary Card</option>
                </Form.Select>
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
                label="Enable CTC Calculation"
                checked={settings.enableCTC}
                onChange={(e) => handleChange("enableCTC", e.target.checked)}
              />
            </Col>
            <Col md={6}>
              <Form.Check
                type="checkbox"
                label="Show CTC Breakdown to Employees"
                checked={settings.ctcBreakdown}
                onChange={(e) => handleChange("ctcBreakdown", e.target.checked)}
              />
            </Col>
          </Row>
        </Card.Body>
      </Card>

      {/* Salary Rounding */}
      <Card className="mb-4">
        <Card.Header className="bg-light">
          <h5 className="mb-0">Salary Rounding</h5>
        </Card.Header>
        <Card.Body>
          <Row className="mb-4">
            <Col md={6}>
              <Form.Group className="mb-3">
                <Form.Label className="fw-bold">Enable Wages Round Off</Form.Label>
                <Form.Select value={settings.wagesRoundOff} onChange={(e) => handleChange("wagesRoundOff", e.target.value)}>
                  <option>Yes</option>
                  <option>No</option>
                </Form.Select>
              </Form.Group>
            </Col>
            <Col md={6}>
              <Form.Group className="mb-3">
                <Form.Label className="fw-bold">Round Off To</Form.Label>
                <Form.Select value={settings.roundOffAmount} onChange={(e) => handleChange("roundOffAmount", e.target.value)}>
                  <option>Nearest</option>
                  <option>Nearest 5</option>
                  <option>Nearest 10</option>
                  <option>Nearest 100</option>
                </Form.Select>
              </Form.Group>
            </Col>
          </Row>
        </Card.Body>
      </Card>

      {/* Tax & Deductions */}
      <Card className="mb-4">
        <Card.Header className="bg-light">
          <h5 className="mb-0">Tax & Deductions</h5>
        </Card.Header>
        <Card.Body>
          <Row className="mb-4">
            <Col md={6}>
              <Form.Group className="mb-3">
                <Form.Label className="fw-bold">Tax Calculation Method</Form.Label>
                <Form.Select value={settings.taxCalculation} onChange={(e) => handleChange("taxCalculation", e.target.value)}>
                  <option>Manual</option>
                  <option>Automatic</option>
                  <option>Slab Based</option>
                </Form.Select>
              </Form.Group>
            </Col>
          </Row>

          <Table className="mb-0">
            <tbody>
              <tr>
                <td>
                  <Form.Check
                    type="checkbox"
                    label="PF Deduction"
                    checked={settings.pfDeduction}
                    onChange={(e) => handleChange("pfDeduction", e.target.checked)}
                  />
                </td>
                <td>
                  {settings.pfDeduction && (
                    <Form.Group className="mb-0">
                      <Form.Control
                        type="number"
                        value={settings.pfPercentage}
                        onChange={(e) => handleChange("pfPercentage", e.target.value)}
                        style={{ width: "80px" }}
                        min="0"
                        max="100"
                      />
                      %
                    </Form.Group>
                  )}
                </td>
              </tr>
              <tr>
                <td>
                  <Form.Check
                    type="checkbox"
                    label="ESI Deduction"
                    checked={settings.esiDeduction}
                    onChange={(e) => handleChange("esiDeduction", e.target.checked)}
                  />
                </td>
                <td>
                  {settings.esiDeduction && (
                    <Form.Group className="mb-0">
                      <Form.Control type="number" placeholder="0.75" style={{ width: "80px" }} min="0" />%
                    </Form.Group>
                  )}
                </td>
              </tr>
            </tbody>
          </Table>
        </Card.Body>
      </Card>

      {/* Gratuity & Bonus */}
      <Card className="mb-4">
        <Card.Header className="bg-light">
          <h5 className="mb-0">Gratuity & Bonus</h5>
        </Card.Header>
        <Card.Body>
          <Row className="mb-4">
            <Col md={6}>
              <Form.Check
                type="checkbox"
                label="Calculate Gratuity"
                checked={settings.gratuity}
                onChange={(e) => handleChange("gratuity", e.target.checked)}
              />
            </Col>
            <Col md={6}>
              <Form.Group className="mb-3">
                <Form.Label className="fw-bold">Bonus Months</Form.Label>
                <Form.Control
                  type="number"
                  value={settings.bonusMonths}
                  onChange={(e) => handleChange("bonusMonths", e.target.value)}
                  min="0"
                  max="12"
                />
              </Form.Group>
            </Col>
          </Row>
        </Card.Body>
      </Card>

      {/* Salary Advance & Other Benefits */}
      <Card className="mb-4">
        <Card.Header className="bg-light">
          <h5 className="mb-0">Salary Advance & Benefits</h5>
        </Card.Header>
        <Card.Body>
          <Row className="mb-4">
            <Col md={6}>
              <Form.Check
                type="checkbox"
                label="Allow Salary Advance"
                checked={settings.salaryAdvance}
                onChange={(e) => handleChange("salaryAdvance", e.target.checked)}
              />
            </Col>
            <Col md={6}>
              {settings.salaryAdvance && (
                <Form.Group className="mb-3">
                  <Form.Label className="fw-bold">Max Advance (% of Salary)</Form.Label>
                  <Form.Control
                    type="number"
                    value={settings.maxAdvance}
                    onChange={(e) => handleChange("maxAdvance", e.target.value)}
                    min="0"
                    max="100"
                  />
                </Form.Group>
              )}
            </Col>
          </Row>

          {settings.salaryAdvance && (
            <Form.Group className="mb-3">
              <Form.Label className="fw-bold">Advance Interest Rate (% p.a.)</Form.Label>
              <Form.Control
                type="number"
                value={settings.advanceInterest}
                onChange={(e) => handleChange("advanceInterest", e.target.value)}
                min="0"
                max="100"
              />
            </Form.Group>
          )}

          <Row className="mt-3">
            <Col md={6}>
              <Form.Check
                type="checkbox"
                label="Enable Leave Encashment"
                checked={settings.leaveEncashment}
                onChange={(e) => handleChange("leaveEncashment", e.target.checked)}
              />
            </Col>
            <Col md={6}>
              {settings.leaveEncashment && (
                <Form.Group className="mb-3">
                  <Form.Label className="fw-bold">Encashment Rate</Form.Label>
                  <Form.Select value={settings.leaveEncashmentRate} onChange={(e) => handleChange("leaveEncashmentRate", e.target.value)}>
                    <option>Salary/30</option>
                    <option>Salary/26</option>
                    <option>Fixed Amount</option>
                  </Form.Select>
                </Form.Group>
              )}
            </Col>
          </Row>
        </Card.Body>
      </Card>

      {/* Salary Increase */}
      <Card className="mb-4">
        <Card.Header className="bg-light">
          <h5 className="mb-0">Salary Increase Policy</h5>
        </Card.Header>
        <Card.Body>
          <Row className="mb-4">
            <Col md={6}>
              <Form.Group className="mb-3">
                <Form.Label className="fw-bold">Increase Frequency</Form.Label>
                <Form.Select value={settings.increaseFrequency} onChange={(e) => handleChange("increaseFrequency", e.target.value)}>
                  <option>Yearly</option>
                  <option>Half-yearly</option>
                  <option>Quarterly</option>
                  <option>On Demand</option>
                </Form.Select>
              </Form.Group>
            </Col>
            <Col md={6}>
              <Form.Group className="mb-3">
                <Form.Label className="fw-bold">Increase Month (for Yearly)</Form.Label>
                <Form.Select value={settings.increaseMonth} onChange={(e) => handleChange("increaseMonth", e.target.value)}>
                  <option>January</option>
                  <option>April</option>
                  <option>July</option>
                  <option>October</option>
                </Form.Select>
              </Form.Group>
            </Col>
          </Row>
        </Card.Body>
      </Card>

      <div className="d-flex gap-2">
        <Button variant="primary" onClick={handleSave}>
          <Save size={18} className="me-2" style={{ display: "inline" }} />
          Save Payroll Settings
        </Button>
      </div>
    </div>
  );
}

export default PayrollSettings;
