// client/src/components/employees/EmployeeEditModal.tsx

import React, { useState, useEffect } from 'react';
import { Dialog, DialogTitle, DialogContent, DialogActions, Button, TextField, FormControl, InputLabel, Select, MenuItem, CircularProgress } from '@mui/material';
// This import will now work correctly
import { EmployeeUpdateData } from '../../services/employeeService';

interface EmployeeEditModalProps {
  open: boolean;
  onClose: () => void;
  employee: EmployeeUpdateData | null;
  onSave: (data: EmployeeUpdateData) => void;
  isUpdating: boolean;
}

export default function EmployeeEditModal({ open, onClose, employee, onSave, isUpdating }: EmployeeEditModalProps) {
  const [formData, setFormData] = useState<EmployeeUpdateData | null>(null);

  useEffect(() => { setFormData(employee); }, [employee]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData((prev: EmployeeUpdateData | null) => (prev ? { ...prev, [e.target.name]: e.target.value } : null));
  };

  const handleSelectChange = (e: { target: { name: string; value: string } }) => {
    setFormData((prev: EmployeeUpdateData | null) => (prev ? { ...prev, [e.target.name]: e.target.value } : null));
  };

  const handleSave = () => { if (formData) onSave(formData); };

  if (!formData) return null;

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>Edit Employee: {formData.fullName}</DialogTitle>
      <DialogContent>
        <TextField margin="dense" label="Full Name" name="fullName" value={formData.fullName} onChange={handleChange} fullWidth />
        <TextField margin="dense" label="Email" name="email" type="email" value={formData.email} onChange={handleChange} fullWidth />
        <TextField margin="dense" label="Department" name="department" value={formData.department} onChange={handleChange} fullWidth />
        <TextField margin="dense" label="Job Title" name="jobTitle" value={formData.jobTitle} onChange={handleChange} fullWidth />
        {/* The Role dropdown has been completely removed */}
        <FormControl fullWidth margin="dense">
          <InputLabel>Status</InputLabel>
          <Select label="Status" name="status" value={formData.status} onChange={handleSelectChange}>
            <MenuItem value={'ACTIVE'}>Active</MenuItem>
            <MenuItem value={'INACTIVE'}>Inactive</MenuItem>
            <MenuItem value={'ON_LEAVE'}>On Leave</MenuItem>
          </Select>
        </FormControl>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} color="inherit">Cancel</Button>
        <Button onClick={handleSave} variant="contained" disabled={isUpdating}>
          {isUpdating ? <CircularProgress size={24} /> : 'Save Changes'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
