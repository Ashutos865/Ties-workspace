import { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Button,
  CircularProgress,
  Alert,
  Paper,
  Chip,
  List,
  ListItem,
  ListItemText,
  Divider
} from '@mui/material';
import toast from 'react-hot-toast';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import ExitToAppIcon from '@mui/icons-material/ExitToApp';
import { format } from 'date-fns';

import {
  checkIn,
  checkOut,
  getMyAttendanceStatus,
  getMyAttendanceRecords,
  AttendanceStatus,
  AttendanceRecord,
} from '../services/attendanceService';

// A helper to format time nicely
const formatTime = (dateString: string) => {
    return format(new Date(dateString), 'hh:mm a');
};

// A helper to format date nicely
const formatDate = (dateString: string) => {
    return format(new Date(dateString), 'MMMM dd, yyyy');
};

export default function AttendancePage() {
  const [status, setStatus] = useState<AttendanceStatus | null>(null);
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [loadingStatus, setLoadingStatus] = useState(true);
  const [loadingRecords, setLoadingRecords] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchStatusAndRecords = async () => {
    try {
      setLoadingStatus(true);
      setLoadingRecords(true);
      
      const [statusRes, recordsRes] = await Promise.all([
        getMyAttendanceStatus(),
        getMyAttendanceRecords()
      ]);

      if ('checkInTime' in statusRes) {
        setStatus(statusRes);
      } else {
        setStatus(null);
      }
      
      setRecords(recordsRes);
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to load attendance data.';
      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setLoadingStatus(false);
      setLoadingRecords(false);
    }
  };

  useEffect(() => {
    fetchStatusAndRecords();
  }, []);

  const handleCheckIn = async () => {
    setIsSubmitting(true);
    try {
      const newStatus = await checkIn();
      setStatus(newStatus);
      toast.success('Successfully checked in!');
      await fetchStatusAndRecords();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Check-in failed.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCheckOut = async () => {
    setIsSubmitting(true);
    try {
      const newStatus = await checkOut();
      setStatus(newStatus);
      toast.success('Successfully checked out!');
      await fetchStatusAndRecords();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Check-out failed.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderStatusCard = () => {
    if (loadingStatus) {
      return <CircularProgress />;
    }

    const hasCheckedIn = !!status?.checkInTime;

    return (
      <Paper elevation={3} sx={{ p: 3, textAlign: 'center' }}>
        <Typography variant="h5" gutterBottom>Today's Attendance</Typography>
        <Typography variant="body1" color="text.secondary" mb={2}>
          {format(new Date(), 'EEEE, MMMM dd, yyyy')}
        </Typography>

        {status && status.checkInTime ? (
            <Box>
                <Chip icon={<CheckCircleOutlineIcon />} label={`Checked In at ${formatTime(status.checkInTime)}`} color="success" sx={{ mb: 2, fontSize: '1rem', p: 2 }}/>
                
                {/* --- THIS IS THE DEFINITIVE FIX --- */}
                {/* We explicitly check status.checkOutTime, which TypeScript understands */}
                {status.checkOutTime && (
                    <Chip 
                        icon={<ExitToAppIcon />} 
                        label={`Checked Out at ${formatTime(status.checkOutTime)}`} 
                        color="warning" 
                        sx={{ mb: 2, fontSize: '1rem', p: 2, ml: 1 }}
                    />
                )}
            </Box>
        ) : (
             <Typography variant="h6" color="error.main" sx={{ mb: 2 }}>You have not checked in today.</Typography>
        )}
        
        <Box mt={2}>
          <Button
            variant="contained"
            color="primary"
            size="large"
            onClick={handleCheckIn}
            disabled={isSubmitting || hasCheckedIn}
            startIcon={<CheckCircleOutlineIcon />}
          >
            Check In
          </Button>
          <Button
            variant="contained"
            color="secondary"
            size="large"
            onClick={handleCheckOut}
            disabled={isSubmitting || !hasCheckedIn || !!status?.checkOutTime}
            sx={{ ml: 2 }}
            startIcon={<ExitToAppIcon />}
          >
            Check Out
          </Button>
        </Box>
      </Paper>
    );
  };
  
  const renderRecordsList = () => {
    if (loadingRecords) return <CircularProgress />;
    if (records.length === 0) return <Typography sx={{ mt: 2 }}>You have no past attendance records.</Typography>;

    return (
        <Paper elevation={3} sx={{ mt: 4 }}>
            <Typography variant="h6" sx={{ p: 2 }}>My Attendance History</Typography>
            <List disablePadding>
                {records.map((record, index) => (
                    <Box key={record._id}>
                        <ListItem>
                            <ListItemText 
                                primary={formatDate(record.date)}
                                secondary={`Checked In: ${formatTime(record.checkInTime)} ${record.checkOutTime ? `— Checked Out: ${formatTime(record.checkOutTime)}` : '— Not checked out'}`}
                            />
                             <Chip label={record.status} color={record.status === 'Present' ? 'success' : 'default'} size="small" />
                        </ListItem>
                        {index < records.length - 1 && <Divider />}
                    </Box>
                ))}
            </List>
        </Paper>
    );
  }

  return (
    <Box>
      <Typography variant="h4" component="h1" sx={{ fontWeight: 'bold', mb: 3 }}>
        My Attendance
      </Typography>

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      {renderStatusCard()}
      
      {renderRecordsList()}

    </Box>
  );
}
