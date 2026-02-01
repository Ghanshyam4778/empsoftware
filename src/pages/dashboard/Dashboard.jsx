import React, { useState, useMemo, useContext } from "react";
import { Col, Container, Row, Badge } from "react-bootstrap";
import CustomBox from "../../components/cards/CustomBox";
import {
  Users,
  Briefcase,
  CheckSquare,
  Clock,
  TrendingUp,
  Bell,
  CheckCircle,
  AlertCircle,
  Info,
  DollarSign,
  UserCheck,
  FileText,
  Calendar,
} from "lucide-react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Legend,
} from "recharts";
import "./Dashboard.css";
import CustomButton from "../../components/buttons/CustomButton";
import { useEmployee, useProject, useTask } from "../../context/hooks";
import { NotificationContext } from "../../context/NotificationContext";

// --- Sub-component for individual notifications ---
const NotificationItem = ({ type, message, time, onClose }) => {
  const getStyles = () => {
    switch (type) {
      case "urgent":
        return {
          bg: "bg-danger-subtle",
          text: "text-danger",
          border: "border-danger",
          icon: <AlertCircle size={18} />,
        };
      case "success":
        return {
          bg: "bg-success-subtle",
          text: "text-success",
          border: "border-success",
          icon: <CheckCircle size={18} />,
        };
      default:
        return {
          bg: "bg-info-subtle",
          text: "text-info",
          border: "border-info",
          icon: <Info size={18} />,
        };
    }
  };

  const style = getStyles();

  return (
    <div
      className={`d-flex align-items-start p-3 border-start border-4 rounded shadow-sm mb-3 ${style.bg} ${style.border}`}
    >
      <div className={`me-3 ${style.text}`}>{style.icon}</div>
      <div className="flex-grow-1">
        <div className="fw-bold small mb-0" style={{ lineHeight: "1.2" }}>
          {message}
        </div>
        <small className="text-muted" style={{ fontSize: "0.75rem" }}>
          {time}
        </small>
      </div>
      <CustomButton
        onClick={onClose}
        className="btn-close ms-2"
        style={{ fontSize: "0.6rem" }}
      ></CustomButton>
    </div>
  );
};

