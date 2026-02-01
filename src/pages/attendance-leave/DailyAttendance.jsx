import React, { useState, useEffect } from "react";
import { Card, Row, Col, Table, Badge, Alert, Form, Button, Modal } from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import { useEmployee } from "../../context/hooks";
import { useAuth } from "../../context/hooks";
import CustomButton from "../../components/buttons/CustomButton";
import {
  Calendar,
  CheckCircle,
  Clock,
  AlertCircle,
  Plus,
  Edit,
  Trash2,
  Eye,
} from "lucide-react";

function DailyAttendance() {
  const { employees } = useEmployee();
  const { showToast } = useAuth();

  const [attendanceRecords, setAttendanceRecords] = useState(() => {
    return (employees || []).map((emp, idx) => ({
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
  });

  const [filteredRecords, setFilteredRecords] = useState(() => {
    return attendanceRecords.filter(
      (record) => record.date === new Date().toISOString().split("T")[0]
    );
  });
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split("T")[0]);
  const [selectedEmployee, setSelectedEmployee] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(null);
  const [formData, setFormData] = useState({});

  useEffect(() => {
    let filtered = attendanceRecords.filter(
      (record) => record.date === selectedDate
    );

    if (selectedEmployee !== "All") {
      filtered = filtered.filter((r) => r.employeeId === selectedEmployee);
    }

    if (statusFilter !== "All") {
      filtered = filtered.filter((r) => r.status === statusFilter);
    }

    // Update using callback to avoid re-render cascade
    setFilteredRecords(filtered);
  }, [selectedDate, selectedEmployee, statusFilter, attendanceRecords]);

  const getStatusBadge = (status) => {
    const variants = {
      Present: "success",
      Late: "warning",
      Absent: "danger",
      "Half Day": "info",
      "Work From Home": "primary",
    };
    return <Badge bg={variants[status] || "secondary"}>{status}</Badge>;
  };

  const handleAddAttendance = (e) => {
    e.preventDefault();
    if (!formData.employeeId || !formData.checkIn || !formData.checkOut) {
      showToast("Please fill all required fields", "warning");
      try { window.dispatchEvent(new CustomEvent('app:addNotification',{ detail: { title: 'Attendance', body: 'Please fill all required fields', type: 'warning' } })); } catch(e){console.error(e)}
      return;
    }

    const newRecord = {
      id: `att_${Date.now()}`,
      ...formData,
      date: selectedDate,
    };

    setAttendanceRecords([...attendanceRecords, newRecord]);
    setShowAddModal(false);
    setFormData({});
    showToast("Attendance record added successfully", "success");
    try { window.dispatchEvent(new CustomEvent('app:addNotification',{ detail: { title: 'Attendance', body: 'Attendance record added successfully', type: 'success' } })); } catch(e){console.error(e)}
  };

  const handleEditAttendance = (e) => {
    e.preventDefault();
    const updated = attendanceRecords.map((record) =>
      record.id === showEditModal.id
        ? { ...record, ...formData }
        : record
    );
    setAttendanceRecords(updated);
    setShowEditModal(null);
    setFormData({});
    showToast("Attendance record updated successfully", "success");
    try { window.dispatchEvent(new CustomEvent('app:addNotification',{ detail: { title: 'Attendance', body: 'Attendance record updated successfully', type: 'success' } })); } catch(e){console.error(e)}
  };

  const handleDeleteAttendance = (recordId) => {
    if (window.confirm("Are you sure you want to delete this record?")) {
      setAttendanceRecords(attendanceRecords.filter((r) => r.id !== recordId));
      showToast("Attendance record deleted successfully", "success");
      try { window.dispatchEvent(new CustomEvent('app:addNotification',{ detail: { title: 'Attendance', body: 'Attendance record deleted', type: 'success' } })); } catch(e){console.error(e)}
    }
  };

  const stats = {
    total: filteredRecords.length,
    present: filteredRecords.filter((r) => r.status === "Present").length,
    late: filteredRecords.filter((r) => r.status === "Late").length,
    absent: filteredRecords.filter((r) => r.status === "Absent").length,
  };

  return (
    <div style={{ padding: "20px", backgroundColor: "#f8f9fa", minHeight: "100vh" }}>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="text-primary fw-bold">
            <Calendar className="me-2" /> Daily Attendance
          </h2>
          <p className="text-muted mb-0">Track daily employee attendance</p>
        </div>
        <CustomButton
          variant="primary"
          onClick={() => {
            setFormData({});
            setShowAddModal(true);
          }}
        >
          <Plus size={18} className="me-2" />
          Mark Attendance
        </CustomButton>
      </div>

      {/* Statistics */}
      <Row className="mb-4">
        <Col md={3}>
          <Card className="shadow-sm border-0">
            <Card.Body className="text-center">
              <h4 className="text-primary fw-bold">{stats.total}</h4>
              <p className="text-muted mb-0">Total Records</p>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="shadow-sm border-0">
            <Card.Body className="text-center">
              <h4 className="text-success fw-bold">{stats.present}</h4>
              <p className="text-muted mb-0">Present</p>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="shadow-sm border-0">
            <Card.Body className="text-center">
              <h4 className="text-warning fw-bold">{stats.late}</h4>
              <p className="text-muted mb-0">Late</p>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="shadow-sm border-0">
            <Card.Body className="text-center">
              <h4 className="text-danger fw-bold">{stats.absent}</h4>
              <p className="text-muted mb-0">Absent</p>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Filters */}
      <Card className="shadow-sm border-0 mb-4">
        <Card.Body>
          <Row className="g-3">
            <Col md={3}>
              <Form.Group>
                <Form.Label>Date</Form.Label>
                <Form.Control
                  type="date"
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                />
              </Form.Group>
            </Col>
            <Col md={3}>
              <Form.Group>
                <Form.Label>Employee</Form.Label>
                <Form.Select
                  value={selectedEmployee}
                  onChange={(e) => setSelectedEmployee(e.target.value)}
                >
                  <option value="All">All Employees</option>
                  {employees?.map((emp) => (
                    <option key={emp.employeeId} value={emp.employeeId}>
                      {emp.fullName}
                    </option>
                  ))}
                </Form.Select>
              </Form.Group>
            </Col>
            <Col md={3}>
              <Form.Group>
                <Form.Label>Status</Form.Label>
                <Form.Select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                >
                  <option value="All">All Status</option>
                  <option value="Present">Present</option>
                  <option value="Late">Late</option>
                  <option value="Absent">Absent</option>
                  <option value="Half Day">Half Day</option>
                  <option value="Work From Home">Work From Home</option>
                </Form.Select>
              </Form.Group>
            </Col>
            <Col md={3} className="d-flex align-items-end">
              <CustomButton
                variant="outline-secondary"
                className="w-100"
                onClick={() => {
                  setSelectedDate(new Date().toISOString().split("T")[0]);
                  setSelectedEmployee("All");
                  setStatusFilter("All");
                }}
              >
                Reset Filters
              </CustomButton>
            </Col>
          </Row>
        </Card.Body>
      </Card>

      {/* Attendance Table */}
      <Card className="shadow-sm border-0">
        <Card.Header className="bg-white py-3">
          <h5 className="text-primary mb-0">Attendance Records</h5>
        </Card.Header>
        <Card.Body className="p-0">
          <div className="table-responsive">
            <Table hover className="mb-0">
              <thead className="bg-light">
                <tr>
                  <th>Employee</th>
                  <th>Date</th>
                  <th>Check In</th>
                  <th>Check Out</th>
                  <th>Hours Worked</th>
                  <th>Status</th>
                  <th>Remarks</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredRecords.map((record) => (
                  <tr key={record.id}>
                    <td className="fw-bold">{record.employeeName}</td>
                    <td>{new Date(record.date).toLocaleDateString()}</td>
                    <td>{record.checkIn}</td>
                    <td>{record.checkOut}</td>
                    <td>{record.hoursWorked} hrs</td>
                    <td>{getStatusBadge(record.status)}</td>
                    <td>{record.remarks}</td>
                    <td>
                      <div className="d-flex gap-2">
                        <CustomButton
                          variant="outline-primary"
                          size="sm"
                          onClick={() => {
                            setShowEditModal(record);
                            setFormData(record);
                          }}
                        >
                          <Edit size={14} />
                        </CustomButton>
                        <CustomButton
                          variant="outline-danger"
                          size="sm"
                          onClick={() => handleDeleteAttendance(record.id)}
                        >
                          <Trash2 size={14} />
                        </CustomButton>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </div>
          {filteredRecords.length === 0 && (
            <Alert variant="info" className="m-3">
              No attendance records found for the selected filters.
            </Alert>
          )}
        </Card.Body>
      </Card>

      {/* Add Attendance Modal */}
      <Modal show={showAddModal} onHide={() => setShowAddModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Mark Attendance</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form>
            <Form.Group className="mb-3">
              <Form.Label>Employee *</Form.Label>
              <Form.Select
                value={formData.employeeId || ""}
                onChange={(e) => {
                  const emp = employees.find((e) => e.employeeId === e.target.value);
                  setFormData({
                    ...formData,
                    employeeId: e.target.value,
                    employeeName: emp?.fullName,
                  });
                }}
              >
                <option value="">Select Employee</option>
                {employees?.map((emp) => (
                  <option key={emp.employeeId} value={emp.employeeId}>
                    {emp.fullName}
                  </option>
                ))}
              </Form.Select>
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Check In *</Form.Label>
              <Form.Control
                type="time"
                value={formData.checkIn || ""}
                onChange={(e) => setFormData({ ...formData, checkIn: e.target.value })}
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Check Out *</Form.Label>
              <Form.Control
                type="time"
                value={formData.checkOut || ""}
                onChange={(e) => setFormData({ ...formData, checkOut: e.target.value })}
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Status</Form.Label>
              <Form.Select
                value={formData.status || "Present"}
                onChange={(e) => setFormData({ ...formData, status: e.target.value })}
              >
                <option value="Present">Present</option>
                <option value="Late">Late</option>
                <option value="Absent">Absent</option>
                <option value="Half Day">Half Day</option>
                <option value="Work From Home">Work From Home</option>
              </Form.Select>
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Remarks</Form.Label>
              <Form.Control
                as="textarea"
                rows={2}
                value={formData.remarks || ""}
                onChange={(e) => setFormData({ ...formData, remarks: e.target.value })}
                placeholder="Add remarks..."
              />
            </Form.Group>
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowAddModal(false)}>
            Cancel
          </Button>
          <Button variant="primary" onClick={handleAddAttendance}>
            Mark Attendance
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Edit Attendance Modal */}
      <Modal show={!!showEditModal} onHide={() => setShowEditModal(null)}>
        <Modal.Header closeButton>
          <Modal.Title>Edit Attendance</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form>
            <Form.Group className="mb-3">
              <Form.Label>Employee</Form.Label>
              <Form.Control value={formData.employeeName || ""} disabled />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Check In</Form.Label>
              <Form.Control
                type="time"
                value={formData.checkIn || ""}
                onChange={(e) => setFormData({ ...formData, checkIn: e.target.value })}
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Check Out</Form.Label>
              <Form.Control
                type="time"
                value={formData.checkOut || ""}
                onChange={(e) => setFormData({ ...formData, checkOut: e.target.value })}
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Status</Form.Label>
              <Form.Select
                value={formData.status || ""}
                onChange={(e) => setFormData({ ...formData, status: e.target.value })}
              >
                <option value="Present">Present</option>
                <option value="Late">Late</option>
                <option value="Absent">Absent</option>
                <option value="Half Day">Half Day</option>
                <option value="Work From Home">Work From Home</option>
              </Form.Select>
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Remarks</Form.Label>
              <Form.Control
                as="textarea"
                rows={2}
                value={formData.remarks || ""}
                onChange={(e) => setFormData({ ...formData, remarks: e.target.value })}
              />
            </Form.Group>
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowEditModal(null)}>
            Cancel
          </Button>
          <Button variant="primary" onClick={handleEditAttendance}>
            Update Attendance
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
}

export default DailyAttendance;
