import React, { useState, useContext } from "react";
import { Card, Form, Button, Row, Col, Alert } from "react-bootstrap";
import { Save, RotateCcw } from "lucide-react";
import { SettingsContext } from "../../context/SettingsContext";
import { useContext as useCtx } from "react";
import { ConfirmContext } from "../../context/ConfirmContext";

const defaultSettings = {
  systemName: localStorage.getItem("systemName") || "Employee Management System",
  systemVersion: "1.0.0",
  dateFormat: localStorage.getItem("dateFormat") || "DD/MM/YYYY",
  timeFormat: localStorage.getItem("timeFormat") || "24 Hour",
  timezone: localStorage.getItem("timezone") || "Asia/Kolkata",
  currency: localStorage.getItem("currency") || "INR",
  currencySymbol: localStorage.getItem("currencySymbol") || "₹",
  language: localStorage.getItem("language") || "English",
  defaultPageSize: localStorage.getItem("defaultPageSize") || "10",
  sessionTimeout: localStorage.getItem("sessionTimeout") || "30",
  theme: localStorage.getItem("theme") || "Light",
};

function GeneralSettings() {
  const { settings: globalSettings, updateAllSettings } = useContext(SettingsContext);
  const [settings, setSettings] = useState(() => ({
    ...defaultSettings,
    ...(globalSettings || {})
  }));
  const [saved, setSaved] = useState(false);

  const handleChange = (field, value) => {
    setSettings((prev) => ({ ...prev, [field]: value }));
    setSaved(false);
  };

  const { showConfirm } = useCtx(ConfirmContext);

  const handleSave = async () => {
    const ok = await showConfirm({ title: "Save settings", message: "Save changes to settings?" });
    if (!ok) return;
    Object.keys(settings).forEach((k) => localStorage.setItem(k, settings[k]));
    updateAllSettings(settings);
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  const handleReset = async () => {
    const ok = await showConfirm({ title: "Reset settings", message: "Reset settings to defaults?" });
    if (!ok) return;
    Object.keys(defaultSettings).forEach((k) => localStorage.setItem(k, defaultSettings[k]));
    setSettings(defaultSettings);
    updateAllSettings(defaultSettings);
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  return (
    <div>
      <h4 className="mb-4 text-primary fw-bold">General System Settings</h4>

      {saved && <Alert variant="success" className="mb-3">Settings saved</Alert>}

      <Card className="mb-4 border-primary border-3">
        <Card.Header className="bg-primary text-white">
          <h5 className="mb-0">Appearance & Language</h5>
        </Card.Header>
        <Card.Body>
          <Row>
            <Col md={6}>
              <Form.Group className="mb-3">
                <Form.Label className="fw-bold">Theme</Form.Label>
                <Form.Select value={settings.theme} onChange={(e) => handleChange("theme", e.target.value)}>
                  <option value="Light">Light</option>
                  <option value="Dark">Dark</option>
                  <option value="Auto">Auto</option>
                </Form.Select>
                <Form.Text className="text-muted">Light or Dark UI theme</Form.Text>
              </Form.Group>
            </Col>

            <Col md={6}>
              <Form.Group className="mb-3">
                <Form.Label className="fw-bold">Language</Form.Label>
                <Form.Select value={settings.language} onChange={(e) => handleChange("language", e.target.value)}>
                  <option value="English">English</option>
                  <option value="Hindi">Hindi</option>
                  <option value="Spanish">Spanish</option>
                  <option value="French">French</option>
                </Form.Select>
                <Form.Text className="text-muted">Preferred UI language</Form.Text>
              </Form.Group>
            </Col>
          </Row>
        </Card.Body>
      </Card>

      <Row className="mb-4">
        <Col md={6}>
          <Form.Group className="mb-3">
            <Form.Label className="fw-bold">System Name</Form.Label>
            <Form.Control type="text" value={settings.systemName} onChange={(e) => handleChange("systemName", e.target.value)} />
            <Form.Text className="text-muted">Display name for the system</Form.Text>
          </Form.Group>
        </Col>

        <Col md={6}>
          <Form.Group className="mb-3">
            <Form.Label className="fw-bold">System Version</Form.Label>
            <Form.Control type="text" value={settings.systemVersion} disabled />
            <Form.Text className="text-muted">Current system version</Form.Text>
          </Form.Group>
        </Col>
      </Row>

      <div className="d-flex gap-2">
        <Button variant="primary" onClick={handleSave}>
          <Save size={16} className="me-2" />
          Save
        </Button>
        <Button variant="outline-secondary" onClick={handleReset}>
          <RotateCcw size={16} className="me-2" />
          Reset
        </Button>
      </div>
    </div>
  );
}

export default GeneralSettings;

