import React, { useContext } from 'react';
import { Container, Card, ListGroup, Badge, Button, Row, Col } from 'react-bootstrap';
import CustomButton from '../../components/buttons/CustomButton';
import { NotificationContext } from '../../context/NotificationContext';

function Notification() {
  const { notifications, markRead, removeNotification, markAllRead } = useContext(NotificationContext);

  return (
    <Container className="py-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2 className="mb-0">Notifications</h2>
        <div>
          <CustomButton variant="outline-secondary" size="sm" onClick={markAllRead} className="me-2">Mark all as read</CustomButton>
          <CustomButton variant="primary" size="sm" onClick={() => window.location.reload()}>Refresh</CustomButton>
        </div>
      </div>

      <Card className="shadow-sm">
        <ListGroup variant="flush">
          {notifications.length === 0 && (
            <ListGroup.Item className="p-4 text-center text-muted">No notifications</ListGroup.Item>
          )}

          {notifications.map((n) => (
            <ListGroup.Item key={n.id} className={`p-3 ${n.read ? 'bg-light' : ''}`}>
              <Row className="align-items-start">
                <Col xs={9}>
                  <div className="fw-bold">{n.title} <Badge bg={n.type} className="ms-2">{n.read ? 'Read' : 'New'}</Badge></div>
                  <small className="text-muted">{n.body}</small>
                </Col>
                <Col xs={3} className="text-end">
                  <div className="text-muted small mb-2">{new Date(n.time).toLocaleString()}</div>
                  <Button size="sm" variant="outline-success" className="me-2" onClick={() => markRead(n.id)}>Mark read</Button>
                  <Button size="sm" variant="outline-danger" onClick={() => removeNotification(n.id)}>Delete</Button>
                </Col>
              </Row>
            </ListGroup.Item>
          ))}
        </ListGroup>
      </Card>
    </Container>
  );
}

export default Notification;