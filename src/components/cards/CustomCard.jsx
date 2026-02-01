import React from 'react';
import { Card } from 'react-bootstrap';

function CustomCard({ title, subtitle, content, links }) {
  return (
    <Card style={{ width: '18rem' }} className="shadow-sm">
      <Card.Body>
        <Card.Title>{title}</Card.Title>
        <Card.Subtitle className="mb-2 text-muted">{subtitle}</Card.Subtitle>
        <Card.Text>{content}</Card.Text>
        
        {links.map((link, index) => (
          <Card.Link key={index} href={link.url}>
            {link.text}
          </Card.Link>
        ))}
      </Card.Body>
    </Card>
  );
}

export default CustomCard;