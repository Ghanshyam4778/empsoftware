import React, { useContext, useState } from 'react';
import { Container, Card, ListGroup, Badge, Button, Row, Col, Modal, Form } from 'react-bootstrap';
import CustomButton from '../../components/buttons/CustomButton';
import { EmailContext } from '../../context/EmailContext';
import { Send } from 'lucide-react';

function Email() {
  const { emails, markRead, removeEmail, markAllRead } = useContext(EmailContext);
  const [showSendModal, setShowSendModal] = useState(false);
  const [sendForm, setSendForm] = useState({ to: '', subject: '', body: '' });
  const [sendLoading, setSendLoading] = useState(false);

  const unreadCount = (emails || []).filter((e) => !e.read).length;

  const handleSendEmail = async (e) => {
    e.preventDefault();
    if (!sendForm.to || !sendForm.subject || !sendForm.body) {
      alert('Please fill all fields');
      return;
    }

    setSendLoading(true);
    try {
      // Dispatch event to send email
      window.dispatchEvent(new CustomEvent('app:addEmail', {
        detail: {
          from: 'you@company.com',
          subject: `RE: ${sendForm.subject}`,
          body: `Your message: "${sendForm.body}" was sent to ${sendForm.to}`,
          type: 'success'
        }
      }));

      alert('Email sent successfully!');
      setSendForm({ to: '', subject: '', body: '' });
      setShowSendModal(false);
    } catch (error) {
      console.error('Error sending email:', error);
      alert('Failed to send email');
    } finally {
      setSendLoading(false);
    }
  };

  return (
    <Container className="py-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="mb-0">Emails</h2>
          {unreadCount > 0 && <small className="text-muted">({unreadCount} unread)</small>}
        </div>
        <div>
          <CustomButton variant="success" size="sm" onClick={() => setShowSendModal(true)} className="me-2">
            <Send size={16} className="me-2 d-inline" />
            Send Email
          </CustomButton>
          <CustomButton variant="outline-secondary" size="sm" onClick={markAllRead} className="me-2">Mark all as read</CustomButton>
          <CustomButton variant="primary" size="sm" onClick={() => window.location.reload()}>Refresh</CustomButton>
        </div>
      </div>

      <Card className="shadow-sm mb-4">
        <ListGroup variant="flush">
          {(!emails || emails.length === 0) && (
            <ListGroup.Item className="p-4 text-center text-muted">No emails yet. Start by sending one!</ListGroup.Item>
          )}

          {(emails || []).map((email) => (
            <ListGroup.Item key={email.id} className={`p-3 ${email.read ? 'bg-light' : 'bg-white border-start border-4 border-primary'}`}>
              <Row className="align-items-start">
                <Col xs={9}>
                  <div className="fw-bold">{email.subject || 'No Subject'} <Badge bg={email.type} className="ms-2">{email.read ? 'Read' : 'Unread'}</Badge></div>
                  <small className="text-muted d-block">From: {email.from || 'unknown'}</small>
                  <small className="text-muted">{email.body || 'No content'}</small>
                </Col>
                <Col xs={3} className="text-end">
                  <div className="text-muted small mb-2">{email.time ? new Date(email.time).toLocaleString() : 'Unknown'}</div>
                  <Button size="sm" variant="outline-success" className="me-2" onClick={() => markRead(email.id)} disabled={email.read}>Mark read</Button>
                  <Button size="sm" variant="outline-danger" onClick={() => removeEmail(email.id)}>Delete</Button>
                </Col>
              </Row>
            </ListGroup.Item>
          ))}
        </ListGroup>
      </Card>

      {/* Send Email Modal */}
      <Modal show={showSendModal} onHide={() => setShowSendModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>Send Email</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form onSubmit={handleSendEmail}>
            <Form.Group className="mb-3">
              <Form.Label>To:</Form.Label>
              <Form.Control
                type="email"
                placeholder="recipient@company.com"
                value={sendForm.to}
                onChange={(e) => setSendForm({ ...sendForm, to: e.target.value })}
                required
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Subject:</Form.Label>
              <Form.Control
                type="text"
                placeholder="Email subject"
                value={sendForm.subject}
                onChange={(e) => setSendForm({ ...sendForm, subject: e.target.value })}
                required
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Message:</Form.Label>
              <Form.Control
                as="textarea"
                rows={5}
                placeholder="Type your message here..."
                value={sendForm.body}
                onChange={(e) => setSendForm({ ...sendForm, body: e.target.value })}
                required
              />
            </Form.Group>
            <div className="d-flex gap-2">
              <Button variant="primary" type="submit" disabled={sendLoading}>
                {sendLoading ? 'Sending...' : 'Send Email'}
              </Button>
              <Button variant="outline-secondary" onClick={() => setShowSendModal(false)}>
                Cancel
              </Button>
            </div>
          </Form>
        </Modal.Body>
      </Modal>
    </Container>
  );
}

export default Email;
