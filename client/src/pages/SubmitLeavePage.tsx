// client/src/pages/SubmitLeavePage.tsx

import { useState, useEffect, useCallback } from 'react';
import {
  Container,
  Typography,
  Box,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  CircularProgress,
  Alert,
} from '@mui/material';
import LeaveRequestForm from '../components/forms/LeaveRequestForm';
import { getMyLeaves, LeaveRequest } from '../services/leaveService';
import toast from 'react-hot-toast';

// Helper to format dates
const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
};

// Helper to get a color for the status chip
const getStatusChipColor = (status: LeaveRequest['status']) => {
  switch (status) {
    case 'Approved': return 'success';
    case 'Rejected': return 'error';
    case 'Pending':
    default: return 'warning';
  }
};

const SubmitLeavePage = () => {
  // State for the leave history table
  const [leaveHistory, setLeaveHistory] = useState<LeaveRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Function to fetch the leave history
  const fetchLeaveHistory = useCallback(async () => {
    try {
      setLoading(true);
      const data = await getMyLeaves();
      setLeaveHistory(data);
    } catch {
      toast.error('Could not fetch leave history.');
      setError('Failed to load leave history. Please try refreshing the page.');
    } finally {
      setLoading(false);
    }
  }, []);

  // Fetch history when the component mounts
  useEffect(() => {
    fetchLeaveHistory();
  }, [fetchLeaveHistory]);

  return (
    <Container maxWidth="lg">
      <Box sx={{ my: 4 }}>
        <Typography variant="h4" component="h1" gutterBottom>
          Leave Management
        </Typography>
        <Typography variant="body1" color="text.secondary" paragraph>
          Use the form below to submit a new request. Your leave history is displayed below the form.
        </Typography>
        
        {/* Pass the fetch function as a prop to enable real-time updates */}
        <LeaveRequestForm onFormSuccess={fetchLeaveHistory} />
        
        {/* --- LEAVE HISTORY TABLE --- */}
        <Box sx={{ mt: 6 }}>
          <Typography variant="h5" component="h2" gutterBottom>
            Your Leave History
          </Typography>
          {loading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}><CircularProgress /></Box>
          ) : error ? (
            <Alert severity="error">{error}</Alert>
          ) : (
            <TableContainer component={Paper} elevation={3}>
              <Table sx={{ minWidth: 650 }} aria-label="leave history table">
                <TableHead sx={{ backgroundColor: '#1C2536' }}>
                  <TableRow>
                    <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Leave Type</TableCell>
                    <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Dates</TableCell>
                    <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Reason</TableCell>
                    <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Reporting To</TableCell>
                    <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Status</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {leaveHistory.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={5} align="center">
                        <Typography sx={{ p: 4 }}>You have no leave requests.</Typography>
                      </TableCell>
                    </TableRow>
                  ) : (
                    leaveHistory.map((request) => (
                      <TableRow key={request._id}>
                        <TableCell>{request.leaveType}</TableCell>
                        <TableCell>{`${formatDate(request.startDate)} - ${formatDate(request.endDate)}`}</TableCell>
                        <TableCell>{request.reason}</TableCell>
                        <TableCell>{request.reportingTo?.fullName || 'N/A'}</TableCell>
                        <TableCell>
                          <Chip label={request.status} color={getStatusChipColor(request.status)} size="small" />
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </Box>
      </Box>
    </Container>
  );
};

export default SubmitLeavePage;
