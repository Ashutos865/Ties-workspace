// client/src/App.tsx

import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';

import LoginPage from './pages/Login';
import DashboardPage from './pages/DashboardPage';
import { useAuthStore } from './store/auth.store';
import SharedLayout from './components/layout/SharedLayout';
import EmployeesPage from './pages/Employees';
import TasksPage from './pages/Tasks';
import EmployeeTaskView from './pages/EmployeeTaskView';
import ProfilePage from './pages/ProfilePage';
import RecruitmentPage from './pages/RecruitmentPage';
import JobDetailPage from './pages/JobDetailPage';
import ApplicationPage from './pages/ApplicationPage';
import SubmitLeavePage from './pages/SubmitLeavePage';
import LeaveManagementPage from './pages/LeaveManagementPage'; 
import CreateWorkspacePage from './pages/CreateWorkspacePage';
import WorkspacesListPage from './pages/WorkspacesListPage';
import WorkspaceDetailPage from './pages/WorkspaceDetailPage';
import MyWorkspacesPage from './pages/MyWorkspacesPage';
// --- 1. IMPORT THE NEW MANAGER DASHBOARD PAGE ---
import ManagerDashboardPage from './pages/ManagerDashboardPage';

// This component checks if the user is logged in.
const ProtectedLayout = () => {
  const token = useAuthStore((state) => state.token);
  return token ? <SharedLayout /> : <Navigate to="/login" replace />;
};

// This component protects routes for Admins AND Managers.
const AdminManagerRoute = ({ children }: { children: React.ReactNode }) => {
  const { user } = useAuthStore();
  if (!user) return <div>Loading...</div>;
  const isAuthorized = user.role === 'ADMIN' || user.role === 'MANAGER';
  return isAuthorized ? <>{children}</> : <Navigate to="/" replace />;
};

// --- 2. CREATE A DEDICATED ROUTE GUARD FOR MANAGERS ONLY ---
const ManagerRoute = ({ children }: { children: React.ReactNode }) => {
    const { user } = useAuthStore();
    if (!user) return <div>Loading...</div>;
    const isAuthorized = user.role === 'MANAGER';
    return isAuthorized ? <>{children}</> : <Navigate to="/" replace />;
};

export default function App() {
  const hasHydrated = useAuthStore((state) => state._hasHydrated);
  if (!hasHydrated) return <div>Loading...</div>;

  return (
    <BrowserRouter>
      <Toaster position="top-right" />
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/apply/:jobSlug" element={<ApplicationPage />} />

        <Route path="/" element={<ProtectedLayout />}>
          
          {/* Routes for ALL logged-in users */}
          <Route index element={<DashboardPage />} />
          <Route path="tasks" element={<TasksPage />} />
          <Route path="profile" element={<ProfilePage />} />
          <Route path="submit-leave" element={<SubmitLeavePage />} />
          <Route path="my-workspaces" element={<MyWorkspacesPage />} />
          <Route path="workspaces/:workspaceId" element={<WorkspaceDetailPage />} />

          {/* --- 3. ADD THE NEW MANAGER-ONLY ROUTE --- */}
          <Route 
            path="manager-dashboard"
            element={<ManagerRoute><ManagerDashboardPage /></ManagerRoute>}
          />

          {/* Routes for Admins and Managers */}
          <Route path="employees" element={<AdminManagerRoute><EmployeesPage /></AdminManagerRoute>} />
          <Route path="employees/view/:employeeId" element={<AdminManagerRoute><EmployeeTaskView /></AdminManagerRoute>} />
          <Route path="recruitment" element={<AdminManagerRoute><RecruitmentPage /></AdminManagerRoute>} />
          <Route path="recruitment/:jobId" element={<AdminManagerRoute><JobDetailPage /></AdminManagerRoute>} />
          <Route path="leave-management" element={<AdminManagerRoute><LeaveManagementPage /></AdminManagerRoute>} />
          <Route path="workspaces" element={<AdminManagerRoute><WorkspacesListPage /></AdminManagerRoute>} />
          <Route path="create-workspace" element={<AdminManagerRoute><CreateWorkspacePage /></AdminManagerRoute>} />
        </Route>
        
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </BrowserRouter>
  );
}