function Dashboard() {
  const [range, setRange] = useState("1W");

  // Employee Performance Data
  const performanceData = {
    "1W": [
      { name: "Mon", performance: 85 },
      { name: "Tue", performance: 88 },
      { name: "Wed", performance: 82 },
      { name: "Thu", performance: 90 },
      { name: "Fri", performance: 87 },
      { name: "Sat", performance: 75 },
      { name: "Sun", performance: 70 },
    ],
    "1M": [
      { name: "Week 1", performance: 84 },
      { name: "Week 2", performance: 86 },
      { name: "Week 3", performance: 89 },
      { name: "Week 4", performance: 91 },
    ],
    "3M": [
      { name: "Jan", performance: 82 },
      { name: "Feb", performance: 85 },
      { name: "Mar", performance: 88 },
    ],
  };

  // Use live data from contexts
  const { employees } = useEmployee();
  const { projects } = useProject();
  const { tasks } = useTask();
  const { notifications: liveNotifications } = useContext(NotificationContext);

  // Department distribution derived from employees
  const departmentData = useMemo(() => {
    const map = {};
    (employees || []).forEach((e) => {
      const d = e.department || "Unassigned";
      map[d] = (map[d] || 0) + 1;
    });
    return Object.keys(map).map((k, i) => ({ name: k, value: map[k], color: undefined }));
  }, [employees]);

  // Attendance records stored in localStorage (fallback generated from employees)
  const attendanceRecords = useMemo(() => {
    try {
      const raw = localStorage.getItem("attendanceRecords");
      if (raw) return JSON.parse(raw);
    } catch (e) {
      console.error("Failed to parse attendanceRecords from localStorage", e);
    }

    // Fallback: generate synthetic records (keeps behavior consistent with DailyAttendance page)
    const generated = (employees || []).map((emp, idx) => ({
      id: `att_${emp.id || emp.employeeId || idx}`,
      employeeId: emp.employeeId || emp.id,
      employeeName: `${emp.firstName || ""} ${emp.lastName || ""}`.trim() || emp.name,
      department: emp.department,
      date: new Date().toISOString().split("T")[0],
      checkIn: ["09:00 AM", "09:15 AM", "08:45 AM", "09:30 AM"][idx % 4],
      checkOut: ["05:30 PM", "05:45 PM", "06:00 PM", "05:15 PM"][idx % 4],
      status: ["Present", "Late", "Present", "Work From Home"][idx % 4],
      hoursWorked: 8 + (idx % 3),
      remarks: ["On time", "Traffic", "Client meeting", "Remote"][idx % 4],
    }));

    try { localStorage.setItem("attendanceRecords", JSON.stringify(generated)); } catch (e) {}
    return generated;
  }, [employees]);

  const presentCount = useMemo(() => {
    return (attendanceRecords || []).filter(r => r.status === 'Present' || r.status === 'Work From Home').length;
  }, [attendanceRecords]);

  const absencesCount = Math.max(0, (employees || []).length - presentCount);
  const attendancePercent = (employees || []).length > 0 ? Math.round((presentCount / (employees || []).length) * 100) : 0;

  // Today's tasks: tasks with startDate <= today <= deadline OR deadline === today
  const todaysTasks = useMemo(() => {
    const today = new Date().toISOString().split("T")[0];
    return (tasks || []).filter((t) => {
      const start = t.startDate ? t.startDate.split("T")[0] : null;
      const end = t.deadline ? t.deadline.split("T")[0] : null;
      if (start && end) return start <= today && today <= end;
      if (start) return start === today;
      if (end) return end === today;
      return false;
    }).slice(0, 20);
  }, [tasks]);

  const getPriorityStyles = (priority) => {
    if (priority === "High") return "bg-danger";
    if (priority === "Medium") return "bg-warning";
    return "bg-success";
  };

  const getStatusStyles = (status) => {
    if (status === "Completed") return "bg-success-subtle text-success border-success";
    if (status === "In Progress") return "bg-info-subtle text-info border-info";
    return "bg-warning-subtle text-warning border-warning";
  };

  // Notifications data
  const [notifications, setNotifications] = useState(liveNotifications || []);
  const removeNotification = (id) => setNotifications((n) => n.filter((x) => x.id !== id));

  // Keep local notifications synced with NotificationContext
  React.useEffect(() => {
    setNotifications(liveNotifications || []);
  }, [liveNotifications]);

  // Calendar Logic
  const [currentDate, setCurrentDate] = useState(new Date());
  const daysOfWeek = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const firstDayOfMonth = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const prevMonth = () => setCurrentDate(new Date(year, month - 1, 1));
  const nextMonth = () => setCurrentDate(new Date(year, month + 1, 1));

  return (
    <Container fluid="md" className="content-wrapper py-4">
      <div className="d-flex justify-content-between align-items-center mb-3">
        <span className="fs-3 fw-bold">Employee Management Dashboard</span>
      </div>
      <hr />

      {/* Company Overview Cards */}
      <Row className="my-4">
        <Col xs={12} md={6} lg={3} className="mb-3">
          <CustomBox
            label="Total Employees"
            value={(employees || []).length}
            icon={Users}
            background="#E3F2FD"
            iconColor="#1976D2"
            valueColor="#0D47A1"
            badge={`+${Math.max(0, Math.round(((employees || []).length || 0) * 0.05))} this month`}
          />
        </Col>
        <Col xs={12} md={6} lg={3} className="mb-3">
          <CustomBox
            label="Active Projects"
            value={(projects || []).filter(p => p.projectStatus !== 'Deleted' && !p.isDeleted).length}
            icon={Briefcase}
            background="#E8F5E9"
            iconColor="#388E3C"
            valueColor="#1B5E20"
            badge={`${(projects || []).filter(p => p.projectStatus === 'In Progress').length} ongoing`}
          />
        </Col>
        <Col xs={12} md={6} lg={3} className="mb-3">
          <CustomBox
            label="Pending Tasks"
            value={(tasks || []).filter(t => t.status !== 'Completed').length}
            icon={CheckSquare}
            background="#FFF3E0"
            iconColor="#F57C00"
            valueColor="#E65100"
            badge={`${(tasks || []).filter(t => t.priority === 'High').length} high priority`}
          />
        </Col>
        <Col xs={12} md={6} lg={3} className="mb-3">
          <CustomBox
            label="Attendance Today"
            value={`${attendancePercent}%`}
            icon={UserCheck}
            background="#F3E5F5"
            iconColor="#7B1FA2"
            valueColor="#4A148C"
            badge={`${absencesCount} absences`}
          />
        </Col>
      </Row>

      <Row className="mb-4">
        {/* Today's Tasks */}
        <Col xs={12} lg={8} className="mb-4">
          <div className="bg-white rounded-4 shadow-sm p-4 h-100">
            <div className="d-flex justify-content-between align-items-center mb-4">
              <h4 className="fw-bold mb-0">Today's Tasks</h4>
              <Badge bg="light" text="dark" className="border">
                {todaysTasks.length} Tasks
              </Badge>
            </div>
            <div className="d-grid gap-3">
              {todaysTasks.map((task) => (
                <div
                  key={task.id}
                  className="d-flex border rounded-3 overflow-hidden align-items-center bg-white shadow-sm"
                >
                  <div
                    className={getPriorityStyles(task.priority)}
                    style={{ width: "6px", alignSelf: "stretch" }}
                  />
                  <div className="p-3 flex-grow-1 d-flex justify-content-between align-items-center flex-wrap">
                    <div className="d-flex align-items-center gap-4">
                      <div className="text-center" style={{ minWidth: "80px" }}>
                        <div className="fw-bold fs-5">{task.time}</div>
                        <div className="text-muted small">{task.id}</div>
                      </div>
                      <div>
                        <div className="fw-bold text-dark">{task.taskName || task.title}</div>
                        <div className="d-flex gap-2 align-items-center mt-1">
                          <Badge bg="light" text="secondary" className="border-0">
                            Assignee: {task.assignedToName || task.assignee || 'Unassigned'}
                          </Badge>
                          <Badge
                            pill
                            className={`px-3 py-1 ${getPriorityStyles(task.priority)}`}
                          >
                            {task.priority || task.priority}
                          </Badge>
                        </div>
                      </div>
                    </div>
                    <Badge
                      pill
                      className={`px-3 py-2 ${getStatusStyles(task.status)} border`}
                    >
                      {task.status}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </Col>

        {/* Calendar & Notifications */}
        <Col xs={12} lg={4}>
          {/* Calendar Widget */}
          <div className="bg-white rounded-4 shadow-sm p-4 mb-4">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h5 className="fw-bold mb-0">Work Calendar</h5>
              <div className="d-flex gap-2 align-items-center">
                <CustomButton
                  variant="link"
                  size="sm"
                  onClick={prevMonth}
                  className="text-dark p-0 text-decoration-none"
                >
                  &lt;
                </CustomButton>
                <span className="small fw-bold">
                  {currentDate.toLocaleString("default", { month: "short" })}{" "}
                  {year}
                </span>
                <CustomButton
                  variant="link"
                  size="sm"
                  onClick={nextMonth}
                  className="text-dark p-0 text-decoration-none"
                >
                  &gt;
                </CustomButton>
              </div>
            </div>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(7, 1fr)",
                textAlign: "center",
                fontSize: "0.85rem",
              }}
            >
              {daysOfWeek.map((day) => (
                <div key={day} className="fw-bold text-muted mb-2">
                  {day.charAt(0)}
                </div>
              ))}
              {[...Array(firstDayOfMonth)].map((_, i) => (
                <div key={`empty-${i}`} />
              ))}
              {[...Array(daysInMonth)].map((_, i) => {
                const day = i + 1;
                const isToday =
                  day === new Date().getDate() &&
                  month === new Date().getMonth() &&
                  year === new Date().getFullYear();
                return (
                  <div
                    key={day}
                    style={{
                      padding: "8px 0",
                      borderRadius: "50%",
                      cursor: "pointer",
                      backgroundColor: isToday ? "#2563eb" : "transparent",
                      color: isToday ? "white" : "inherit",
                      fontWeight: isToday ? "bold" : "normal",
                      transition: "0.2s",
                    }}
                    className="calendar-day-hover"
                  >
                    {day}
                  </div>
                );
              })}
            </div>
            <div className="mt-4 pt-3 border-top">
              <div className="d-flex justify-content-between align-items-center">
                <small className="text-muted">Upcoming Events</small>
                <Badge bg="info" pill className="px-2">
                  3
                </Badge>
              </div>
              <div className="mt-2">
                <div className="d-flex align-items-center mb-2">
                  <Calendar size={14} className="me-2 text-primary" />
                  <small>Team Meeting - Tomorrow, 10 AM</small>
                </div>
                <div className="d-flex align-items-center mb-2">
                  <Calendar size={14} className="me-2 text-success" />
                  <small>Monthly Review - Dec 15</small>
                </div>
                <div className="d-flex align-items-center">
                  <Calendar size={14} className="me-2 text-warning" />
                  <small>Project Deadline - Dec 20</small>
                </div>
              </div>
            </div>
          </div>

          {/* Notifications */}
          <div className="bg-white rounded-4 shadow-sm p-4">
            <div className="d-flex justify-content-between align-items-center mb-4">
              <h5 className="fw-bold mb-0">System Alerts</h5>
              <Badge bg="danger" pill>
                {notifications.length}
              </Badge>
            </div>
            <div
              style={{ maxHeight: "400px", overflowY: "auto" }}
              className="custom-scrollbar"
            >
              {notifications.length > 0 ? (
                notifications.map((n) => (
                  <NotificationItem
                    key={n.id}
                    {...n}
                    onClose={() => removeNotification(n.id)}
                  />
                ))
              ) : (
                <div className="text-center py-4">
                  <Bell size={30} className="text-light mb-2" />
                  <p className="text-muted small">No new alerts</p>
                </div>
              )}
            </div>
          </div>
        </Col>
      </Row>

      {/* Charts & Department Distribution */}
      <Row className="mb-4">
        <Col xs={12} lg={8}>
          <div className="chart-card shadow-sm p-4 rounded-4 bg-white h-100">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h4 className="fw-bold">Employee Performance Trend</h4>
              <div className="btn-group">
                {["1W", "1M", "3M"].map((r) => (
                  <CustomButton
                    key={r}
                    size="sm"
                    variant={range === r ? "primary" : "outline-primary"}
                    onClick={() => setRange(r)}
                  >
                    {r}
                  </CustomButton>
                ))}
              </div>
            </div>
            <ResponsiveContainer width="100%" height={350}>
              <AreaChart data={performanceData[range]}>
                <defs>
                  <linearGradient id="colorPerformance" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#eee"
                />
                <XAxis dataKey="name" axisLine={false} tickLine={false} />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  domain={[60, 100]}
                  tickFormatter={(value) => `${value}%`}
                />
                <Tooltip 
                  formatter={(value) => [`${value}%`, 'Performance']}
                  labelFormatter={(label) => `Period: ${label}`}
                />
                <Area
                  type="monotone"
                  dataKey="performance"
                  stroke="#10b981"
                  strokeWidth={3}
                  fill="url(#colorPerformance)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Col>
        <Col xs={12} lg={4}>
          <div className="department-card shadow-sm p-4 rounded-4 bg-white h-100">
            <h4 className="fw-bold mb-4">Department Distribution</h4>
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={departmentData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={2}
                  dataKey="value"
                  label={(entry) => `${entry.name}: ${entry.value}`}
                >
                  {departmentData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip formatter={(value) => [`${value} employees`, 'Count']} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
            <div className="text-center mt-3">
              <p className="text-muted small text-uppercase mb-0">
                Total Employees by Department
              </p>
              <h3 className="fw-bold text-primary">{departmentData.reduce((sum, dept) => sum + dept.value, 0)}</h3>
              <small className="text-muted">Across {departmentData.length} departments</small>
            </div>
          </div>
        </Col>
      </Row>

      {/* Attendance Summary */}
      <Row>
        <Col xs={12}>
          <div className="bg-white rounded-4 shadow-sm p-4">
            <h4 className="fw-bold mb-4">Attendance Summary (This Week)</h4>
            <Row>
              <Col xs={12} md={3} className="mb-3">
                <div className="text-center p-3 border rounded-3">
                  <div className="fs-4 fw-bold text-success">92%</div>
                  <div className="text-muted small">Present</div>
                </div>
              </Col>
              <Col xs={12} md={3} className="mb-3">
                <div className="text-center p-3 border rounded-3">
                  <div className="fs-4 fw-bold text-warning">5%</div>
                  <div className="text-muted small">Late Arrivals</div>
                </div>
              </Col>
              <Col xs={12} md={3} className="mb-3">
                <div className="text-center p-3 border rounded-3">
                  <div className="fs-4 fw-bold text-danger">3%</div>
                  <div className="text-muted small">Absent</div>
                </div>
              </Col>
              <Col xs={12} md={3} className="mb-3">
                <div className="text-center p-3 border rounded-3">
                  <div className="fs-4 fw-bold text-info">8%</div>
                  <div className="text-muted small">Work From Home</div>
                </div>
              </Col>
            </Row>
          </div>
        </Col>
      </Row>
    </Container>
  );
}

export default Dashboard;