// client/src/pages/LeaveManagementPage.tsx

import { useState, useEffect } from 'react';
import {
  Box, Typography, CircularProgress, Alert, Table, TableBody,
  TableCell, TableContainer, TableHead, TableRow, Paper, Button,
  Chip, Stack, Tooltip
} from '@mui/material';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CancelIcon from '@mui/icons-material/Cancel';
import toast from 'react-hot-toast';
import { getAllLeaves, updateLeaveStatus, LeaveRequest } from '../services/leaveService';
import { useAuthStore } from '../store/auth.store';

const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric', month: 'short', day: 'numeric',
  });
};

const getStatusChipColor = (status: LeaveRequest['status']) => {
  switch (status) {
    case 'Approved': return 'success';
    case 'Rejected': return 'error';
    case 'Pending': default: return 'warning';
  }
};

export default function LeaveManagementPage() {
  const { user } = useAuthStore();
  const [leaveRequests, setLeaveRequests] = useState<LeaveRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchLeaveRequests = async () => {
      try {
        setLoading(true);
        const data = await getAllLeaves();
        setLeaveRequests(data);
      } catch (err: any) {
        const message = err.response?.data?.message || 'Failed to fetch leave requests.';
        setError(message);
        toast.error(message);
      } finally {
        setLoading(false);
      }
    };
    fetchLeaveRequests();
  }, []);

  const handleStatusUpdate = async (id: string, status: 'Approved' | 'Rejected') => {
    try {
      const updatedLeave = await updateLeaveStatus(id, status);
      setLeaveRequests(prev =>
        prev.map(req => (req._id === id ? updatedLeave : req))
      );
      toast.success(`Leave request has been ${status.toLowerCase()}.`);
    } catch (err: any) {
      const message = err.response?.data?.message || `Failed to update status.`;
      toast.error(message);
    }
  };

  if (loading || !user) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return <Alert severity="error">{error}</Alert>;
  }

  return (
    <Box sx={{ p: { xs: 1, md: 3 } }}>
      <Typography variant="h4" component="h1" gutterBottom sx={{ fontWeight: 'bold' }}>
        Leave Management Dashboard
      </Typography>
      
      <TableContainer component={Paper} elevation={3}>
        <Table sx={{ minWidth: 650 }} aria-label="leave requests table">
          <TableHead sx={{ backgroundColor: '#1C2536' }}>
            <TableRow>
              <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Employee</TableCell>
              <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Leave Type</TableCell>
              <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Dates</TableCell>
              <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Reason</TableCell>
              {/* "Reporting To" column removed */}
              <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Status</TableCell>
              <TableCell sx={{ color: 'white', fontWeight: 'bold', textAlign: 'center' }}>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {leaveRequests.length === 0 ? (
              <TableRow>
                {/* Adjusted colSpan to 6 */}
                <TableCell colSpan={6} align="center">
                  <Typography sx={{ p: 4 }}>No leave requests found.</Typography>
                </TableCell>
              </TableRow>
            ) : (
              leaveRequests.map((request) => (
                <TableRow key={request._id} sx={{ '&:last-child td, &:last-child th': { border: 0 } }}>
                  <TableCell>
                    <Typography variant="body2" sx={{ fontWeight: 500 }}>{request.employee?.fullName || 'Deleted Employee'}</Typography>
                    <Typography variant="caption" color="text.secondary">{request.employee?.email || 'N/A'}</Typography>
                  </TableCell>
                  <TableCell>{request.leaveType}</TableCell>
                  <TableCell>{`${formatDate(request.startDate)} - ${formatDate(request.endDate)}`}</TableCell>
                  <TableCell>{request.reason}</TableCell>
                  {/* "Reporting To" TableCell removed */}
                  <TableCell>
                    <Chip label={request.status} color={getStatusChipColor(request.status)} size="small" />
                  </TableCell>
                  <TableCell align="center">
                    {request.status === 'Pending' && user?.role === 'ADMIN' && (
                      <Stack direction="row" spacing={1} justifyContent="center">
                        <Tooltip title="Approve Request">
                          <Button variant="contained" color="success" size="small" onClick={() => handleStatusUpdate(request._id, 'Approved')} startIcon={<CheckCircleIcon />}>
                            Approve
                          </Button>
                        </Tooltip>
                        <Tooltip title="Reject Request">
                          <Button variant="contained" color="error" size="small" onClick={() => handleStatusUpdate(request._id, 'Rejected')} startIcon={<CancelIcon />}>
                            Reject
                          </Button>
                        </Tooltip>
                      </Stack>
                    )}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );
}
