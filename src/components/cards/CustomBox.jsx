import React from "react";
import { Card, Col, Row } from "react-bootstrap";

function CustomBox({ label, value, size, icon: Icon, background, iconColor,labelColor,valueColor }) {
  return (
    <Card
      className="stats-card shadow-sm border-0"
      style={{ backgroundColor: background }}
    >
      <Card.Body>
        <Row className="align-items-center py-3">
          <Col xs={4} className="text-center">
            <div className="icon-container">
              {Icon && <Icon size={size} color={iconColor} />}
            </div>
          </Col>

          <Col xs={8}>
            <div className="text-muted fw-bold mb-0" style={{ color: labelColor}}>{label}</div>
            <h2 className="fw-bold mb-0" style={{ color: valueColor}}>
              {value}
            </h2>
          </Col>
        </Row>
      </Card.Body>
      <div className="card-accent-bg"></div>
    </Card>
  );
}

export default CustomBox;
