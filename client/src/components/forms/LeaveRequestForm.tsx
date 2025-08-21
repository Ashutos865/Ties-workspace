// client/src/components/forms/LeaveRequestForm.tsx


import React, { useState, useEffect } from 'react';
import {
  Box,
  Button,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  TextField,
  Typography,
  CircularProgress,
  Alert,
  SelectChangeEvent,
} from '@mui/material';
import { LeaveCreatePayload, createLeave } from '../../services/leaveService';
// --- 1. IMPORT getAdmins AND THE Admin INTERFACE ---
import { getAdmins, Admin } from '../../services/employeeService'; 
import toast from 'react-hot-toast';


type LeaveType = 'Vacation' | 'Sick Leave' | 'Personal' | 'Unpaid';


interface LeaveRequestFormProps {
  onFormSuccess: () => void;
}


const LeaveRequestForm = ({ onFormSuccess }: LeaveRequestFormProps) => {
  const [leaveType, setLeaveType] = useState<LeaveType>('Vacation');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [reason, setReason] = useState('');
  const [reportingTo, setReportingTo] = useState('');

  // --- 2. UPDATE STATE TO HANDLE ADMINS ---
  const [admins, setAdmins] = useState<Admin[]>([]);
  const [adminsLoading, setAdminsLoading] = useState(true);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // --- 3. UPDATE useEffect TO FETCH ADMINS ---
  useEffect(() => {
    const fetchAdmins = async () => {
      try {
        setAdminsLoading(true);
        const data = await getAdmins();
        setAdmins(data);
      } catch {
        toast.error('Could not load the list of admins.');
      } finally {
        setAdminsLoading(false);
      }
    };
    fetchAdmins();
  }, []);


  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(null);


    if (!startDate || !endDate || !reason || !reportingTo) {
      setError('All fields are required.');
      setLoading(false);
      return;
    }
    
    if (new Date(endDate) < new Date(startDate)) {
      setError('End date cannot be before the start date.');
      setLoading(false);
      return;
    }


    const payload: LeaveCreatePayload = {
      leaveType,
      startDate,
      endDate,
      reason,
      reportingTo,
    };


    try {
      await createLeave(payload);
      setSuccess('Leave request submitted successfully!');
      onFormSuccess();
      setLeaveType('Vacation');
      setStartDate('');
      setEndDate('');
      setReason('');
      setReportingTo('');
    } catch (err: unknown) {
      setError((err as any)?.response?.data?.message || 'An unexpected error occurred.');
    } finally {
      setLoading(false);
    }
  };
  
  const handleLeaveTypeChange = (event: SelectChangeEvent) => {
    setLeaveType(event.target.value as LeaveType);
  };


  const handleReportingToChange = (event: SelectChangeEvent) => {
    setReportingTo(event.target.value as string);
  };


  return (
    <Box
      component="form"
      onSubmit={handleSubmit}
      sx={{ mt: 3, p: 3, boxShadow: 3, borderRadius: 2, bgcolor: 'background.paper' }}
    >
      <Typography variant="h5" component="h2" gutterBottom>
        Submit a Leave Request
      </Typography>


      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
        <FormControl fullWidth required>
          <InputLabel id="leave-type-label">Leave Type</InputLabel>
          <Select
            labelId="leave-type-label"
            value={leaveType}
            label="Leave Type"
            onChange={handleLeaveTypeChange}
          >
            <MenuItem value="Vacation">Vacation</MenuItem>
            <MenuItem value="Sick Leave">Sick Leave</MenuItem>
            <MenuItem value="Personal">Personal</MenuItem>
            <MenuItem value="Unpaid">Unpaid</MenuItem>
          </Select>
        </FormControl>


        <Box sx={{ display: 'flex', gap: 2 }}>
          <TextField label="Start Date" type="date" fullWidth required value={startDate} onChange={(e) => setStartDate(e.target.value)} InputLabelProps={{ shrink: true }} />
          <TextField label="End Date" type="date" fullWidth required value={endDate} onChange={(e) => setEndDate(e.target.value)} InputLabelProps={{ shrink: true }} />
        </Box>
        
        {/* --- 4. UPDATE THE SELECT COMPONENT --- */}
        <FormControl fullWidth required>
          <InputLabel id="reporting-to-label">Reporting To</InputLabel>
          <Select
            labelId="reporting-to-label"
            value={reportingTo}
            label="Reporting To"
            onChange={handleReportingToChange}
            disabled={adminsLoading}
          >
            {admins.map((admin) => (
              <MenuItem key={admin._id} value={admin._id}>
                {admin.fullName}
              </MenuItem>
            ))}
          </Select>
        </FormControl>


        <TextField
          label="Reason for Leave"
          multiline
          rows={4}
          fullWidth
          required
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          placeholder="Please provide a brief reason for your request."
        />
      </Box>


      {error && <Alert severity="error" sx={{ mt: 2 }}>{error}</Alert>}
      {success && <Alert severity="success" sx={{ mt: 2 }}>{success}</Alert>}


      <Box sx={{ mt: 3, position: 'relative' }}>
        <Button type="submit" variant="contained" color="primary" disabled={loading || adminsLoading} fullWidth>
          Submit Request
        </Button>
        {(loading || adminsLoading) && (
          <CircularProgress size={24} sx={{ position: 'absolute', top: '50%', left: '50%', marginTop: '-12px', marginLeft: '-12px' }} />
        )}
      </Box>
    </Box>
  );
};


export default LeaveRequestForm;
