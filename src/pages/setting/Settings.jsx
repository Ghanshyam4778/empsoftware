import React, { useState } from "react";
import { Card, Row, Col, Nav, Tab, Badge } from "react-bootstrap";
import { Settings as SettingsIcon, Building, Lock, Bell, Users, DollarSign, TrendingUp, Calendar, Mail, Database, Zap } from "lucide-react";
import GeneralSettings from "./GeneralSettings";
import CompanySettings from "./CompanySettings";
import SecuritySettings from "./SecuritySettings";
import NotificationSettings from "./NotificationSettings";
import EmployeeSettings from "./EmployeeSettings";
import PayrollSettings from "./PayrollSettings";
import PerformanceSettings from "./PerformanceSettings";
import AttendanceSettings from "./AttendanceSettings";
import LeaveSettings from "./LeaveSettings";
import EmailSettings from "./EmailSettings";
import SystemSettings from "./SystemSettings";

function Settings() {
  const [activeTab, setActiveTab] = useState("general");

  const settingsTabs = [
    { id: "general", label: "General", icon: <SettingsIcon size={18} />, component: GeneralSettings },
    { id: "company", label: "Company", icon: <Building size={18} />, component: CompanySettings },
    { id: "security", label: "Security", icon: <Lock size={18} />, component: SecuritySettings },
    { id: "notification", label: "Notifications", icon: <Bell size={18} />, component: NotificationSettings },
    { id: "employee", label: "Employee", icon: <Users size={18} />, component: EmployeeSettings },
    { id: "payroll", label: "Payroll", icon: <DollarSign size={18} />, component: PayrollSettings },
    { id: "performance", label: "Performance", icon: <TrendingUp size={18} />, component: PerformanceSettings },
    { id: "attendance", label: "Attendance", icon: <Calendar size={18} />, component: AttendanceSettings },
    { id: "leave", label: "Leave", icon: <Calendar size={18} />, component: LeaveSettings },
    { id: "email", label: "Email", icon: <Mail size={18} />, component: EmailSettings },
    { id: "system", label: "System", icon: <Database size={18} />, component: SystemSettings },
  ];

  const ActiveComponent = settingsTabs.find(tab => tab.id === activeTab)?.component;

  return (
    <div style={{ padding: "20px", backgroundColor: "#f8f9fa", minHeight: "100vh" }}>
      <div className="mb-4">
        <h1 className="text-primary fw-bold">
          <SettingsIcon className="me-2" style={{ display: "inline" }} />
          System Settings
        </h1>
        <p className="text-muted mb-0">Manage all system configurations and preferences</p>
      </div>

      <Card className="shadow-sm border-0">
        <Card.Body className="p-0">
          <Tab.Container activeKey={activeTab} onSelect={(k) => setActiveTab(k)}>
            <Row className="g-0">
              {/* Sidebar Navigation */}
              <Col lg={3} className="border-end bg-light p-3" style={{ minHeight: "600px" }}>
                <Nav variant="pills" className="flex-column gap-2">
                  {settingsTabs.map((tab) => (
                    <Nav.Link
                      key={tab.id}
                      eventKey={tab.id}
                      className="d-flex align-items-center justify-content-between py-2 px-3 rounded"
                      style={{
                        cursor: "pointer",
                        backgroundColor: activeTab === tab.id ? "#e7f1ff" : "transparent",
                        color: activeTab === tab.id ? "#0d6efd" : "#666",
                      }}
                    >
                      <span className="d-flex align-items-center gap-2">
                        {tab.icon}
                        {tab.label}
                      </span>
                      {activeTab === tab.id && <Badge bg="primary">active</Badge>}
                    </Nav.Link>
                  ))}
                </Nav>
              </Col>

              {/* Content Area */}
              <Col lg={9} className="p-4">
                <Tab.Content>
                  {settingsTabs.map((tab) => (
                    <Tab.Pane key={tab.id} eventKey={tab.id}>
                      {ActiveComponent && <ActiveComponent />}
                    </Tab.Pane>
                  ))}
                </Tab.Content>
              </Col>
            </Row>
          </Tab.Container>
        </Card.Body>
      </Card>
    </div>
  );
}

export default Settings;
