import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';

// Import Bootstrap CSS
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap/dist/js/bootstrap.bundle.min';

// Import providers
import EmployeeProvider from './context/employeeContext';
import DepartmentProvider from './context/DepartmentContext';
import { RoleProvider } from './context/RoleContext';
import { PermissionProvider } from './context/PermissionContext';
import { AuthProvider } from './context/auth';
import ProjectProvider from './context/ProjectContext';
import TaskProvider from './context/TaskContext';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <AuthProvider>
      <EmployeeProvider>
        <DepartmentProvider>
          <RoleProvider>
            <PermissionProvider>
              <ProjectProvider>
                <TaskProvider>
                  <App />
                </TaskProvider>
              </ProjectProvider>
            </PermissionProvider>
          </RoleProvider>
        </DepartmentProvider>
      </EmployeeProvider>
    </AuthProvider>
  </React.StrictMode>
);