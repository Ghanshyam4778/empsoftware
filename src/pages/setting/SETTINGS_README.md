# Settings Module Documentation

## Overview
The Settings module provides a comprehensive, enterprise-grade configuration system for the employee management system. It includes 11 distinct settings pages organized in a tab-based interface with sidebar navigation.

## Module Structure

```
src/pages/setting/
├── index.js                    # Main export file
├── Settings.jsx                # Main navigation component (11 tabs)
├── GeneralSettings.jsx         # System-wide general settings
├── CompanySettings.jsx         # Company information and branding
├── SecuritySettings.jsx        # Security policies and access control
├── NotificationSettings.jsx    # Communication channels and preferences
├── EmployeeSettings.jsx        # Employee lifecycle and onboarding
├── PayrollSettings.jsx         # Payroll configuration and compensation
├── PerformanceSettings.jsx     # Performance management and reviews
├── AttendanceSettings.jsx      # Attendance tracking configuration
├── LeaveSettings.jsx           # Leave policy and management
├── EmailSettings.jsx           # Email/SMTP configuration
└── SystemSettings.jsx          # System maintenance and health
```

## Settings Pages Reference

### 1. General Settings
**Purpose:** System-wide configuration options
**Key Fields:**
- System Name & Version
- Date & Time Format (DD/MM/YYYY, MM/DD/YYYY, etc.)
- Timezone Selection
- Currency & Symbol
- Language Preference
- Default Page Size
- Session Timeout
- Theme Selection

**Lines:** ~200 | **State Fields:** 11

### 2. Company Settings
**Purpose:** Company information and branding
**Key Features:**
- Company Logo Upload (with dashed border UI)
- Company Details (name, email, phone, website)
- Address Information (street, city, state, postal code, country)
- Company Registration (registration number, tax ID)
- Industry Type & Company Size
- Founding Year

**Lines:** ~300 | **State Fields:** 15+

### 3. Security Settings
**Purpose:** Security policies and access control
**Sections:**
- **Password Policy:** Min length, expiry, special chars, numbers, uppercase requirements
- **Login Security:** Login attempts, lockout duration, 2FA, biometric, SSL
- **Data Protection:** Encryption options, IP whitelist, audit logging, GDPR compliance

**Lines:** ~350 | **State Fields:** 20+

### 4. Notification Settings
**Purpose:** Communication channels and notification preferences
**Key Features:**
- Notification Channels (Email, In-App, SMS)
- Notification Type Matrix (10 types: Leave Approval, Performance Review, Attendance Alert, etc.)
- Notification Schedule (frequency, email template)
- Quiet Hours Configuration (disable notifications during specific times)

**Lines:** ~350 | **State Fields:** 15+

### 5. Employee Settings
**Purpose:** Employee lifecycle and onboarding configuration
**Sections:**
- Employee ID Format & Auto-generation
- Employee Lifecycle (max employees, probation, notice period)
- Onboarding & Verification (portal, self-service, document verification)
- Employee Documents (retention policy)
- Transfer & Separation Policies
- Letter Templates (offer, joining)

**Lines:** ~400 | **State Fields:** 20+

### 6. Payroll Settings
**Purpose:** Payroll cycle and compensation structure
**Sections:**
- Payroll Cycle Configuration (frequency, payment date, method)
- Salary Rounding Options
- Tax & Deductions (PF, ESI with percentage table)
- Gratuity & Bonus Configuration
- Salary Advance Policies
- Leave Encashment Options
- Salary Increase Policies

**Lines:** ~450 | **State Fields:** 25+

### 7. Performance Settings
**Purpose:** Performance management and review configuration
**Sections:**
- Review Cycle Configuration (yearly, half-yearly, quarterly)
- Review Participants (self-review, peer review, upward review)
- Rating & Performance Metrics
- Features (goal setting, feedback, confidential review)
- Review Template Selection
- Archive Configuration

**Lines:** ~350 | **State Fields:** 15+

### 8. Attendance Settings
**Purpose:** Attendance tracking and working hours configuration
**Sections:**
- Attendance Method (manual, biometric, system login, mobile app)
- Working Hours & Shift Configuration
- Attendance Thresholds (late coming, early leaving, half-day)
- Flexible Work (WFH, overtime approval)
- Attendance Corrections
- Salary Deduction on Absence

**Lines:** ~400 | **State Fields:** 20+

### 9. Leave Settings
**Purpose:** Leave policy and management
**Sections:**
- Leave Allocation & Policy (allocation method, carry forward, expiry)
- Leave Encashment Configuration
- Leave Request & Approval Workflow
- Special Leave Provisions (emergency, half-day, short leave)
- Leave Rounding & Holiday Policy
- **Default Leave Types Table:** 6 predefined types (Sick, Casual, Vacation, Maternity, Paternity, Unpaid)

**Lines:** ~450 | **State Fields:** 25+

### 10. Email Settings
**Purpose:** Email/SMTP configuration
**Sections:**
- Email Notification Status Toggle
- SMTP Server Configuration (server, port, SSL/TLS)
- SMTP Credentials (username, password)
- Sender Configuration (email, name, reply-to, BCC)
- Email Templates & Footer
- Email Queue & Retry Policy
- Test Email Configuration (with send button)

