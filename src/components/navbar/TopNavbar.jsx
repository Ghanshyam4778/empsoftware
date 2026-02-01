import React, { useContext } from "react";
import { Navbar, Nav, Container, Form, FormControl, NavDropdown, Badge } from "react-bootstrap";
import { Bell, Envelope, Search, List } from "react-bootstrap-icons";
import { useNavigate } from "react-router-dom";
import "./TopNavbar.css"; 
import { LogOut } from "lucide-react";
import { NotificationContext } from "../../context/NotificationContext";
import { EmailContext } from "../../context/EmailContext";
import { AuthContext } from "../../context/AuthContext";

const TopNavbar = ({ onToggleSidebar }) => {
  const navigate = useNavigate();
  const { notifications } = useContext(NotificationContext) || { notifications: [] };
  const { emails } = useContext(EmailContext) || { emails: [] };
  const { user, logout } = useContext(AuthContext) || { user: null, logout: () => {} };
  
  // Unread/recent notifications (limit to last 9 for badge display)
  const unreadNotifications = (notifications || []).slice(0, 9).length;
  const emailCount = (emails || []).filter(e => !e.read).length;

  const handleLogout = () => {
    logout();
    navigate('/auth');
  };

  return (
    <Navbar className="top-navbar-custom sticky-top content-wrapper">
      <Container fluid>
        <button 
          className="btn border-0 d-lg-none me-2" 
          onClick={onToggleSidebar}
        >
          <List size={28} />
        </button>

        <Navbar.Toggle aria-controls="navbarScroll" className="border-0 shadow-none" />

        <Navbar.Collapse id="navbarScroll">
          <Form className="d-flex ms-1 me-4 " style={{maxWidth:"800px"}}>
            <div className="input-group navbar-search-group">
              <span className="input-group-text">
                <Search size={16} />
              </span>
              <FormControl
                type="search"
                placeholder="Search records..."
                className="shadow-none"
              />
            </div>
          </Form>

          <Nav className="align-items-center flex-row ms-auto">
            <Nav.Link 
              onClick={(e) => { e.preventDefault(); navigate("/emails"); }}
              className="nav-icon-link"
              style={{ cursor: "pointer" }}
              title="View emails"
            >
              <Envelope size={22} />
              <Badge pill bg="danger" className="notification-badge">{emailCount}</Badge>
            </Nav.Link>

            <Nav.Link 
              onClick={(e) => { e.preventDefault(); navigate("/notifications"); }}
              className="nav-icon-link"
              style={{ cursor: "pointer" }}
              title="View notifications"
            >
              <Bell size={22} />
              <Badge pill bg="warning" text="dark" className="notification-badge">{unreadNotifications || 0}</Badge>
            </Nav.Link>

            <div className="vr mx-3 d-none d-lg-block"></div>

            <NavDropdown
              title={
                <div className="d-inline-flex align-items-center">
                    <div
                        className="rounded-circle me-2 user-avatar d-inline-flex align-items-center justify-content-center bg-primary text-white"
                        style={{ width: 36, height: 36, fontWeight: 700 }}
                      >
                        {user?.name ? user.name.split(' ').map(n=>n[0]).slice(0,2).join('').toUpperCase() : 'U'}
                      </div>
                      <span className="text-dark fw-medium d-none d-sm-inline">{user?.name || "User"}</span>
                </div>
              }
              id="user-dropdown"
              align="end"
            >
                  <NavDropdown.Item onClick={() => navigate('/profile')}>Profile</NavDropdown.Item>
                  <NavDropdown.Divider />
              <NavDropdown.Item onClick={() => navigate('/settings')}>Settings</NavDropdown.Item>
              <NavDropdown.Divider />
              <NavDropdown.Item onClick={handleLogout} className="text-danger">
                <LogOut size={14} className="me-2 d-inline" />
                Logout
              </NavDropdown.Item>
            </NavDropdown>
          </Nav>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
};

export default TopNavbar;