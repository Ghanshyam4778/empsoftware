import React, { useState } from "react";
import { Container, Card, Form, Button, InputGroup, Row, Col } from "react-bootstrap";
import "./singUp.css";

const SignupPage = ({ onSwitch, onLogin }) => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    role: "admin",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const roleIcons = {
    admin: "👑",
    employee: "👨‍💼",
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.name || !formData.email || !formData.password || !formData.confirmPassword) {
      alert("Please fill in all fields");
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      alert("Passwords do not match");
      return;
    }

    if (formData.password.length < 6) {
      alert("Password must be at least 6 characters");
      return;
    }

    setLoading(true);
    try {
      // Simulate account creation (can be replaced with actual API call)
      setTimeout(() => {
        onLogin(formData.name, formData.email, formData.password, formData.role);
        setLoading(false);
      }, 500);
    } catch (error) {
      alert("Signup failed. Please try again.");
      setLoading(false);
      console.error("Signup Error:", error);
    }
  };

  return (
    <Container fluid className="signup-container d-flex align-items-center justify-content-center">
      {/* Decorative Background Shapes */}
      <div className="bg-shapes">
        <div className="bg-shape-1"></div>
        <div className="bg-shape-2"></div>
        <div className="bg-shape-3"></div>
      </div>

      <Card className="border-0 shadow-lg signup-card" style={{ maxWidth: "500px", width: "100%", zIndex: 1 }}>
        <Card.Body className="p-5">
            <div className="text-center mb-4">
            <div
              className="d-inline-flex align-items-center justify-content-center rounded-circle bg-success bg-gradient text-white mb-3"
              style={{ width: "60px", height: "60px", fontSize: "30px" }}
            >
              {roleIcons[formData.role]}
            </div>
            <h2 className="fw-bold text-dark">EMS Software — Create Account</h2>
            <p className="text-muted">Join EMS Software</p>
          </div>

          <Form onSubmit={handleSubmit}>
            {/* Full Name */}
            <Form.Group className="mb-3" controlId="signupName">
              <Form.Label className="small fw-bold text-uppercase">Full Name</Form.Label>
              <Form.Control
                type="text"
                placeholder="Enter your full name"
                className="py-2"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
              />
            </Form.Group>

            {/* Role Selection */}
            <Form.Group className="mb-3" controlId="signupRole">
              <Form.Label className="small fw-bold text-uppercase">Register As</Form.Label>
              <Form.Select
                className="py-2"
                value={formData.role}
                onChange={(e) => setFormData({ ...formData, role: e.target.value })}
              >
                <option value="admin">Admin</option>
                <option value="employee">Employee</option>
              </Form.Select>
            </Form.Group>

            {/* Email Address */}
            <Form.Group className="mb-3" controlId="signupEmail">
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

            {/* Password with Toggle */}
            <Form.Group className="mb-3" controlId="signupPassword">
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
                  variant="outline-secondary" 
                  onClick={() => setShowPassword(!showPassword)}
                  style={{ borderLeft: "none" }}
                >
                  {showPassword ? "👁️" : "👁️‍🗨️"}
                </Button>
              </InputGroup>
            </Form.Group>

            {/* Confirm Password */}
            <Form.Group className="mb-4" controlId="signupConfirmPassword">
              <Form.Label className="small fw-bold text-uppercase">Confirm Password</Form.Label>
              <InputGroup>
                <Form.Control
                  type={showConfirmPassword ? "text" : "password"}
                  placeholder="••••••••"
                  className="py-2"
                  value={formData.confirmPassword}
                  onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                  required
                />
                <Button 
                  variant="outline-secondary" 
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  style={{ borderLeft: "none" }}
                >
                  {showConfirmPassword ? "👁️" : "👁️‍🗨️"}
                </Button>
              </InputGroup>
            </Form.Group>

            <Button variant="success" type="submit" className="w-100 py-3 fw-bold" disabled={loading}>
              {loading ? "Creating Account..." : "Register & Go to Dashboard"}
            </Button>
          </Form>

          <div className="text-center mt-4">
            <p className="mb-0 text-muted small">
              Already have an account?
              <Button variant="link" className="p-0 ms-1 fw-bold text-decoration-none" onClick={onSwitch}>
                Sign In
              </Button>
            </p>
          </div>
        </Card.Body>
      </Card>
    </Container>
  );
};

export default SignupPage;