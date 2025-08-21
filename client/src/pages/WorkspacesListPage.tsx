// client/src/pages/WorkspacesListPage.tsx

import { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Button,
  CircularProgress,
  Alert,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Avatar,
  AvatarGroup,
  Tooltip,
} from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import AddIcon from '@mui/icons-material/Add';
import { getWorkspaces, Workspace } from '../services/workspaceService';
import toast from 'react-hot-toast';

// Helper function to format dates
const formatDate = (dateString: string) => {
  if (!dateString) return 'N/A';
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
};

const WorkspacesListPage = () => {
  const [workspaces, setWorkspaces] = useState<Workspace[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchWorkspaces = async () => {
      try {
        setLoading(true);
        const data = await getWorkspaces();
        setWorkspaces(data);
      } catch (err: any) {
        const message = err.response?.data?.message || 'Failed to fetch workspaces.';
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
          Workspaces
        </Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          component={RouterLink}
          to="/create-workspace"
        >
          Create Workspace
        </Button>
      </Box>
      
      <TableContainer component={Paper} elevation={3}>
        <Table sx={{ minWidth: 650 }} aria-label="workspaces table">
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
                <TableCell>
                  <AvatarGroup max={4}>
                    {/* --- THIS IS THE FIX --- */}
                    {/* We add checks to ensure member and member.fullName exist before trying to render */}
                    {workspace.members?.map((member) => (
                      member ? (
                        <Tooltip key={member._id} title={member.fullName || 'Unknown Member'}>
                          <Avatar sx={{ width: 32, height: 32 }}>
                            {member.fullName ? member.fullName.charAt(0) : '?'}
                          </Avatar>
                        </Tooltip>
                      ) : null
                    ))}
                  </AvatarGroup>
                </TableCell>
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
    </Box>
  );
};

export default WorkspacesListPage;
