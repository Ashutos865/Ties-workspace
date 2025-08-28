import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { Box, CircularProgress } from '@mui/material';

import { useAuthStore } from './store/auth.store';

// --- Import Pages ---
import LoginPage from './pages/Login';
import DashboardPage from './pages/DashboardPage';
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
import ManagerDashboardPage from './pages/ManagerDashboardPage';
import AttendancePage from './pages/AttendancePage';
import AdminAttendanceRecordsPage from './pages/AdminAttendanceRecordsPage';
import ChatPage from './pages/ChatPage'; // <-- IMPORT THE CHAT PAGE

// --- Route Guards ---
const ProtectedLayout = () => {
  const { token, isHydrated } = useAuthStore();
  if (!isHydrated) return null; // Render nothing until we know the auth status
  return token ? <SharedLayout /> : <Navigate to="/login" replace />;
};

const AdminRoute = ({ children }: { children: React.ReactNode }) => {
  const { user } = useAuthStore();
  if (!user) return null;
  return user.role === 'ADMIN' ? <>{children}</> : <Navigate to="/" replace />;
};

const AdminManagerRoute = ({ children }: { children: React.ReactNode }) => {
  const { user } = useAuthStore();
  if (!user) return null;
  const isAuthorized = user.role === 'ADMIN' || user.role === 'MANAGER';
  return isAuthorized ? <>{children}</> : <Navigate to="/" replace />;
};

const ManagerRoute = ({ children }: { children: React.ReactNode }) => {
  const { user } = useAuthStore();
  if (!user) return null;
  const isAuthorized = user.role === 'MANAGER';
  return isAuthorized ? <>{children}</> : <Navigate to="/" replace />;
};

// --- Main App Component ---
export default function App() {
  const isHydrated = useAuthStore((state) => state.isHydrated);

  // While the store is rehydrating from localStorage, show a full-screen loader.
  if (!isHydrated) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <BrowserRouter>
      <Toaster position="top-right" />
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/apply/:jobSlug" element={<ApplicationPage />} />

        {/* All protected routes go inside here */}
        <Route path="/" element={<ProtectedLayout />}>
          
          <Route index element={<DashboardPage />} />
          <Route path="tasks" element={<TasksPage />} />
          <Route path="profile" element={<ProfilePage />} />
          <Route path="attendance" element={<AttendancePage />} />
          <Route path="chat" element={<ChatPage />} /> {/* <-- ADD THE CHAT ROUTE */}
          <Route path="submit-leave" element={<SubmitLeavePage />} />
          <Route path="my-workspaces" element={<MyWorkspacesPage />} />
          <Route path="workspaces/:workspaceId" element={<WorkspaceDetailPage />} />

          <Route path="manager-dashboard" element={<ManagerRoute><ManagerDashboardPage /></ManagerRoute>} />

          {/* Admin and Manager Routes */}
          <Route path="employees" element={<AdminManagerRoute><EmployeesPage /></AdminManagerRoute>} />
          <Route path="employees/view/:employeeId" element={<AdminManagerRoute><EmployeeTaskView /></AdminManagerRoute>} />
          <Route path="recruitment" element={<AdminManagerRoute><RecruitmentPage /></AdminManagerRoute>} />
          <Route path="recruitment/:jobId" element={<AdminManagerRoute><JobDetailPage /></AdminManagerRoute>} />
          <Route path="leave-management" element={<AdminManagerRoute><LeaveManagementPage /></AdminManagerRoute>} />
          <Route path="workspaces" element={<AdminManagerRoute><WorkspacesListPage /></AdminManagerRoute>} />
          <Route path="create-workspace" element={<AdminManagerRoute><CreateWorkspacePage /></AdminManagerRoute>} />

          {/* Admin Only Routes */}
          <Route path="admin/attendance-records" element={<AdminRoute><AdminAttendanceRecordsPage /></AdminRoute>} />
        </Route>
        
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </BrowserRouter>
  );
}
