import React, { useState } from "react";
import { Card, Form, Button, Row, Col, Alert } from "react-bootstrap";
import { Save, RotateCcw, TrendingUp } from "lucide-react";

function PerformanceSettings() {
  const [settings, setSettings] = useState({
    reviewCycle: "Yearly",
    reviewMonth: "December",
    reviewDueDate: "30",
    performanceScale: "5",
    minReviewers: "2",
    enableSelfReview: true,
    enablePeerReview: true,
    enableUpwardReview: true,
    minimumRating: "2",
    excellentRating: "4.5",
    kpiWeightage: "40",
    enableGoalSetting: true,
    enableFeedback: true,
    confidentialReview: true,
    reviewTemplate: "Standard",
    archiveReviews: true,
    archiveMonths: "24",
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
      <h4 className="mb-4 text-primary fw-bold">Performance Management Settings</h4>

      {saved && <Alert variant="success" className="mb-3">Performance settings saved successfully!</Alert>}

      <Card className="mb-4">
        <Card.Header className="bg-light">
          <h5 className="mb-0">
            <TrendingUp size={20} className="me-2" style={{ display: "inline" }} />
            Review Cycle Configuration
          </h5>
        </Card.Header>
        <Card.Body>
          <Row className="mb-4">
            <Col md={6}>
              <Form.Group className="mb-3">
                <Form.Label className="fw-bold">Review Cycle</Form.Label>
                <Form.Select value={settings.reviewCycle} onChange={(e) => handleChange("reviewCycle", e.target.value)}>
                  <option>Yearly</option>
                  <option>Half-yearly</option>
                  <option>Quarterly</option>
                  <option>Monthly</option>
                </Form.Select>
              </Form.Group>
            </Col>
            <Col md={6}>
              <Form.Group className="mb-3">
                <Form.Label className="fw-bold">Review Month</Form.Label>
                <Form.Select value={settings.reviewMonth} onChange={(e) => handleChange("reviewMonth", e.target.value)}>
                  <option>January</option>
                  <option>June</option>
                  <option>December</option>
                </Form.Select>
              </Form.Group>
            </Col>
          </Row>

          <Row className="mb-4">
            <Col md={6}>
              <Form.Group className="mb-3">
                <Form.Label className="fw-bold">Review Due Date (Days After Start)</Form.Label>
                <Form.Control
                  type="number"
                  value={settings.reviewDueDate}
                  onChange={(e) => handleChange("reviewDueDate", e.target.value)}
                  min="1"
                  max="90"
                />
              </Form.Group>
            </Col>
            <Col md={6}>
              <Form.Group className="mb-3">
                <Form.Label className="fw-bold">Performance Rating Scale</Form.Label>
                <Form.Select value={settings.performanceScale} onChange={(e) => handleChange("performanceScale", e.target.value)}>
                  <option>3</option>
                  <option>4</option>
                  <option>5</option>
                  <option>10</option>
                </Form.Select>
              </Form.Group>
            </Col>
          </Row>
        </Card.Body>
      </Card>

      <Card className="mb-4">
        <Card.Header className="bg-light">
          <h5 className="mb-0">Review Participants</h5>
        </Card.Header>
        <Card.Body>
          <Row className="mb-4">
            <Col md={6}>
              <Form.Group className="mb-3">
                <Form.Label className="fw-bold">Minimum Reviewers Required</Form.Label>
                <Form.Control
                  type="number"
                  value={settings.minReviewers}
                  onChange={(e) => handleChange("minReviewers", e.target.value)}
                  min="1"
                  max="5"
                />
              </Form.Group>
            </Col>
          </Row>

          <Form.Check
            type="checkbox"
            label="Enable Self Review"
            checked={settings.enableSelfReview}
            onChange={(e) => handleChange("enableSelfReview", e.target.checked)}
            className="mb-2"
          />
          <Form.Check
            type="checkbox"
            label="Enable Peer Review"
            checked={settings.enablePeerReview}
            onChange={(e) => handleChange("enablePeerReview", e.target.checked)}
            className="mb-2"
          />
          <Form.Check
            type="checkbox"
            label="Enable Upward/360 Review"
            checked={settings.enableUpwardReview}
            onChange={(e) => handleChange("enableUpwardReview", e.target.checked)}
            className="mb-2"
          />
        </Card.Body>
      </Card>

      <Card className="mb-4">
        <Card.Header className="bg-light">
          <h5 className="mb-0">Rating & Performance Metrics</h5>
        </Card.Header>
        <Card.Body>
          <Row className="mb-4">
            <Col md={6}>
              <Form.Group className="mb-3">
                <Form.Label className="fw-bold">Minimum Passing Rating</Form.Label>
                <Form.Control
                  type="number"
                  value={settings.minimumRating}
                  onChange={(e) => handleChange("minimumRating", e.target.value)}
                  step="0.1"
                  min="1"
                />
              </Form.Group>
            </Col>
            <Col md={6}>
              <Form.Group className="mb-3">
                <Form.Label className="fw-bold">Excellent Rating Threshold</Form.Label>
                <Form.Control
                  type="number"
                  value={settings.excellentRating}
                  onChange={(e) => handleChange("excellentRating", e.target.value)}
                  step="0.1"
                />
              </Form.Group>
            </Col>
          </Row>

          <Form.Group className="mb-3">
            <Form.Label className="fw-bold">KPI Weightage in Review (%)</Form.Label>
            <Form.Control
              type="number"
              value={settings.kpiWeightage}
              onChange={(e) => handleChange("kpiWeightage", e.target.value)}
              min="0"
              max="100"
            />
          </Form.Group>
        </Card.Body>
      </Card>

      <Card className="mb-4">
        <Card.Header className="bg-light">
          <h5 className="mb-0">Features & Privacy</h5>
        </Card.Header>
        <Card.Body>
          <Form.Check
            type="checkbox"
            label="Enable Goal Setting & Tracking"
            checked={settings.enableGoalSetting}
            onChange={(e) => handleChange("enableGoalSetting", e.target.checked)}
            className="mb-2"
          />
          <Form.Check
            type="checkbox"
            label="Enable Feedback Portal"
            checked={settings.enableFeedback}
            onChange={(e) => handleChange("enableFeedback", e.target.checked)}
            className="mb-2"
          />
          <Form.Check
            type="checkbox"
            label="Confidential Review (Manager only)"
            checked={settings.confidentialReview}
            onChange={(e) => handleChange("confidentialReview", e.target.checked)}
            className="mb-2"
          />

          <Row className="mt-4">
            <Col md={6}>
              <Form.Group className="mb-3">
                <Form.Label className="fw-bold">Review Template</Form.Label>
                <Form.Select value={settings.reviewTemplate} onChange={(e) => handleChange("reviewTemplate", e.target.value)}>
                  <option>Standard</option>
                  <option>Detailed</option>
                  <option>Custom</option>
                </Form.Select>
              </Form.Group>
            </Col>
          </Row>

          <Form.Check
            type="checkbox"
            label="Archive Old Reviews"
            checked={settings.archiveReviews}
            onChange={(e) => handleChange("archiveReviews", e.target.checked)}
            className="mb-2"
          />

          {settings.archiveReviews && (
            <Form.Group className="mb-3 ms-4">
              <Form.Label className="fw-bold">Archive After (Months)</Form.Label>
              <Form.Control
                type="number"
                value={settings.archiveMonths}
                onChange={(e) => handleChange("archiveMonths", e.target.value)}
                min="6"
                max="60"
              />
            </Form.Group>
          )}
        </Card.Body>
      </Card>

      <div className="d-flex gap-2">
        <Button variant="primary" onClick={handleSave}>
          <Save size={18} className="me-2" style={{ display: "inline" }} />
          Save Performance Settings
        </Button>
      </div>
    </div>
  );
}

export default PerformanceSettings;
