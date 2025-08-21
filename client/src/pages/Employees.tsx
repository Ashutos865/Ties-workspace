// client/src/pages/Employees.tsx

import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Button,
  CircularProgress,
  Alert,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Chip,
  Avatar,
  TableContainer,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  IconButton,
  Card,
  Stack,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';
import DownloadIcon from '@mui/icons-material/Download';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';

import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';

import {
  getEmployees,
  deleteEmployee,
  registerEmployee,
  Employee,
  EmployeeRegistrationData,
  EmployeeAddress,
} from '../services/employeeService';
import { useAuthStore } from '../store/auth.store';
import axiosClient from '../api/axiosClient';

const initialNewEmployeeFormData: EmployeeRegistrationData = {
  fullName: '',
  email: '',
  password: '',
  confirmPassword: '',
  role: 'EMPLOYEE',
  department: '',
  jobTitle: '',
  teams: [],
  joinDate: new Date().toISOString(),
  status: 'ACTIVE',
  photo: '',
  dateOfBirth: '',
  personalContact: '',
  address: {},
  workProgressNotes: '',
};

export default function EmployeesPage() {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const isAdmin = user?.role === 'ADMIN';

  const API_URL = 'http://localhost:5000';

  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isAddEmployeeModalOpen, setIsAddEmployeeModalOpen] = useState(false);
  const [newEmployeeFormData, setNewEmployeeFormData] = useState<EmployeeRegistrationData>(initialNewEmployeeFormData);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [confirmPasswordError, setConfirmPasswordError] = useState<string | null>(null);
  const [emailError, setEmailError] = useState<string | null>(null);
  const [selectedImageFile, setSelectedImageFile] = useState<File | null>(null);
  const [imagePreviewUrl, setImagePreviewUrl] = useState<string | null>(null);

  const fetchEmployees = async () => {
    try {
      setLoading(true);
      const data = await getEmployees();
      setEmployees(data);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch employees.');
      toast.error('Failed to fetch employees.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEmployees();
  }, []);

  const handleOpenAddEmployeeModal = () => {
    setNewEmployeeFormData(initialNewEmployeeFormData);
    setSelectedImageFile(null);
    setImagePreviewUrl(null);
    setPasswordError(null);
    setConfirmPasswordError(null);
    setEmailError(null);
    setIsAddEmployeeModalOpen(true);
  };

  const handleCloseAddEmployeeModal = () => {
    setIsAddEmployeeModalOpen(false);
  };

  const handleNewEmployeeFormChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | { name?: string; value: unknown }>) => {
    const { name, value } = e.target;
    if (name) {
      if (name.startsWith('address.')) {
        const addressField = name.split('.')[1];
        setNewEmployeeFormData(prev => ({
          ...prev,
          address: {
            ...prev.address,
            [addressField]: value,
          } as EmployeeAddress,
        }));
      } else {
        setNewEmployeeFormData(prev => ({ ...prev, [name]: value as string }));
      }
    }
  };

  const handleDateChange = (date: Date | null, fieldName: string) => {
    setNewEmployeeFormData(prev => ({ ...prev, [fieldName]: date ? date.toISOString() : '' }));
  };

  const handleTeamChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const teamsArray = e.target.value.split(',').map(team => team.trim()).filter(team => team);
    setNewEmployeeFormData(prev => ({ ...prev, teams: teamsArray }));
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0];
      if (file instanceof File) {
        setSelectedImageFile(file);
        setImagePreviewUrl(URL.createObjectURL(file));
      } else {
        setSelectedImageFile(null);
        setImagePreviewUrl(null);
      }
    } else {
      setSelectedImageFile(null);
      setImagePreviewUrl(null);
    }
  };

  const handleAddEmployeeSubmit = async () => {
    let hasError = false;

    if (newEmployeeFormData.password.length < 6) {
      setPasswordError('Password must be at least 6 characters.');
      hasError = true;
    } else {
      setPasswordError(null);
    }
    if (newEmployeeFormData.password !== newEmployeeFormData.confirmPassword) {
      setConfirmPasswordError('Passwords do not match.');
      hasError = true;
    } else {
      setConfirmPasswordError(null);
    }

    if (!newEmployeeFormData.email.includes('@')) {
      setEmailError('Invalid email format.');
      hasError = true;
    } else {
      setEmailError(null);
    }

    if (hasError) {
      return;
    }

    setLoading(true);
    let photoUrl = newEmployeeFormData.photo;

    if (selectedImageFile) {
      const formData = new FormData();
      formData.append('image', selectedImageFile);

      try {
        const uploadResponse = await axiosClient.post('/api/upload/image', formData, {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        });
        photoUrl = uploadResponse.data.filePath;
        toast.success('Image uploaded successfully!');
      } catch (uploadError: any) {
        toast.error(uploadError.response?.data?.message || 'Failed to upload image.');
        setLoading(false);
        return;
      }
    }

    try {
      const dataToRegister: EmployeeRegistrationData = {
        ...newEmployeeFormData,
        photo: photoUrl,
      };

      await registerEmployee(dataToRegister);
      toast.success('Employee added successfully!');
      handleCloseAddEmployeeModal();
      fetchEmployees();
    } catch (err: any) {
      console.error('Failed to add employee:', err);
      toast.error(err.response?.data?.message || 'Failed to add employee.');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteEmployee = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this employee and their associated user account?')) {
      return;
    }
    setLoading(true);
    try {
      await deleteEmployee(id);
      toast.success('Employee deleted successfully!');
      fetchEmployees();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to delete employee.');
    } finally {
      setLoading(false);
    }
  };
  
  const handleDownloadCsv = () => {
    if (employees.length === 0) {
      toast.error('No employee data to download.');
      return;
    }

    const headers = [
      'ID', 'FullName', 'Email', 'Role', 'Department', 'JobTitle', 
      'Status', 'JoinDate', 'DateOfBirth', 'PersonalContact', 'Teams',
      'AddressStreet', 'AddressCity', 'AddressState', 'AddressZipCode', 'AddressCountry'
    ];
    
    const formatCsvValue = (value: any): string => {
        if (value === null || value === undefined) {
            return '';
        }
        const stringValue = String(value);
        if (stringValue.includes(',') || stringValue.includes('\n') || stringValue.includes('"')) {
            return `"${stringValue.replace(/"/g, '""')}"`;
        }
        return stringValue;
    };
    
    const csvRows = employees.map(emp => {
      const row = [
        emp._id,
        emp.fullName,
        emp.email,
        (emp as any).role, // <-- The fix is on this line
        emp.department,
        emp.jobTitle,
        emp.status,
        emp.joinDate ? new Date(emp.joinDate).toLocaleDateString() : '',
        emp.dateOfBirth ? new Date(emp.dateOfBirth).toLocaleDateString() : '',
        emp.personalContact,
        emp.teams?.join('; '),
        emp.address?.street,
        emp.address?.city,
        emp.address?.state,
        emp.address?.zipCode,
        emp.address?.country
      ];
      return row.map(formatCsvValue).join(',');
    });

    const csvString = [headers.join(','), ...csvRows].join('\n');

    const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', 'employees.csv');
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    toast.success('Downloading employees.csv');
  };

  if (loading && employees.length === 0) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '80vh' }}>
        <CircularProgress />
        <Typography sx={{ ml: 2 }}>Loading employees...</Typography>
      </Box>
    );
  }

  if (error) {
    return <Alert severity="error">{error}</Alert>;
  }

  return (
    <LocalizationProvider dateAdapter={AdapterDateFns}>
      <Box sx={{ p: 3 }}>
        <Typography variant="h4" component="h1" gutterBottom>
          Employees
        </Typography>

        {isAdmin && (
          <Stack direction="row" spacing={2} sx={{ mb: 3 }}>
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={handleOpenAddEmployeeModal}
            >
              Add New Employee
            </Button>
            <Button
              variant="outlined"
              startIcon={<DownloadIcon />}
              onClick={handleDownloadCsv}
              disabled={employees.length === 0}
            >
              Download All as CSV
            </Button>
          </Stack>
        )}

        {employees.length === 0 && !loading ? (
          <Alert severity="info">No employees found. {isAdmin && 'Click "Add New Employee" to get started.'}</Alert>
        ) : (
          <TableContainer component={Card} elevation={3}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Photo</TableCell>
                  <TableCell>Name</TableCell>
                  <TableCell>Email</TableCell>
                  <TableCell>Department</TableCell>
                  <TableCell>Job Title</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {employees.map((employee) => (
                  <TableRow key={employee._id}>
                    <TableCell>
                      <Avatar 
                        src={employee.photo ? `${API_URL}/${employee.photo.replace(/\\/g, '/')}` : '/default-avatar.png'}
                        alt={employee.fullName} 
                      />
                    </TableCell>
                    <TableCell>{employee.fullName}</TableCell>
                    <TableCell>{employee.email}</TableCell>
                    <TableCell>{employee.department}</TableCell>
                    <TableCell>{employee.jobTitle}</TableCell>
                    <TableCell>
                      <Chip label={employee.status} color={employee.status === 'ACTIVE' ? 'success' : 'error'} size="small" />
                    </TableCell>
                    <TableCell>
                      <IconButton onClick={() => navigate(`/employees/view/${employee._id}?edit=true`)} color="primary">
                        <EditIcon />
                      </IconButton>
                      {isAdmin && (
                        <IconButton onClick={() => handleDeleteEmployee(employee._id)} color="error">
                          <DeleteIcon />
                        </IconButton>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )}

        <Dialog open={isAddEmployeeModalOpen} onClose={handleCloseAddEmployeeModal} fullWidth maxWidth="md">
          <DialogTitle>Add New Employee</DialogTitle>
          <DialogContent dividers>
            <Typography variant="h6" sx={{ mt: 2, mb: 1 }}>Login & Basic Info</Typography>
            <TextField
              autoFocus
              margin="dense"
              label="Full Name"
              name="fullName"
              value={newEmployeeFormData.fullName}
              onChange={handleNewEmployeeFormChange}
              fullWidth
              variant="outlined"
            />
            <TextField
              margin="dense"
              label="Email"
              name="email"
              type="email"
              value={newEmployeeFormData.email}
              onChange={handleNewEmployeeFormChange}
              fullWidth
              variant="outlined"
              error={!!emailError}
              helperText={emailError}
            />
            <TextField
              margin="dense"
              label="Password"
              name="password"
              type="password"
              value={newEmployeeFormData.password}
              onChange={handleNewEmployeeFormChange}
              fullWidth
              variant="outlined"
              error={!!passwordError}
              helperText={passwordError}
            />
            <TextField
              margin="dense"
              label="Confirm Password"
              name="confirmPassword"
              type="password"
              value={newEmployeeFormData.confirmPassword}
              onChange={handleNewEmployeeFormChange}
              fullWidth
              variant="outlined"
              error={!!confirmPasswordError}
              helperText={confirmPasswordError}
            />
            <FormControl fullWidth margin="dense">
              <InputLabel id="role-label">Role</InputLabel>
              <Select
                labelId="role-label"
                id="role-select"
                name="role"
                value={newEmployeeFormData.role}
                label="Role"
                onChange={(e) => handleNewEmployeeFormChange(e as React.ChangeEvent<HTMLInputElement>)}
              >
                <MenuItem value={'EMPLOYEE'}>Employee</MenuItem>
                <MenuItem value={'MANAGER'}>Manager</MenuItem>
                <MenuItem value={'ADMIN'}>Admin</MenuItem>
              </Select>
            </FormControl>

            <Typography variant="h6" sx={{ mt: 3, mb: 1 }}>Work Details</Typography>
            <TextField
              margin="dense"
              label="Department"
              name="department"
              value={newEmployeeFormData.department}
              onChange={handleNewEmployeeFormChange}
              fullWidth
              variant="outlined"
            />
            <TextField
              margin="dense"
              label="Job Title"
              name="jobTitle"
              value={newEmployeeFormData.jobTitle}
              onChange={handleNewEmployeeFormChange}
              fullWidth
              variant="outlined"
            />
            <TextField
              margin="dense"
              label="Teams (comma-separated)"
              name="teams"
              value={newEmployeeFormData.teams?.join(', ') || ''}
              onChange={handleTeamChange}
              fullWidth
              variant="outlined"
            />
            <DatePicker
              label="Join Date"
              value={newEmployeeFormData.joinDate ? new Date(newEmployeeFormData.joinDate) : null}
              onChange={(date) => handleDateChange(date, 'joinDate')}
              slotProps={{ textField: { fullWidth: true, margin: 'dense' } }}
            />
            <FormControl fullWidth margin="dense">
              <InputLabel id="status-label">Status</InputLabel>
              <Select
                labelId="status-label"
                id="status-select"
                name="status"
                value={newEmployeeFormData.status}
                label="Status"
                onChange={(e) => handleNewEmployeeFormChange(e as React.ChangeEvent<HTMLInputElement>)}
              >
                <MenuItem value={'ACTIVE'}>ACTIVE</MenuItem>
                <MenuItem value={'INACTIVE'}>INACTIVE</MenuItem>
                <MenuItem value={'ON_LEAVE'}>ON_LEAVE</MenuItem>
                <MenuItem value={'TERMINATED'}>TERMINATED</MenuItem>
              </Select>
            </FormControl>

            <Typography variant="h6" sx={{ mt: 3, mb: 1 }}>Personal Details</Typography>
            <DatePicker
              label="Date of Birth"
              value={newEmployeeFormData.dateOfBirth ? new Date(newEmployeeFormData.dateOfBirth) : null}
              onChange={(date) => handleDateChange(date, 'dateOfBirth')}
              slotProps={{ textField: { fullWidth: true, margin: 'dense' } }}
            />
            <TextField
              margin="dense"
              label="Personal Contact Number"
              name="personalContact"
              value={newEmployeeFormData.personalContact || ''}
              onChange={handleNewEmployeeFormChange}
              fullWidth
              variant="outlined"
            />
            <TextField
              margin="dense"
              label="Street Address"
              name="address.street"
              value={newEmployeeFormData.address?.street || ''}
              onChange={handleNewEmployeeFormChange}
              fullWidth
              variant="outlined"
            />
            <TextField
              margin="dense"
              label="City"
              name="address.city"
              value={newEmployeeFormData.address?.city || ''}
              onChange={handleNewEmployeeFormChange}
              fullWidth
              variant="outlined"
            />
            <TextField
              margin="dense"
              label="State"
              name="address.state"
              value={newEmployeeFormData.address?.state || ''}
              onChange={handleNewEmployeeFormChange}
              fullWidth
              variant="outlined"
            />
            <TextField
              margin="dense"
              label="Zip Code"
              name="address.zipCode"
              value={newEmployeeFormData.address?.zipCode || ''}
              onChange={handleNewEmployeeFormChange}
              fullWidth
              variant="outlined"
            />
            <TextField
              margin="dense"
              label="Country"
              name="address.country"
              value={newEmployeeFormData.address?.country || ''}
              onChange={handleNewEmployeeFormChange}
              fullWidth
              variant="outlined"
            />
            <TextField
              margin="dense"
              label="Work Progress Notes"
              name="workProgressNotes"
              value={newEmployeeFormData.workProgressNotes || ''}
              onChange={handleNewEmployeeFormChange}
              fullWidth
              multiline
              rows={3}
              variant="outlined"
            />

            <Typography variant="h6" sx={{ mt: 3, mb: 1 }}>Profile Picture</Typography>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
              <Button
                variant="outlined"
                component="label"
              >
                Upload Image
                <input
                  type="file"
                  hidden
                  accept="image/*"
                  onChange={handleImageChange}
                />
              </Button>
              {imagePreviewUrl && (
                <Avatar
                  src={imagePreviewUrl}
                  alt="Image Preview"
                  sx={{ width: 56, height: 56, ml: 2 }}
                />
              )}
              {!imagePreviewUrl && newEmployeeFormData.photo && (
                <Avatar
                  src={newEmployeeFormData.photo}
                  alt="Existing Photo"
                  sx={{ width: 56, height: 56, ml: 2 }}
                />
              )}
            </Box>
          </DialogContent>
          <DialogActions>
            <Button onClick={handleCloseAddEmployeeModal}>Cancel</Button>
            <Button onClick={handleAddEmployeeSubmit} variant="contained" disabled={loading}>
              {loading ? <CircularProgress size={24} /> : 'Add Employee'}
            </Button>
          </DialogActions>
        </Dialog>
      </Box>
    </LocalizationProvider>
  );
}
