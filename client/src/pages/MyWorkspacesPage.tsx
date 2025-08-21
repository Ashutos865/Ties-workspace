// client/src/pages/MyWorkspacesPage.tsx

import { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  CircularProgress,
  Alert,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Button
} from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import { getMyWorkspaces, MyWorkspace } from '../services/employeeService';
import toast from 'react-hot-toast';

// Helper function to format dates
const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
};

const MyWorkspacesPage = () => {
  const [workspaces, setWorkspaces] = useState<MyWorkspace[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchWorkspaces = async () => {
      try {
        setLoading(true);
        const data = await getMyWorkspaces();
        setWorkspaces(data);
      } catch (err: unknown) {
        const message = (err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Failed to fetch your workspaces.';
        setError(message);
        toast.error(message);
      } finally {
        setLoading(false);
      }
    };

    fetchWorkspaces();
  }, []);

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '80vh' }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return <Alert severity="error">{error}</Alert>;
  }

  return (
    <Box sx={{ p: { xs: 1, md: 3 } }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" component="h1" sx={{ fontWeight: 'bold' }}>
          My Workspaces
        </Typography>
      </Box>
      
      {workspaces.length === 0 ? (
        <Alert severity="info">You are not a member of any workspaces yet.</Alert>
      ) : (
        <TableContainer component={Paper} elevation={3}>
          <Table sx={{ minWidth: 650 }} aria-label="my workspaces table">
            <TableHead sx={{ backgroundColor: '#1C2536' }}>
              <TableRow>
                <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Workspace Name</TableCell>
                <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Owner</TableCell>
                <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Members</TableCell>
                <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Created On</TableCell>
                <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {workspaces.map((workspace) => (
                <TableRow key={workspace._id} hover>
                  <TableCell>
                    <Typography variant="body1" sx={{ fontWeight: 500 }}>{workspace.name}</Typography>
                    <Typography variant="caption" color="text.secondary">{workspace.description}</Typography>
                  </TableCell>
                  <TableCell>{workspace.owner?.fullName || 'N/A'}</TableCell>
                  <TableCell>{workspace.members.length}</TableCell>
                  <TableCell>{formatDate(workspace.createdAt)}</TableCell>
                  <TableCell>
                    <Button
                      variant="outlined"
                      size="small"
                      component={RouterLink}
                      to={`/workspaces/${workspace._id}`}
                    >
                      View
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}
    </Box>
  );
};

export default MyWorkspacesPage;
