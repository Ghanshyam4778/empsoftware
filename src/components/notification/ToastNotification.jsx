import { Toast, ToastContainer } from "react-bootstrap";
import {
  CheckCircleFill,
  XCircleFill,
  InfoCircleFill,
  ExclamationTriangleFill,
} from "react-bootstrap-icons";

const iconMap = {
  success: <CheckCircleFill size={22} />,
  danger: <XCircleFill size={22} />,
  info: <InfoCircleFill size={22} />,
  warning: <ExclamationTriangleFill size={22} />,
  primary: <InfoCircleFill size={22} />,
};

const gradientMap = {
  success: "linear-gradient(135deg, #28a745, #5dd39e)",
  danger: "linear-gradient(135deg, #dc3545, #ff6b6b)",
  info: "linear-gradient(135deg, #0dcaf0, #66e3ff)",
  warning: "linear-gradient(135deg, #ffc107, #ffe066)",
  primary: "linear-gradient(135deg, #0d6efd, #5c9dff)",
};

function ToastNotification({
  show,
  onClose,
  message,
  variant = "primary",
}) {
  return (
    <ToastContainer position="top-end" className="p-3">
      <Toast
        show={show}
        onClose={onClose}
        delay={3000}
        autohide
        style={{
          minWidth: "320px",
          borderRadius: "14px",
          border: "none",
          boxShadow: "0 8px 20px rgba(0,0,0,0.2)",
          background: gradientMap[variant],
          color: "#fff",
        }}
      >
        <Toast.Body className="d-flex align-items-center gap-3">
          <div
            style={{
              background: "rgba(255,255,255,0.2)",
              borderRadius: "50%",
              padding: "8px",
            }}
          >
            {iconMap[variant]}
          </div>

          <div className="flex-grow-1">
            <div style={{ fontSize: "0.9rem", opacity: 0.95 }}>
              {message}
            </div>
          </div>

          <span
            onClick={onClose}
            style={{
              cursor: "pointer",
              fontSize: "18px",
              lineHeight: "1",
              opacity: 0.8,
            }}
          >
            ✕
          </span>
        </Toast.Body>
      </Toast>
    </ToastContainer>
  );
}

export default ToastNotification;
