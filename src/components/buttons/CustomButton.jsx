import React from 'react'
import { Button } from 'react-bootstrap'

function CustomButton({ children, variant, size = 'md', type = 'button', onClick, ...props }) {
  return (
    <Button variant={variant} size={size} type={type} onClick={onClick} {...props}>
      {children}
    </Button>
  );
}

export default CustomButton