import React, { useState } from "react";
import { Card, Form, Button, Row, Col, Alert } from "react-bootstrap";
import { Save, RotateCcw, Upload } from "lucide-react";

function CompanySettings() {
  const [settings, setSettings] = useState({
    companyName: "Your Company Name",
    companyEmail: "info@company.com",
    companyPhone: "+91 XXXXXXXXXX",
    companyWebsite: "www.company.com",
    companyAddress: "Address Line 1",
    companyCity: "City",
    companyState: "State",
    companyPostalCode: "Postal Code",
    companyCountry: "India",
    registrationNumber: "Registration No.",
    taxId: "Tax ID",
    industryType: "IT",
    companySize: "100-500",
    foundingYear: "2020",
    logo: null,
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

  const handleReset = () => {
    setSettings({
      companyName: "Your Company Name",
      companyEmail: "info@company.com",
      companyPhone: "+91 XXXXXXXXXX",
      companyWebsite: "www.company.com",
      companyAddress: "Address Line 1",
      companyCity: "City",
      companyState: "State",
      companyPostalCode: "Postal Code",
      companyCountry: "India",
      registrationNumber: "Registration No.",
      taxId: "Tax ID",
      industryType: "IT",
      companySize: "100-500",
      foundingYear: "2020",
      logo: null,
    });
  };

  return (
    <div>
      <h4 className="mb-4 text-primary fw-bold">Company Information</h4>

      {saved && <Alert variant="success" className="mb-3">Company settings saved successfully!</Alert>}

      <Row className="mb-4">
        <Col md={12}>
          <Card className="mb-3 p-3 bg-light">
            <strong>Company Logo</strong>
            <div className="mt-2 p-3 border-2 border-dashed rounded text-center">
              {settings.logo ? (
                <div>
                  <img src={settings.logo} alt="Logo" style={{ maxHeight: "100px", marginBottom: "10px" }} />
                  <Button size="sm" variant="outline-danger" onClick={() => handleChange("logo", null)}>
                    Remove Logo
                  </Button>
                </div>
              ) : (
                <div>
                  <Upload size={32} className="text-muted mb-2" style={{ display: "block", margin: "0 auto" }} />
                  <p className="text-muted mb-2">Click to upload company logo</p>
                  <Form.Control type="file" accept="image/*" size="sm" />
                </div>
              )}
            </div>
          </Card>
        </Col>
      </Row>

      <Row className="mb-4">
        <Col md={6}>
          <Form.Group className="mb-3">
            <Form.Label className="fw-bold">Company Name *</Form.Label>
            <Form.Control
              type="text"
              value={settings.companyName}
              onChange={(e) => handleChange("companyName", e.target.value)}
              placeholder="Enter company name"
            />
          </Form.Group>
        </Col>
        <Col md={6}>
          <Form.Group className="mb-3">
            <Form.Label className="fw-bold">Company Email *</Form.Label>
            <Form.Control
              type="email"
              value={settings.companyEmail}
              onChange={(e) => handleChange("companyEmail", e.target.value)}
              placeholder="company@example.com"
            />
          </Form.Group>
        </Col>
      </Row>

      <Row className="mb-4">
        <Col md={6}>
          <Form.Group className="mb-3">
            <Form.Label className="fw-bold">Company Phone</Form.Label>
            <Form.Control
              type="tel"
              value={settings.companyPhone}
              onChange={(e) => handleChange("companyPhone", e.target.value)}
              placeholder="+91 XXXXXXXXXX"
            />
          </Form.Group>
        </Col>
        <Col md={6}>
          <Form.Group className="mb-3">
            <Form.Label className="fw-bold">Company Website</Form.Label>
            <Form.Control
              type="url"
              value={settings.companyWebsite}
              onChange={(e) => handleChange("companyWebsite", e.target.value)}
              placeholder="www.company.com"
            />
          </Form.Group>
        </Col>
      </Row>

      <Row className="mb-4">
        <Col md={12}>
          <Form.Group className="mb-3">
            <Form.Label className="fw-bold">Company Address</Form.Label>
            <Form.Control
              type="text"
              value={settings.companyAddress}
              onChange={(e) => handleChange("companyAddress", e.target.value)}
              placeholder="Address Line 1"
            />
          </Form.Group>
        </Col>
      </Row>

      <Row className="mb-4">
        <Col md={6}>
          <Form.Group className="mb-3">
            <Form.Label className="fw-bold">City</Form.Label>
            <Form.Control
              type="text"
              value={settings.companyCity}
              onChange={(e) => handleChange("companyCity", e.target.value)}
              placeholder="City"
            />
          </Form.Group>
        </Col>
        <Col md={6}>
          <Form.Group className="mb-3">
            <Form.Label className="fw-bold">State</Form.Label>
            <Form.Control
              type="text"
              value={settings.companyState}
              onChange={(e) => handleChange("companyState", e.target.value)}
              placeholder="State"
            />
          </Form.Group>
        </Col>
      </Row>

      <Row className="mb-4">
        <Col md={6}>
          <Form.Group className="mb-3">
            <Form.Label className="fw-bold">Postal Code</Form.Label>
            <Form.Control
              type="text"
              value={settings.companyPostalCode}
              onChange={(e) => handleChange("companyPostalCode", e.target.value)}
              placeholder="Postal Code"
            />
          </Form.Group>
        </Col>
        <Col md={6}>
          <Form.Group className="mb-3">
            <Form.Label className="fw-bold">Country</Form.Label>
            <Form.Select value={settings.companyCountry} onChange={(e) => handleChange("companyCountry", e.target.value)}>
              <option>India</option>
              <option>USA</option>
              <option>UK</option>
              <option>Canada</option>
              <option>Australia</option>
            </Form.Select>
          </Form.Group>
        </Col>
      </Row>

      <Row className="mb-4">
        <Col md={6}>
          <Form.Group className="mb-3">
            <Form.Label className="fw-bold">Registration Number</Form.Label>
            <Form.Control
              type="text"
              value={settings.registrationNumber}
              onChange={(e) => handleChange("registrationNumber", e.target.value)}
              placeholder="Company registration number"
            />
          </Form.Group>
        </Col>
        <Col md={6}>
          <Form.Group className="mb-3">
            <Form.Label className="fw-bold">Tax ID / PAN</Form.Label>
            <Form.Control
              type="text"
              value={settings.taxId}
              onChange={(e) => handleChange("taxId", e.target.value)}
              placeholder="Tax ID"
            />
          </Form.Group>
        </Col>
      </Row>

      <Row className="mb-4">
        <Col md={6}>
          <Form.Group className="mb-3">
            <Form.Label className="fw-bold">Industry Type</Form.Label>
            <Form.Select value={settings.industryType} onChange={(e) => handleChange("industryType", e.target.value)}>
              <option>IT</option>
              <option>Finance</option>
              <option>Healthcare</option>
              <option>Manufacturing</option>
              <option>Retail</option>
              <option>Education</option>
              <option>Other</option>
            </Form.Select>
          </Form.Group>
        </Col>
        <Col md={6}>
          <Form.Group className="mb-3">
            <Form.Label className="fw-bold">Company Size</Form.Label>
            <Form.Select value={settings.companySize} onChange={(e) => handleChange("companySize", e.target.value)}>
              <option>1-50</option>
              <option>50-100</option>
              <option>100-500</option>
              <option>500-1000</option>
              <option>1000+</option>
            </Form.Select>
          </Form.Group>
        </Col>
      </Row>

      <Row className="mb-4">
        <Col md={6}>
          <Form.Group className="mb-3">
            <Form.Label className="fw-bold">Founding Year</Form.Label>
            <Form.Control
              type="number"
              value={settings.foundingYear}
              onChange={(e) => handleChange("foundingYear", e.target.value)}
              placeholder="2020"
              min="1900"
              max={new Date().getFullYear()}
            />
          </Form.Group>
        </Col>
      </Row>

      <div className="d-flex gap-2">
        <Button variant="primary" onClick={handleSave}>
          <Save size={18} className="me-2" style={{ display: "inline" }} />
          Save Company Info
        </Button>
        <Button variant="outline-secondary" onClick={handleReset}>
          <RotateCcw size={18} className="me-2" style={{ display: "inline" }} />
          Reset to Default
        </Button>
      </div>
    </div>
  );
}

export default CompanySettings;
