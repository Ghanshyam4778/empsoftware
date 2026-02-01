import React, { useState, useEffect, useMemo } from "react";
import {
  Card,
  Row,
  Col,
  Table,
  Badge,
  Alert,
  Form,
  Button,
  Modal,
  ListGroup,
} from "react-bootstrap";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../../context/hooks"; // Assuming auth context exists
import { useRole } from "../../context/hooks";
import { usePermission } from "../../context/hooks";
import CustomButton from "../../components/buttons/CustomButton";
import {
  Shield,
  Lock,
  Eye,
  EyeOff,
  AlertCircle,
  CheckCircle,
  XCircle,
  User,
  Settings,
  History,
  RefreshCw,
  Search,
  Filter,
  Download,
} from "lucide-react";

function AccessControl() {
  const navigate = useNavigate();
  const location = useLocation();
  
  const { currentUser, isAuthenticated } = useAuth();
  const { roles, showToast } = useRole();
  const { accessLogs, logAccessAttempt } = usePermission();

  const [accessRules, setAccessRules] = useState([]);
  const [filteredRules, setFilteredRules] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedModule, setSelectedModule] = useState("All");
  const [selectedStatus, setSelectedStatus] = useState("All");
  const [showAccessLogs, setShowAccessLogs] = useState(false);
  const [showRuleDetails, setShowRuleDetails] = useState(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [recentBlocks, setRecentBlocks] = useState([]);
  const [lastHealthCheck, setLastHealthCheck] = useState(new Date().toISOString());
  
  const [systemHealth, setSystemHealth] = useState({
    status: "Loading",
    blockedAttempts: 0,
    allowedAccesses: 0,
    blockRate: 0
  });

  // Use logs from context - they're already initialized in PermissionContext
  const actualLogs = accessLogs && accessLogs.length > 0 ? accessLogs : [];

  // Calculate system health using useMemo - only based on actual logs
  const calculatedSystemHealth = useMemo(() => {
    console.log("=== CALCULATING SYSTEM HEALTH ===");
    console.log("Actual logs being used:", actualLogs);
    console.log("Logs length:", actualLogs?.length || 0);

    const logsArray = Array.isArray(actualLogs) ? actualLogs : [];
    const totalAttempts = logsArray.length;
    const blocked = logsArray.filter(log => log?.allowed === false).length;
    const allowed = logsArray.filter(log => log?.allowed === true).length;

    console.log("Total attempts:", totalAttempts);
    console.log("Blocked attempts:", blocked);
    console.log("Allowed accesses:", allowed);

    const blockRate = totalAttempts > 0 ? parseFloat(((blocked / totalAttempts) * 100).toFixed(1)) : 0;
    
    console.log("Block rate:", blockRate);
    
    return {
      status: blocked > 10 ? "Warning" : "Healthy",
      blockedAttempts: blocked,
      allowedAccesses: allowed,
      blockRate: blockRate
    };
  }, [actualLogs]);

  // Update systemHealth state when calculatedSystemHealth changes
  useEffect(() => {
    console.log("Updating systemHealth state:", calculatedSystemHealth);
    setSystemHealth(calculatedSystemHealth);
    setLastHealthCheck(new Date().toISOString());
  }, [calculatedSystemHealth]);

  // Modules in the system
  const modules = useMemo(() => [
    "Dashboard", "Employee Management", "Department Management", 
    "Project Management", "Task Management", "Attendance", 
    "Leave Management", "Payroll", "Reports", "System Settings"
  ], []);

  // Initialize access rules on role or module changes
  useEffect(() => {
    // This would typically come from API
    console.log("=== LOADING ACCESS RULES ===");
    console.log("All roles available:", roles);
    console.log("Admin role permissions:", roles.find(r => r.roleId === "ROLE001")?.permissions);
    console.log("Manager role permissions:", roles.find(r => r.roleId === "ROLE002")?.permissions);
    console.log("Employee role permissions:", roles.find(r => r.roleId === "ROLE003")?.permissions);
    
    const rules = roles.flatMap(role => {
      const rolePerms = role.permissions || [];
      console.log(`Building rules for role ${role.roleName}:`, rolePerms);
      return modules.map(module => {
        const modulePerms = rolePerms.filter(p =>
          p.toLowerCase().includes(module.toLowerCase().split(' ')[0])
        );
        return {
          id: `${role.roleId}-${module}`,
          roleId: role.roleId,
          roleName: role.roleName,
          module: module,
          permissions: rolePerms,
          accessLevel: modulePerms.length >= 3 ? "Full Access" : (modulePerms.length >= 1 ? "Limited Access" : "No Access"),
          lastUpdated: new Date().toISOString(),
          isActive: true
        };
      });
    });
    
    console.log("Access rules created:", rules);
    // eslint-disable react-hooks/rules-of-hooks
    setAccessRules(rules);
    setFilteredRules(rules);
  }, [roles, modules]);

  // Update recent blocks when access logs change
  useEffect(() => {
    const logsArray = Array.isArray(actualLogs) ? actualLogs : [];
    const recent = logsArray
      .filter(log => log?.allowed === false && log?.timestamp && new Date(log.timestamp) > new Date(Date.now() - 24 * 60 * 60 * 1000))
      .slice(0, 10);
    setRecentBlocks(recent);
  }, [actualLogs]);

  // Log access for current page
  useEffect(() => {
    if (isAuthenticated && currentUser) {
      logAccessAttempt(currentUser.roleId, location.pathname, "VIEW", true, currentUser.name || currentUser.email);
    }
  }, [location.pathname, currentUser, isAuthenticated, logAccessAttempt]);

  // Filter rules based on search and filters
  useEffect(() => {
    let filtered = accessRules;
    
    if (searchTerm) {
      filtered = filtered.filter(rule =>
        rule.roleName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        rule.module.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    
    if (selectedModule !== "All") {
      filtered = filtered.filter(rule => rule.module === selectedModule);
    }
    
    if (selectedStatus !== "All") {
      filtered = filtered.filter(rule => {
        if (selectedStatus === "Full Access") return rule.accessLevel === "Full Access";
        if (selectedStatus === "Limited Access") return rule.accessLevel === "Limited Access";
        if (selectedStatus === "No Access") return rule.accessLevel === "No Access";
        return true;
      });
    }
    
    // eslint-disable react-hooks/rules-of-hooks
    setFilteredRules(filtered);
  }, [searchTerm, selectedModule, selectedStatus, accessRules]);

  const handleCheckAccess = (roleId, path) => {
    console.log("=== TEST BUTTON CLICKED ===");
    console.log("RoleId:", roleId);
    console.log("Path:", path);
    console.log("All roles:", roles);
    
    const role = roles.find(r => r.roleId === roleId);
    console.log("Found role:", role);
    
    if (!role) {
      const message = "Role not found: " + roleId;
      alert(message);
      showToast(message, "danger");
      try { window.dispatchEvent(new CustomEvent('app:addNotification',{ detail: { title: 'Access Control', body: message, type: 'danger' } })); } catch(e){console.error(e)}
      return false;
    }
    
    const permissions = role.permissions || [];
    console.log("Role permissions array:", permissions);
    console.log("Permissions type:", typeof permissions);
    console.log("Permissions length:", permissions.length);
    
    // Check for dashboard_view permission
    const hasDashboardAccess = permissions.includes("dashboard_view");
    console.log("Has dashboard_view permission:", hasDashboardAccess);
    
    const message = `${role.roleName} ${hasDashboardAccess ? 'HAS' : 'DOES NOT HAVE'} access to Dashboard`;
    console.log("Final message:", message);
    
    showToast(message, hasDashboardAccess ? "success" : "danger");
    try { window.dispatchEvent(new CustomEvent('app:addNotification',{ detail: { title: 'Access Control', body: message, type: hasDashboardAccess ? 'success' : 'danger' } })); } catch(e){console.error(e)}
    alert(message);
    
    return hasDashboardAccess;
  };

  const handleRefresh = () => {
    setIsRefreshing(true);
    // Refresh the access logs by re-reading from context
    setTimeout(() => {
      setIsRefreshing(false);
      showToast("Access rules refreshed", "info");
      try { window.dispatchEvent(new CustomEvent('app:addNotification',{ detail: { title: 'Access Control', body: 'Access rules refreshed', type: 'info' } })); } catch(e){console.error(e)}
    }, 1000);
  };

  const handleExportRules = () => {
    const csvContent = [
      ["Role", "Module", "Access Level", "Permissions", "Last Updated"],
      ...filteredRules.map(rule => [
        rule.roleName,
        rule.module,
        rule.accessLevel,
        rule.permissions.join("; "),
        new Date(rule.lastUpdated).toLocaleDateString()
      ])
    ].map(row => row.join(",")).join("\n");

    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `access_rules_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    
    showToast("Access rules exported successfully", "success");
    try { window.dispatchEvent(new CustomEvent('app:addNotification',{ detail: { title: 'Access Control', body: 'Access rules exported successfully', type: 'success' } })); } catch(e){console.error(e)}
  };

  const getAccessBadge = (level) => {
    const variants = {
      "Full Access": "success",
      "Limited Access": "warning",
      "No Access": "danger"
    };
    return <Badge bg={variants[level] || "secondary"}>{level}</Badge>;
  };

  const getHealthBadge = () => {
    const variants = {
      Healthy: "success",
      Warning: "warning",
      Critical: "danger"
    };
    return <Badge bg={variants[systemHealth.status]}>{systemHealth.status}</Badge>;
  };

  return (
    <div style={{ padding: "20px", backgroundColor: "#f8f9fa", minHeight: "100vh" }}>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="text-primary fw-bold">
            <Shield className="me-2" /> Access Control System
          </h2>
          <p className="text-muted mb-0">
            Monitor and control system access permissions
          </p>
        </div>
        <div className="d-flex gap-2">
          <CustomButton
            variant="outline-primary"
            onClick={() => setShowAccessLogs(true)}
          >
            <History className="me-2" size={18} />
            View Logs
          </CustomButton>
          <CustomButton
            variant="outline-success"
            onClick={handleExportRules}
          >
            <Download className="me-2" size={18} />
            Export
          </CustomButton>
          <CustomButton
            variant="primary"
            onClick={handleRefresh}
            disabled={isRefreshing}
          >
            {isRefreshing ? (
              <>
                <RefreshCw className="me-2 spinner" size={18} />
                Refreshing...
              </>
            ) : (
              <>
                <RefreshCw className="me-2" size={18} />
                Refresh
              </>
            )}
          </CustomButton>
        </div>
      </div>

      {/* System Health Dashboard */}
      <Row className="mb-4">
        <Col md={3}>
          <Card className="shadow-sm border-0 h-100">
            <Card.Body className="text-center">
              <div className="d-flex align-items-center justify-content-center mb-3">
                <Shield size={32} className="text-primary" />
              </div>
              <h5 className="fw-bold">System Health</h5>
              <div className="mb-3">{getHealthBadge()}</div>
              <div className="text-muted small">
                Last checked: {new Date(lastHealthCheck).toLocaleTimeString()}
              </div>
            </Card.Body>
          </Card>
        </Col>
        
        <Col md={3}>
          <Card className="shadow-sm border-0 h-100">
            <Card.Body className="text-center">
              <div className="d-flex align-items-center justify-content-center mb-3">
                <CheckCircle size={32} className="text-success" />
              </div>
              <h2 className="fw-bold text-success">{systemHealth.allowedAccesses.toLocaleString()}</h2>
              <p className="text-muted mb-0">Allowed Accesses</p>
            </Card.Body>
          </Card>
        </Col>
        
        <Col md={3}>
          <Card className="shadow-sm border-0 h-100">
            <Card.Body className="text-center">
              <div className="d-flex align-items-center justify-content-center mb-3">
                <XCircle size={32} className="text-danger" />
              </div>
              <h2 className="fw-bold text-danger">{systemHealth.blockedAttempts.toLocaleString()}</h2>
              <p className="text-muted mb-0">Blocked Attempts</p>
            </Card.Body>
          </Card>
        </Col>
        
        <Col md={3}>
          <Card className="shadow-sm border-0 h-100">
            <Card.Body className="text-center">
              <div className="d-flex align-items-center justify-content-center mb-3">
                <AlertCircle size={32} className="text-warning" />
              </div>
              <h2 className="fw-bold">{systemHealth.blockRate}%</h2>
              <p className="text-muted mb-0">Block Rate</p>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Filters */}
      <Card className="shadow-sm border-0 mb-4">
        <Card.Body>
          <Row className="g-3">
            <Col md={4}>
              <Form.Group>
                <Form.Label>Search Rules</Form.Label>
                <div className="d-flex gap-2">
                  <Form.Control
                    placeholder="Search by role or module..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
              </Form.Group>
            </Col>
            <Col md={3}>
              <Form.Group>
                <Form.Label>Module</Form.Label>
                <Form.Select
                  value={selectedModule}
                  onChange={(e) => setSelectedModule(e.target.value)}
                >
                  <option value="All">All Modules</option>
                  {modules.map(module => (
                    <option key={module} value={module}>{module}</option>
                  ))}
                </Form.Select>
              </Form.Group>
            </Col>
            <Col md={3}>
              <Form.Group>
                <Form.Label>Access Level</Form.Label>
                <Form.Select
                  value={selectedStatus}
                  onChange={(e) => setSelectedStatus(e.target.value)}
                >
                  <option value="All">All Levels</option>
                  <option value="Full Access">Full Access</option>
                  <option value="Limited Access">Limited Access</option>
                  <option value="No Access">No Access</option>
                </Form.Select>
              </Form.Group>
            </Col>
            <Col md={2} className="d-flex align-items-end">
              <CustomButton
                variant="outline-secondary"
                onClick={() => {
                  setSearchTerm("");
                  setSelectedModule("All");
                  setSelectedStatus("All");
                }}
                className="w-100"
              >
                Clear Filters
              </CustomButton>
            </Col>
          </Row>
        </Card.Body>
      </Card>

      {/* Recent Blocked Attempts */}
      {recentBlocks.length > 0 && (
        <Card className="shadow-sm border-0 mb-4 border-danger border-2">
          <Card.Header className="bg-danger bg-opacity-10 text-danger py-3">
            <div className="d-flex justify-content-between align-items-center">
              <h6 className="mb-0 fw-semibold">
                <AlertCircle className="me-2" /> Recent Blocked Access Attempts
              </h6>
              <Badge bg="danger">{recentBlocks.length} in last 24h</Badge>
            </div>
          </Card.Header>
          <Card.Body className="p-0">
            <Table hover className="mb-0">
              <thead className="bg-light">
                <tr>
                  <th>Time</th>
                  <th>User/Role</th>
                  <th>Attempted Action</th>
                  <th>Path</th>
                  <th>Reason</th>
                </tr>
              </thead>
              <tbody>
                {recentBlocks.slice(0, 5).map((block, index) => (
                  <tr key={index} className="border-bottom">
                    <td className="small">{new Date(block.timestamp).toLocaleTimeString()}</td>
                    <td>
                      <div className="fw-medium">{block.userName || "Unknown"}</div>
                      <div className="text-muted small">{block.roleId}</div>
                    </td>
                    <td>{block.action}</td>
                    <td className="small text-truncate" style={{ maxWidth: "200px" }}>
                      {block.path}
                    </td>
                    <td>
                      <Badge bg="danger" className="fw-normal">
                        {block.reason || "Insufficient permissions"}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </Card.Body>
        </Card>
      )}

      {/* Access Rules Table */}
      <Card className="shadow-sm border-0">
        <Card.Header className="bg-white py-3">
          <div className="d-flex justify-content-between align-items-center">
            <h5 className="text-primary mb-0">📋 Access Control Rules</h5>
            <div className="text-muted small">
              Showing {filteredRules.length} of {accessRules.length} rules
            </div>
          </div>
        </Card.Header>
        <Card.Body className="p-0">
          <div className="table-responsive">
            <Table hover className="mb-0">
              <thead className="bg-light">
                <tr>
                  <th>Role</th>
                  <th>Module</th>
                  <th>Access Level</th>
                  <th>Permissions Count</th>
                  <th>Last Updated</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredRules.map((rule) => (
                  <tr key={rule.id} className={!rule.isActive ? "table-secondary" : ""}>
                    <td>
                      <div className="d-flex align-items-center">
                        <User className="me-2 text-primary" size={18} />
                        <div>
                          <div className="fw-medium">{rule.roleName}</div>
                          <div className="text-muted small">{rule.roleId}</div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <div className="fw-medium">{rule.module}</div>
                    </td>
                    <td>{getAccessBadge(rule.accessLevel)}</td>
                    <td>
                      <Badge bg="info" className="fw-normal">
                        {rule.permissions.length} permissions
                      </Badge>
                    </td>
                    <td className="small">
                      {new Date(rule.lastUpdated).toLocaleDateString()}
                      <div className="text-muted">
                        {new Date(rule.lastUpdated).toLocaleTimeString()}
                      </div>
                    </td>
                    <td>
                      <div className="d-flex gap-1">
                        <CustomButton
                          variant="outline-primary"
                          size="sm"
                          onClick={() => setShowRuleDetails(rule)}
                          title="View Details"
                        >
                          <Eye size={14} />
                        </CustomButton>
                        <CustomButton
                          variant="outline-warning"
                          size="sm"
                          onClick={() => {
                            sessionStorage.setItem("selectedRoleId", rule.roleId);
                            navigate("/roles/assign-permissions");
                          }}
                          title="Edit Permissions"
                        >
                          <Settings size={14} />
                        </CustomButton>
                        <CustomButton
                          variant="outline-info"
                          size="sm"
                          onClick={() => handleCheckAccess(rule.roleId, "/dashboard")}
                          title="Test Dashboard Access"
                        >
                          Test
                        </CustomButton>
                      </div>
                    </td>
                  </tr>
                ))}
                
                {filteredRules.length === 0 && (
                  <tr>
                    <td colSpan="6" className="text-center py-5">
                      <div className="text-muted">
                        <Shield size={48} className="mb-3" />
                        <h5>No access rules found</h5>
                        <p>Try adjusting your filters or create new roles</p>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </Table>
          </div>
        </Card.Body>
      </Card>

      {/* Rule Details Modal */}
      <Modal show={showRuleDetails} onHide={() => setShowRuleDetails(null)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title className="text-primary">
            <Shield className="me-2" size={24} />
            Access Rule Details
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {showRuleDetails && (
            <div>
              <Alert variant="info" className="mb-4">
                <div className="d-flex">
                  <User className="me-3 mt-1" size={24} />
                  <div>
                    <h6 className="fw-semibold">{showRuleDetails.roleName}</h6>
                    <div className="small">
                      Module: {showRuleDetails.module} | Access Level: {showRuleDetails.accessLevel}
                    </div>
                  </div>
                </div>
              </Alert>

              <Row className="mb-4">
                <Col md={6}>
                  <h6 className="fw-semibold">Rule Information</h6>
                  <ListGroup variant="flush">
                    <ListGroup.Item>
                      <strong>Rule ID:</strong> {showRuleDetails.id}
                    </ListGroup.Item>
                    <ListGroup.Item>
                      <strong>Role ID:</strong> {showRuleDetails.roleId}
                    </ListGroup.Item>
                    <ListGroup.Item>
                      <strong>Module:</strong> {showRuleDetails.module}
                    </ListGroup.Item>
                    <ListGroup.Item>
                      <strong>Access Level:</strong> {getAccessBadge(showRuleDetails.accessLevel)}
                    </ListGroup.Item>
                    <ListGroup.Item>
                      <strong>Last Updated:</strong> {new Date(showRuleDetails.lastUpdated).toLocaleString()}
                    </ListGroup.Item>
                    <ListGroup.Item>
                      <strong>Status:</strong>{" "}
                      <Badge bg={showRuleDetails.isActive ? "success" : "secondary"}>
                        {showRuleDetails.isActive ? "Active" : "Inactive"}
                      </Badge>
                    </ListGroup.Item>
                  </ListGroup>
                </Col>
                <Col md={6}>
                  <h6 className="fw-semibold">Assigned Permissions</h6>
                  {showRuleDetails.permissions.length > 0 ? (
                    <div className="border rounded p-3" style={{ maxHeight: "300px", overflowY: "auto" }}>
                      {showRuleDetails.permissions.map((perm, index) => (
                        <div key={index} className="mb-2 d-flex align-items-center">
                          <CheckCircle size={16} className="text-success me-2" />
                          <span>{perm}</span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <Alert variant="light" className="text-center py-4">
                      <Lock size={32} className="text-muted mb-2" />
                      <p className="mb-0">No specific permissions assigned</p>
                    </Alert>
                  )}
                </Col>
              </Row>

              <Alert variant="warning">
                <strong>Note:</strong> This rule controls access to the {showRuleDetails.module} module.
                Users with the {showRuleDetails.roleName} role will have {showRuleDetails.accessLevel.toLowerCase()} to this module.
              </Alert>
            </div>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowRuleDetails(null)}>
            Close
          </Button>
          <Button 
            variant="primary" 
            onClick={() => {
              sessionStorage.setItem("selectedRoleId", showRuleDetails.roleId);
              navigate("/roles/assign-permissions");
              setShowRuleDetails(null);
            }}
          >
            Edit Permissions
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Access Logs Modal */}
      <Modal show={showAccessLogs} onHide={() => setShowAccessLogs(false)} size="xl">
        <Modal.Header closeButton>
          <Modal.Title className="text-primary">
            <History className="me-2" size={24} />
            Access Logs
          </Modal.Title>
        </Modal.Header>
        <Modal.Body style={{ maxHeight: "70vh", overflowY: "auto" }}>
          <div className="table-responsive">
            <Table hover>
              <thead>
                <tr>
                  <th>Timestamp</th>
                  <th>User</th>
                  <th>Role</th>
                  <th>Path</th>
                  <th>Action</th>
                  <th>IP Address</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {accessLogs.slice(0, 50).map((log, index) => (
                  <tr key={index} className={log.allowed ? "" : "table-danger"}>
                    <td className="small">{new Date(log.timestamp).toLocaleString()}</td>
                    <td>{log.userName || "System"}</td>
                    <td>{log.roleId}</td>
                    <td className="small text-truncate" style={{ maxWidth: "200px" }}>
                      {log.path}
                    </td>
                    <td>
                      <Badge bg="info" className="fw-normal">
                        {log.action}
                      </Badge>
                    </td>
                    <td className="small">{log.ipAddress || "N/A"}</td>
                    <td>
                      {log.allowed ? (
                        <Badge bg="success">Allowed</Badge>
                      ) : (
                        <Badge bg="danger">Blocked</Badge>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </div>
          
          {accessLogs.length === 0 && (
            <Alert variant="light" className="text-center py-5">
              <History size={48} className="text-muted mb-3" />
              <h5>No access logs found</h5>
              <p className="text-muted">Access logs will appear here as users interact with the system</p>
            </Alert>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowAccessLogs(false)}>
            Close
          </Button>
          <Button 
            variant="outline-primary"
            onClick={() => {
              // Export logs functionality
              const csvContent = [
                ["Timestamp", "User", "Role", "Path", "Action", "IP Address", "Status"],
                ...accessLogs.map(log => [
                  new Date(log.timestamp).toISOString(),
                  log.userName,
                  log.roleId,
                  log.path,
                  log.action,
                  log.ipAddress,
                  log.allowed ? "Allowed" : "Blocked"
                ])
              ].map(row => row.join(",")).join("\n");

              const blob = new Blob([csvContent], { type: "text/csv" });
              const url = window.URL.createObjectURL(blob);
              const a = document.createElement("a");
              a.href = url;
              a.download = `access_logs_${new Date().toISOString().split('T')[0]}.csv`;
              a.click();
              
              showToast("Access logs exported", "success");
            }}
          >
            Export Logs
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
}

export default AccessControl;