**Lines:** ~400 | **State Fields:** 20+

### 11. System Settings
**Purpose:** System maintenance and health monitoring
**Sections:**
- **System Health Status:** Database status, storage usage, uptime, response time
- **Database & Backup:** Frequency, time, retention, cloud backup options
- **Maintenance Mode:** Enable/disable system access, custom message
- **Performance & Limits:** API rate limit, session timeout, max concurrent users
- **Logging & Audit:** Log level, retention, audit trail
- **System Features:** Deep linking, integrations, reports, customization
- **System Information:** Version, build number, build date

**Lines:** ~450 | **State Fields:** 20+

## State Management Pattern

All settings pages follow a consistent React pattern:

```jsx
const [settings, setSettings] = useState({
  field1: defaultValue,
  field2: defaultValue,
  // ... multiple fields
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
```

## UI Components Used

- **React Bootstrap:** Form, Card, Row, Col, Button, Alert, Table, Tab
- **Lucide React Icons:** SettingsIcon, Building, Lock, Bell, Users, DollarSign, TrendingUp, Calendar, Mail, Database, Zap
- **Form Controls:** Select, Input (text, email, tel, url, time, number, password), Checkbox, Textarea, File
- **Layouts:** Responsive Row/Col grid, Card-based sections, Sidebar navigation

## Design Patterns

### 1. Conditional Fields
```jsx
{settings.toggleField && (
  <Form.Group>
    <Form.Label>Conditional Field</Form.Label>
    <Form.Control />
  </Form.Group>
)}
```

### 2. Grouped Sections
```jsx
<Card className="mb-4">
  <Card.Header className="bg-light">
    <h5>Section Title</h5>
  </Card.Header>
  <Card.Body>
    {/* Form fields */}
  </Card.Body>
</Card>
```

### 3. Table Display
```jsx
<Table bordered striped>
  <thead>
    <tr>
      <th>Column 1</th>
      <th>Column 2</th>
    </tr>
  </thead>
  <tbody>
    {/* Data rows */}
  </tbody>
</Table>
```

## Integration Guide

### 1. Add Route to App.jsx
```jsx
import { Settings } from './pages/setting';

// In Routes section:
<Route path="/settings" element={<Settings />} />
```

### 2. Add Navigation Link
```jsx
// In sidebar or navbar:
<Link to="/settings">Settings</Link>
```

### 3. Connect to Backend
Replace `useState` with API calls:
```jsx
useEffect(() => {
  fetchSettings(); // GET /api/settings
}, []);

const handleSave = async () => {
  await saveSettings(settings); // PUT /api/settings
};
```

## API Endpoints (to be implemented)

```
GET    /api/settings              # Fetch all settings
GET    /api/settings/:category    # Fetch specific category
PUT    /api/settings              # Update all settings
PUT    /api/settings/:category    # Update specific category
POST   /api/backup/create         # Create manual backup
POST   /api/test-email            # Send test email
```

## Validation Rules

### General Settings
- Session timeout: 5-120 minutes
- Page size: 10-100 records

### Company Settings
- Phone: Valid format (10-15 digits)
- Email: Valid email format

### Payroll Settings
- Payroll date: 1-31 (day of month)
- Gratuity: 0-100%

### Attendance Settings
- Grace period: 0-60 minutes
- Thresholds: 0-480 minutes

### Leave Settings
- Carry forward limit: 0-365 days
- Emergency leave: 0-30 days/year

## Future Enhancements

1. **Backend Integration:** Replace all useState with API calls
2. **Validation:** Server-side validation for all settings
3. **Versioning:** Track setting changes with version history
4. **Approval Workflow:** Settings changes require approval
5. **Audit Trail:** Log all setting modifications
6. **Bulk Settings:** Import/export settings as JSON
7. **Presets:** Save and load predefined setting combinations
8. **Dashboard Widget:** Show critical settings on dashboard

## Responsive Behavior

- **Desktop (lg+):** 2-column layout with sidebar
- **Tablet (md):** Responsive grid
- **Mobile (sm):** Single column, collapsible sections

## Component Summary

| Component | Lines | Fields | Sections |
|-----------|-------|--------|----------|
| GeneralSettings | ~200 | 11 | 1 |
| CompanySettings | ~300 | 15+ | 2 |
| SecuritySettings | ~350 | 20+ | 3 |
| NotificationSettings | ~350 | 15+ | 3 |
| EmployeeSettings | ~400 | 20+ | 6 |
| PayrollSettings | ~450 | 25+ | 7 |
| PerformanceSettings | ~350 | 15+ | 4 |
| AttendanceSettings | ~400 | 20+ | 6 |
| LeaveSettings | ~450 | 25+ | 6 |
| EmailSettings | ~400 | 20+ | 7 |
| SystemSettings | ~450 | 20+ | 7 |
| **TOTAL** | **~4,300** | **200+** | **52** |

## Getting Started

1. Import Settings component into App.jsx
2. Add route for `/settings`
3. Add Settings link to main navigation
4. Test each tab for functionality
5. Configure backend API endpoints
6. Connect state management to backend
