import React, { useEffect, useState } from 'react';
import { useAuth, useEmployee } from '../../context/hooks';
import { Card, Row, Col, Table, ListGroup, Badge, Button } from 'react-bootstrap';

const Profile = () => {
  const { user } = useAuth();
  const { employees, getEmployeeById, searchEmployees } = useEmployee();
  const [employee, setEmployee] = useState(null);

  useEffect(() => {
    const load = async () => {
      if (!user) return;

      // Try to find employee by matching email in loaded employees first
      const match = (employees || []).find(
        (e) => e.officialEmail === user.email || e.personalEmail === user.email || e.email === user.email
      );
      if (match) {
        setEmployee(match);
        return;
      }

      // Fallback: search via provided helper which queries Firestore
      try {
        const results = await searchEmployees(user.email);
        if (results && results.length > 0) {
          setEmployee(results[0]);
          return;
        }
      } catch (e) {
        console.error('Error searching employee by email', e);
      }

      // As a last resort, if user.id looks like employee doc id, try getEmployeeById
      try {
        const byId = await getEmployeeById(user.id);
        if (byId) setEmployee(byId);
      } catch (e) {
        // ignore
      }
    };
    load();
  }, [user, employees, getEmployeeById, searchEmployees]);

  if (!user) return <div className="p-4">No user data available.</div>;

  const initials = user.name ? user.name.split(' ').map(n => n[0]).slice(0,2).join('').toUpperCase() : 'U';

  return (
    <div className="p-4">
      <Row className="g-4">
        <Col lg={4}>
          <Card className="shadow-sm">
            <Card.Body className="text-center">
              <div style={{width:110,height:110,margin:'0 auto'}} className="rounded-circle bg-primary text-white d-flex align-items-center justify-content-center mb-3" >
                {employee?.employeePhotoUrl ? (
                  <img src={employee.employeePhotoUrl} alt="avatar" style={{width:110,height:110,objectFit:'cover',borderRadius:'50%'}} />
                ) : (
                  <div style={{fontSize:36,fontWeight:700}}>{initials}</div>
                )}
              </div>
              <h4 className="mb-1">{user.name}</h4>
              <div className="mb-2 text-muted">{user.role}</div>
              <div className="mb-3 text-muted">{user.email}</div>

              <div className="d-grid gap-2">
                <Button variant="outline-primary" onClick={() => window.print()}>Print Profile</Button>
                <Button variant="primary" onClick={() => window.location.reload()}>Refresh Data</Button>
              </div>
            </Card.Body>
          </Card>

          <Card className="mt-3 shadow-sm">
            <Card.Body>
              <h6>Quick Stats</h6>
              <ListGroup variant="flush">
                <ListGroup.Item className="d-flex justify-content-between align-items-center">
                  Account Created
                  <Badge bg="secondary">{user.signupTime ? new Date(user.signupTime).toLocaleDateString() : '—'}</Badge>
                </ListGroup.Item>
                <ListGroup.Item className="d-flex justify-content-between align-items-center">
                  Last Login
                  <Badge bg="secondary">{user.loginTime ? new Date(user.loginTime).toLocaleString() : '—'}</Badge>
                </ListGroup.Item>
                <ListGroup.Item className="d-flex justify-content-between align-items-center">
                  Role
                  <Badge bg="info" text="dark">{user.role}</Badge>
                </ListGroup.Item>
              </ListGroup>
            </Card.Body>
          </Card>
        </Col>

        <Col lg={8}>
          <Card className="shadow-sm mb-3">
            <Card.Body>
              <h5 className="mb-3">Account Details</h5>
              <Table responsive borderless>
                <tbody>
                  <tr>
                    <td className="text-muted" style={{width:180}}>Name</td>
                    <td>{user.name}</td>
                  </tr>
                  <tr>
                    <td className="text-muted">Email</td>
                    <td>{user.email}</td>
                  </tr>
                  <tr>
                    <td className="text-muted">Role</td>
                    <td>{user.role}</td>
                  </tr>
                </tbody>
              </Table>
            </Card.Body>
          </Card>

          <Card className="shadow-sm mb-3">
            <Card.Body>
              <h5 className="mb-3">Employee Details</h5>
              {employee ? (
                <>
                  <Row>
                    <Col md={6}>
                      <Table size="sm" borderless>
                        <tbody>
                          <tr><td className="text-muted">Employee ID</td><td>{employee.employeeId || '—'}</td></tr>
                          <tr><td className="text-muted">Designation</td><td>{employee.designation || '—'}</td></tr>
                          <tr><td className="text-muted">Department</td><td>{employee.department || '—'}</td></tr>
                          <tr><td className="text-muted">Date of Joining</td><td>{employee.dateOfJoining || '—'}</td></tr>
                          <tr><td className="text-muted">Employment Status</td><td>{employee.employmentStatus || '—'}</td></tr>
                        </tbody>
                      </Table>
                    </Col>
                    <Col md={6}>
                      <Table size="sm" borderless>
                        <tbody>
                          <tr><td className="text-muted">Mobile</td><td>{employee.mobile || '—'}</td></tr>
                          <tr><td className="text-muted">Official Email</td><td>{employee.officialEmail || '—'}</td></tr>
                          <tr><td className="text-muted">Personal Email</td><td>{employee.personalEmail || '—'}</td></tr>
                          <tr><td className="text-muted">Reporting Manager</td><td>{employee.reportingManager || '—'}</td></tr>
                          <tr><td className="text-muted">Work Location</td><td>{employee.workLocation || '—'}</td></tr>
                        </tbody>
                      </Table>
                    </Col>
                  </Row>

                  <h6 className="mt-3">Salary & Bank</h6>
                  <Row>
                    <Col md={6}>
                      <Table size="sm" borderless>
                        <tbody>
                          <tr><td className="text-muted">Basic Salary</td><td>{employee.basicSalary || '—'}</td></tr>
                          <tr><td className="text-muted">HRA</td><td>{employee.hra || '—'}</td></tr>
                          <tr><td className="text-muted">Allowances</td><td>{employee.allowances || '—'}</td></tr>
                        </tbody>
                      </Table>
                    </Col>
                    <Col md={6}>
                      <Table size="sm" borderless>
                        <tbody>
                          <tr><td className="text-muted">Bank</td><td>{employee.bankName || '—'}</td></tr>
                          <tr><td className="text-muted">A/C Number</td><td>{employee.bankAccountNumber || '—'}</td></tr>
                          <tr><td className="text-muted">IFSC</td><td>{employee.ifscCode || '—'}</td></tr>
                        </tbody>
                      </Table>
                    </Col>
                  </Row>

                  <h6 className="mt-3">Documents</h6>
                  <Row>
                    <Col>
                      <ListGroup>
                        {employee.documents && Object.entries(employee.documents).map(([k,v]) => (
                          <ListGroup.Item key={k} className="d-flex justify-content-between align-items-center">
                            <div className="text-capitalize">{k.replace(/([A-Z])/g, ' $1')}</div>
                            <div>{v ? <a href={v} target="_blank" rel="noreferrer">View</a> : <span className="text-muted">—</span>}</div>
                          </ListGroup.Item>
                        ))}
                      </ListGroup>
                    </Col>
                  </Row>

                  <h6 className="mt-3">Education</h6>
                  {employee.education && employee.education.length > 0 ? (
                    <Table size="sm">
                      <thead>
                        <tr><th>Qualification</th><th>University</th><th>Year</th><th>%</th></tr>
                      </thead>
                      <tbody>
                        {employee.education.map((ed) => (
                          <tr key={ed.id}><td>{ed.qualification}</td><td>{ed.university}</td><td>{ed.passingYear}</td><td>{ed.percentage}</td></tr>
                        ))}
                      </tbody>
                    </Table>
                  ) : <div className="text-muted">No education records</div>}

                  <h6 className="mt-3">Experience</h6>
                  {employee.experience && employee.experience.length > 0 ? (
                    <Table size="sm">
                      <thead><tr><th>Company</th><th>Title</th><th>From</th><th>To</th></tr></thead>
                      <tbody>
                        {employee.experience.map((ex) => (
                          <tr key={ex.id}><td>{ex.companyName}</td><td>{ex.jobTitle}</td><td>{ex.fromDate}</td><td>{ex.toDate}</td></tr>
                        ))}
                      </tbody>
                    </Table>
                  ) : <div className="text-muted">No experience records</div>}
                </>
              ) : (
                <div className="text-muted">No employee record found for this account.</div>
              )}
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default Profile;
