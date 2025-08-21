// client/src/pages/DashboardPage.tsx

import { useState, useEffect } from 'react';
// --- THIS IS THE FIX: Removed Grid, added Stack ---
import { Box, Typography, CircularProgress, Alert, Paper, Card, CardContent, Stack } from '@mui/material';
import { Task, getTasks } from '../services/taskService';
import { useAuthStore } from '../store/auth.store';

// --- EmployeeDashboard Component (Now uses Stack for layout) ---
const EmployeeDashboard = () => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchEmployeeTasks = async () => {
      try {
        const employeeTasks = await getTasks();
        setTasks(employeeTasks);
      } catch (err: any) {
        setError(err.response?.data?.message || 'Could not load your tasks.');
      } finally {
        setLoading(false);
      }
    };
    fetchEmployeeTasks();
  }, []);

  if (loading) {
    return <CircularProgress />;
  }

  if (error) {
    return <Alert severity="error">{error}</Alert>;
  }

  const totalTasks = tasks.length;
  const completedTasks = tasks.filter(t => t.status === 'Done').length;
  const pendingTasks = tasks.filter(t => t.status === 'In Progress' || t.status === 'To Do' || t.status === 'In Review').length;
  const overdueTasks = tasks.filter(t => t.dueDate && new Date(t.dueDate) < new Date() && t.status !== 'Done').length;

  const stats = [
    { title: 'Total Assigned Tasks', value: totalTasks, color: '#1976d2' },
    { title: 'Tasks Completed', value: completedTasks, color: '#2e7d32' },
    { title: 'Tasks Pending', value: pendingTasks, color: '#ed6c02' },
    { title: 'Tasks Overdue', value: overdueTasks, color: '#d32f2f' },
  ];

  return (
    <Box>
      <Typography variant="h5" gutterBottom>Your Personal Dashboard</Typography>
      {/* --- THIS IS THE FIX: Using Stack and Box for a responsive grid layout --- */}
      <Stack 
        direction="row" 
        flexWrap="wrap" 
        spacing={2} 
        sx={{ 
          // This creates spacing between rows
          '& > *': { 
            marginBottom: '16px !important'
          } 
        }}
      >
        {stats.map((stat) => (
          <Box 
            key={stat.title} 
            sx={{ 
              width: { xs: '100%', sm: 'calc(50% - 8px)', md: 'calc(25% - 12px)' },
              flexGrow: 1 
            }}
          >
            <Card sx={{ backgroundColor: stat.color, color: 'white', height: '100%' }}>
              <CardContent>
                <Typography variant="h3" component="p" sx={{ fontWeight: 'bold' }}>{stat.value}</Typography>
                <Typography sx={{ opacity: 0.9 }}>{stat.title}</Typography>
              </CardContent>
            </Card>
          </Box>
        ))}
      </Stack>
    </Box>
  );
};


// --- AdminDashboard Component ---
const AdminDashboard = () => {
  return (
    <Box>
      <Typography variant="h5" gutterBottom>Admin Dashboard</Typography>
      <Paper sx={{ p: 2 }}>
        <Typography>Welcome, Admin! Here you can see an overview of the entire workspace.</Typography>
      </Paper>
    </Box>
  );
};


// --- Main component decides which dashboard to show ---
export default function DashboardPage() {
  const { user } = useAuthStore();

  if (!user) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '50vh' }}>
        <CircularProgress />
      </Box>
    );
  }

  return user.role === 'ADMIN' || user.role === 'MANAGER' 
    ? <AdminDashboard /> 
    : <EmployeeDashboard />;
}
