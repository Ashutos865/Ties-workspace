// client/src/pages/DashboardPage.tsx

import { useState, useEffect } from 'react';
import {
  Box, // Box is perfect for Flexbox layouts
  Typography,
  Card,
  CardContent,
  CircularProgress,
  Alert
} from '@mui/material';
import { 
  getAdminDashboardStats, 
  getEmployeeDashboardStats, 
  AdminDashboardStats, 
  EmployeeDashboardStats 
} from '../services/dashboardService';
import { useAuthStore } from '../store/auth.store';

export default function DashboardPage() {
  const { user } = useAuthStore();
  const [adminStats, setAdminStats] = useState<AdminDashboardStats | null>(null);
  const [employeeStats, setEmployeeStats] = useState<EmployeeDashboardStats | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const isAdmin = user?.role === 'ADMIN' || user?.role === 'MANAGER';

  useEffect(() => {
    const fetchStats = async () => {
      if (!user) return;
      
      try {
        setLoading(true);
        if (isAdmin) {
          const data = await getAdminDashboardStats();
          setAdminStats(data);
        } else {
          const data = await getEmployeeDashboardStats();
          setEmployeeStats(data);
        }
        setError(null);
      } catch (err: any) {
        console.error('Failed to fetch dashboard statistics:', err);
        setError(err.response?.data?.message || err.message || 'Failed to fetch dashboard statistics');
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, [user, isAdmin]);

  const renderStatList = (data: Array<{ _id: string; count: number }>) => {
    if (!data || data.length === 0) {
      return <Typography variant="body2" color="text.secondary">No data available</Typography>;
    }
    return data.map((item) => (
      <Box key={item._id} sx={{ mb: 0.5 }}>
        <Typography variant="body2">
          {item._id || 'Unassigned'}: <strong>{item.count}</strong>
        </Typography>
      </Box>
    ));
  };

  const renderAdminDashboard = () => {
    if (!adminStats) return null;

    return (
      <Box
        sx={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: 3,
          justifyContent: 'flex-start',
        }}
      >
        {/* Total Employees Card */}
        <Card elevation={3}
          sx={{
            flexBasis: { xs: '100%', sm: 'calc(50% - 12px)', md: 'calc(25% - 18px)' },
            flexGrow: 1,
          }}
        >
          <CardContent>
            <Typography variant="h6" color="text.secondary" gutterBottom>
              Total Employees
            </Typography>
            <Typography variant="h3" component="div" sx={{ fontWeight: 'bold' }}>
              {adminStats.totalEmployees}
            </Typography>
          </CardContent>
        </Card>

        {/* Total Tasks Card */}
        <Card elevation={3}
          sx={{
            flexBasis: { xs: '100%', sm: 'calc(50% - 12px)', md: 'calc(25% - 18px)' },
            flexGrow: 1,
          }}
        >
          <CardContent>
            <Typography variant="h6" color="text.secondary" gutterBottom>
              Total Tasks
            </Typography>
            <Typography variant="h3" component="div" sx={{ fontWeight: 'bold' }}>
              {adminStats.summary.totalTasks}
            </Typography>
          </CardContent>
        </Card>

        {/* Active Employees Card */}
        <Card elevation={3}
          sx={{
            flexBasis: { xs: '100%', sm: 'calc(50% - 12px)', md: 'calc(25% - 18px)' },
            flexGrow: 1,
          }}
        >
          <CardContent>
            <Typography variant="h6" color="text.secondary" gutterBottom>
              Active Employees
            </Typography>
            <Typography variant="h3" component="div" sx={{ fontWeight: 'bold' }}>
              {adminStats.summary.activeEmployees}
            </Typography>
          </CardContent>
        </Card>

        {/* Total Departments Card */}
        <Card elevation={3}
          sx={{
            flexBasis: { xs: '100%', sm: 'calc(50% - 12px)', md: 'calc(25% - 18px)' },
            flexGrow: 1,
          }}
        >
          <CardContent>
            <Typography variant="h6" color="text.secondary" gutterBottom>
              Departments
            </Typography>
            <Typography variant="h3" component="div" sx={{ fontWeight: 'bold' }}>
              {adminStats.summary.totalDepartments}
            </Typography>
          </CardContent>
        </Card>

        {/* Employees by Department Card */}
        <Card elevation={3}
          sx={{
            flexBasis: { xs: '100%', sm: 'calc(50% - 12px)', md: 'calc(25% - 18px)' },
            flexGrow: 1,
          }}
        >
          <CardContent>
            <Typography variant="h6" color="text.secondary" gutterBottom>
              Employees by Department
            </Typography>
            {renderStatList(adminStats.employeesByDepartment)}
          </CardContent>
        </Card>

        {/* Tasks by Status Card */}
        <Card elevation={3}
          sx={{
            flexBasis: { xs: '100%', sm: 'calc(50% - 12px)', md: 'calc(25% - 18px)' },
            flexGrow: 1,
          }}
        >
          <CardContent>
            <Typography variant="h6" color="text.secondary" gutterBottom>
              Tasks by Status
            </Typography>
            {renderStatList(adminStats.tasksByStatus)}
          </CardContent>
        </Card>

        {/* Tasks by Priority Card */}
        <Card elevation={3}
          sx={{
            flexBasis: { xs: '100%', sm: 'calc(50% - 12px)', md: 'calc(25% - 18px)' },
            flexGrow: 1,
          }}
        >
          <CardContent>
            <Typography variant="h6" color="text.secondary" gutterBottom>
              Tasks by Priority
            </Typography>
            {renderStatList(adminStats.tasksByPriority)}
          </CardContent>
        </Card>

        {/* Employee Status Card */}
        <Card elevation={3}
          sx={{
            flexBasis: { xs: '100%', sm: 'calc(50% - 12px)', md: 'calc(25% - 18px)' },
            flexGrow: 1,
          }}
        >
          <CardContent>
            <Typography variant="h6" color="text.secondary" gutterBottom>
              Employee Status
            </Typography>
            {renderStatList(adminStats.employeesByStatus)}
          </CardContent>
        </Card>
      </Box>
    );
  };

  const renderEmployeeDashboard = () => {
    if (!employeeStats) return null;

    return (
      <Box
        sx={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: 3,
          justifyContent: 'flex-start',
        }}
      >
        {/* Employee Info Card */}
        <Card elevation={3}
          sx={{
            flexBasis: { xs: '100%', md: 'calc(50% - 12px)' },
            flexGrow: 1,
          }}
        >
          <CardContent>
            <Typography variant="h6" color="text.secondary" gutterBottom>
              Employee Information
            </Typography>
            <Typography variant="h5" sx={{ fontWeight: 'bold', mb: 1 }}>
              {employeeStats.employee.fullName}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Department: {employeeStats.employee.department}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Job Title: {employeeStats.employee.jobTitle}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Status: {employeeStats.employee.status}
            </Typography>
          </CardContent>
        </Card>

        {/* Total Tasks Card */}
        <Card elevation={3}
          sx={{
            flexBasis: { xs: '100%', sm: 'calc(50% - 12px)', md: 'calc(25% - 18px)' },
            flexGrow: 1,
          }}
        >
          <CardContent>
            <Typography variant="h6" color="text.secondary" gutterBottom>
              Total Tasks
            </Typography>
            <Typography variant="h3" component="div" sx={{ fontWeight: 'bold' }}>
              {employeeStats.totalTasks}
            </Typography>
          </CardContent>
        </Card>

        {/* Completed Tasks Card */}
        <Card elevation={3}
          sx={{
            flexBasis: { xs: '100%', sm: 'calc(50% - 12px)', md: 'calc(25% - 18px)' },
            flexGrow: 1,
          }}
        >
          <CardContent>
            <Typography variant="h6" color="text.secondary" gutterBottom>
              Completed Tasks
            </Typography>
            <Typography variant="h3" component="div" sx={{ fontWeight: 'bold' }}>
              {employeeStats.taskStats.completed}
            </Typography>
          </CardContent>
        </Card>

        {/* Overdue Tasks Card */}
        <Card elevation={3}
          sx={{
            flexBasis: { xs: '100%', sm: 'calc(50% - 12px)', md: 'calc(25% - 18px)' },
            flexGrow: 1,
          }}
        >
          <CardContent>
            <Typography variant="h6" color="text.secondary" gutterBottom>
              Overdue Tasks
            </Typography>
            <Typography variant="h3" component="div" sx={{ fontWeight: 'bold', color: '#d32f2f' }}>
              {employeeStats.overdueTasks}
            </Typography>
          </CardContent>
        </Card>

        {/* Completion Rate Card */}
        <Card elevation={3}
          sx={{
            flexBasis: { xs: '100%', sm: 'calc(50% - 12px)', md: 'calc(25% - 18px)' },
            flexGrow: 1,
          }}
        >
          <CardContent>
            <Typography variant="h6" color="text.secondary" gutterBottom>
              Completion Rate
            </Typography>
            <Typography variant="h3" component="div" sx={{ fontWeight: 'bold', color: '#2e7d32' }}>
              {employeeStats.taskStats.completionRate}%
            </Typography>
          </CardContent>
        </Card>

        {/* My Tasks by Status Card */}
        <Card elevation={3}
          sx={{
            flexBasis: { xs: '100%', sm: 'calc(50% - 12px)', md: 'calc(25% - 18px)' },
            flexGrow: 1,
          }}
        >
          <CardContent>
            <Typography variant="h6" color="text.secondary" gutterBottom>
              My Tasks by Status
            </Typography>
            {renderStatList(employeeStats.myTasksByStatus)}
          </CardContent>
        </Card>

        {/* My Tasks by Priority Card */}
        <Card elevation={3}
          sx={{
            flexBasis: { xs: '100%', sm: 'calc(50% - 12px)', md: 'calc(25% - 18px)' },
            flexGrow: 1,
          }}
        >
          <CardContent>
            <Typography variant="h6" color="text.secondary" gutterBottom>
              My Tasks by Priority
            </Typography>
            {renderStatList(employeeStats.myTasksByPriority)}
          </CardContent>
        </Card>
      </Box>
    );
  };

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" component="h1" gutterBottom>
        {isAdmin ? 'Admin Dashboard' : 'My Dashboard'}
      </Typography>

      {loading && (
        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', mt: 4 }}>
          <CircularProgress />
          <Typography variant="h6" color="text.secondary" sx={{ ml: 2 }}>Loading statistics...</Typography>
        </Box>
      )}

      {error && (
        <Alert severity="error" sx={{ mt: 2 }}>
          Error: {error}
        </Alert>
      )}

      {!loading && !error && (
        isAdmin ? renderAdminDashboard() : renderEmployeeDashboard()
      )}
    </Box>
  );
}
