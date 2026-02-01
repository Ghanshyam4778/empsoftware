import React, { useState } from "react";
import { Form, Button, Card, Container, Row, Col, InputGroup, ToggleButton, ToggleButtonGroup } from "react-bootstrap";
import "./login.css";

const LoginPage = ({ onLogin }) => {
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    role: "admin",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const roleIcons = { admin: "👑", employee: "👨‍💼" };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.email || !formData.password) {
      alert("Please fill in all fields");
      return;
    }

    setLoading(true);
    try {
      // Simulate authentication (can be replaced with actual API call)
      setTimeout(() => {
        onLogin(formData.email, formData.password, formData.role);
        setLoading(false);
      }, 500);
    } catch (error) {
      alert("Login failed. Please try again.");
      setLoading(false);
      console.error("Login Error:", error);
    }
  };

  return (
    <Container fluid className="login-container d-flex align-items-center justify-content-center" style={{ minHeight: "100vh" }}>
      <Card className="border-0 shadow-lg login-card" style={{ maxWidth: "450px", width: "100%" }}>
        <Card.Body className="p-5">
          <div className="text-center mb-4">
            <div 
              className="d-inline-flex align-items-center justify-content-center rounded-circle bg-primary bg-gradient text-white mb-3" 
              style={{ width: "60px", height: "60px", fontSize: "30px" }}
            >
              {roleIcons[formData.role]}
            </div>
            <h2 className="fw-bold text-dark">EMS Software — Sign In</h2>
          </div>

          <Form onSubmit={handleSubmit}>
            {/* Role Selection */}
            <Form.Group className="mb-4">
              <Form.Label className="small fw-bold text-uppercase d-block mb-3">Login As</Form.Label>
              <ToggleButtonGroup
                type="radio"
                name="role"
                value={formData.role}
                className="w-100"
                onChange={(val) => setFormData({ ...formData, role: val })}
              >
                {["admin", "employee"].map((role) => (
                  <ToggleButton
                    key={role}
                    id={`tbg-radio-${role}`}
                    value={role}
                    variant="outline-primary"
                    className="text-capitalize py-2"
                  >
                    {role}
                  </ToggleButton>
                ))}
              </ToggleButtonGroup>
            </Form.Group>

            {/* Email Field */}
            <Form.Group className="mb-3" controlId="formEmail">
              <Form.Label className="small fw-bold text-uppercase">Email Address</Form.Label>
              <Form.Control
                type="email"
                placeholder="name@example.com"
                className="py-2"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                required
              />
            </Form.Group>

            {/* Password Field */}
            <Form.Group className="mb-4" controlId="formPassword">
              <Form.Label className="small fw-bold text-uppercase">Password</Form.Label>
              <InputGroup>
                <Form.Control
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                  className="py-2"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  required
                />
                <Button 
                  variant="outline-secondary border-1" 
                  onClick={() => setShowPassword(!showPassword)}
                  // style={{ borderLeft: "none" }}
                >
                  {showPassword ? "👁️" : "👁️‍🗨️"}
                </Button>
              </InputGroup>
            </Form.Group>

            <Button type="submit" variant="primary" className="w-100 py-3 fw-bold" disabled={loading}>
              {loading ? "Signing In..." : "Sign In"}
            </Button>
          </Form>

          <div className="text-center mt-4">
            <p className="mb-2 text-muted small">
              <strong>Employees:</strong> Use credentials provided by your administrator.
            </p>
            <p className="mb-0 text-muted small">
              <strong>Admins:</strong> Contact your system administrator for access.
            </p>
          </div>
        </Card.Body>
      </Card>
    </Container>
  );
};

export default LoginPage;