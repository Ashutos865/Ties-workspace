// client/src/pages/EmployeeTaskView.tsx

import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import {
  Box, Typography, CircularProgress, Alert, Card, CardContent, Button, Tabs, Tab,
  TextField, FormControl, InputLabel, Select, MenuItem, List, ListItem, ListItemText,
  Dialog, DialogTitle, DialogContent, DialogActions, DialogContentText, Stack, Rating as MuiRating,
} from '@mui/material';
import DownloadIcon from '@mui/icons-material/Download';
import AddCircleOutlineIcon from '@mui/icons-material/AddCircleOutline';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import toast from 'react-hot-toast';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

import {
  getEmployeeById, updateEmployee, resetEmployeePassword, Employee, EmployeeProfileFormData,
  addFeedback, addRating, addPromotion,
} from '../services/employeeService';
import { getTasks, Task } from '../services/taskService';
import { useAuthStore } from '../store/auth.store';

// --- THIS IS THE CORRECTED IMPORT PATH ---
import AddRecordDialog, { DialogType } from '../components/employees/AddRecordDialog';


const formatDate = (dateString?: string | Date) => {
  if (!dateString) return 'N/A';
  try { const date = new Date(dateString); if (isNaN(date.getTime())) return 'Invalid Date'; return date.toLocaleDateString(); } catch (e) { return 'Invalid Date'; }
};

export default function EmployeeDetailsPage() {
  const { employeeId } = useParams<{ employeeId: string }>();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { user } = useAuthStore();
  const isAdmin = user?.role === 'ADMIN';
  const API_URL = 'http://localhost:5000';

  const [employee, setEmployee] = useState<Employee | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [currentTab, setCurrentTab] = useState(0);
  const [isEditMode, setIsEditMode] = useState(false);
  const [formData, setFormData] = useState<Partial<EmployeeProfileFormData>>({});
  const [isResetPasswordModalOpen, setIsResetPasswordModalOpen] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordError, setPasswordError] = useState('');

  const [dialogState, setDialogState] = useState<{ open: boolean; type: DialogType | null }>({ open: false, type: null });

  const fetchEmployeeData = async () => {
    if (!employeeId) return;
    try {
      const employeeData = await getEmployeeById(employeeId);
      setEmployee(employeeData);
      setFormData({
        fullName: employeeData.fullName, email: employeeData.email, department: employeeData.department,
        jobTitle: employeeData.jobTitle, teams: employeeData.teams || [], joinDate: employeeData.joinDate,
        status: employeeData.status, photo: employeeData.photo, dateOfBirth: employeeData.dateOfBirth,
        personalContact: employeeData.personalContact, address: employeeData.address,
        workProgressNotes: employeeData.workProgressNotes,
      });
      const allTasks = await getTasks();
      setTasks(allTasks.filter(task => task.assignee?._id === employeeId));
    } catch (err: any) {
      console.error('Failed to fetch data:', err);
      toast.error('Failed to load employee data.');
    }
  };

  useEffect(() => {
    if (employeeId) {
      setLoading(true);
      const editModeFromUrl = searchParams.get('edit') === 'true';
      setIsEditMode(editModeFromUrl);
      fetchEmployeeData().finally(() => setLoading(false));
    } else {
      setError('Employee ID is missing.');
      setLoading(false);
    }
  }, [employeeId, searchParams]);

  const handleTabChange = (_event: React.SyntheticEvent, newValue: number) => { setCurrentTab(newValue); };
  const handleFormChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | { name?: string; value: unknown }>) => { const { name, value } = e.target; if (name) { if (name.startsWith('address.')) { const addressField = name.split('.')[1]; setFormData(prev => ({ ...prev, address: { ...prev.address, [addressField]: value } as EmployeeProfileFormData['address'] })); } else { setFormData(prev => ({ ...prev, [name]: value as string })); } } };
  const handleDateChange = (date: Date | null, fieldName: string) => { setFormData(prev => ({ ...prev, [fieldName]: date ? date.toISOString() : undefined })); };
  const handleSave = async () => { if (!employeeId) return; setLoading(true); try { await updateEmployee(employeeId, formData); toast.success('Employee updated!'); setIsEditMode(false); await fetchEmployeeData(); } catch (err: any) { toast.error(err.response?.data?.message || 'Update failed.'); } finally { setLoading(false); } };
  const handleOpenResetPasswordModal = () => { setIsResetPasswordModalOpen(true); setNewPassword(''); setConfirmPassword(''); setPasswordError(''); };
  const handleCloseResetPasswordModal = () => { setIsResetPasswordModalOpen(false); };
  const handleResetPassword = async () => { if (newPassword !== confirmPassword) { setPasswordError('Passwords do not match.'); return; } if (newPassword.length < 6) { setPasswordError('Password must be at least 6 characters.'); return; } setPasswordError(''); try { if (!employeeId) return; await resetEmployeePassword(employeeId, newPassword); toast.success('Password reset!'); handleCloseResetPasswordModal(); } catch (err: any) { toast.error(err.response?.data?.message || 'Reset failed.'); } };
  const handleDownloadPdf = async () => { if (!employee) { toast.error("Employee data not available."); return; } const doc = new jsPDF(); doc.setFontSize(20); doc.text(`Employee Profile: ${employee.fullName}`, 14, 20); let currentY = 30; if (employee.photo) { try { const imageUrl = `${API_URL}/${employee.photo.replace(/\\/g, '/')}`; const response = await fetch(imageUrl); const blob = await response.blob(); const reader = new FileReader(); await new Promise<void>((resolve, reject) => { reader.onload = () => { doc.addImage(reader.result as string, 'JPEG', 15, currentY, 40, 40); resolve(); }; reader.onerror = reject; reader.readAsDataURL(blob); }); currentY += 50; } catch (imgError) { console.error("PDF Image Error:", imgError); } } const addSection = (title: string, data: (string | number)[][], startY: number) => { autoTable(doc, { head: [[title, '']], body: data, startY: startY, theme: 'grid', headStyles: { fillColor: [41, 128, 185], textColor: 255 }, columnStyles: { 0: { fontStyle: 'bold' } } }); return (doc as any).lastAutoTable.finalY + 10; }; const personalInfo = [ ['Email', employee.email], ['Contact', employee.personalContact || 'N/A'], ['Address', renderAddress()], ]; currentY = addSection("Personal Information", personalInfo, currentY); const workInfo = [ ['Department', employee.department], ['Job Title', employee.jobTitle], ['Status', employee.status], ]; currentY = addSection("Work Information", workInfo, currentY); if (tasks.length > 0) { doc.addPage(); doc.setFontSize(14); doc.text("Assigned Tasks", 14, 20); autoTable(doc, { head: [['Title', 'Status', 'Priority', 'Due Date']], body: tasks.map(t => [t.title, t.status, t.priority, formatDate(t.dueDate)]), startY: 25, }); } doc.save(`Profile_${employee.fullName}.pdf`); toast.success("Downloading PDF..."); };

  const handleOpenDialog = (type: DialogType) => { setDialogState({ open: true, type }); };
  const handleCloseDialog = () => { setDialogState({ open: false, type: null }); };

  const handleDialogSubmit = async (data: any) => {
    if (!employeeId) return;
    let apiCall;
    switch (dialogState.type) {
      case 'feedback': apiCall = addFeedback(employeeId, data); break;
      case 'rating': apiCall = addRating(employeeId, data); break;
      case 'promotion': apiCall = addPromotion(employeeId, data); break;
      default: return;
    }
    try { await apiCall; toast.success(`${dialogState.type?.charAt(0).toUpperCase() + dialogState.type!.slice(1)} added successfully!`); handleCloseDialog(); await fetchEmployeeData(); } catch (err: any) { toast.error(err.response?.data?.message || `Failed to add ${dialogState.type}.`); }
  };

  if (loading) { return ( <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '80vh' }}><CircularProgress /><Typography sx={{ ml: 2 }}>Loading...</Typography></Box> ); }
  if (error) { return ( <Box sx={{ p: 3 }}><Alert severity="error">{error}</Alert><Button onClick={() => navigate('/employees')} sx={{ mt: 2 }}>Back</Button></Box> ); }
  if (!employee) { return ( <Box sx={{ p: 3 }}><Typography variant="h6">Employee not found.</Typography><Button onClick={() => navigate('/employees')} sx={{ mt: 2 }}>Back</Button></Box> ); }

  const renderAddress = () => { if (!employee?.address) return 'N/A'; return [employee.address.street, employee.address.city, employee.address.state, employee.address.zipCode, employee.address.country].filter(Boolean).join(', '); };

  return (
    <LocalizationProvider dateAdapter={AdapterDateFns}>
      <Box sx={{ p: 3 }}>
        <Typography variant="h4" component="h1" gutterBottom> {employee.fullName} - Employee Details </Typography>
        <Tabs value={currentTab} onChange={handleTabChange}> <Tab label="Details" /> <Tab label="Tasks" /> </Tabs>

        {currentTab === 0 && (
          <Box sx={{ mt: 3 }}>
             <Card sx={{ mb: 3 }}>
              <CardContent>
                <Typography variant="h5" gutterBottom>Personal Information</Typography>
                <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, gap: 3 }}>
                  <Box sx={{ flexShrink: 0, mr: { sm: 3 }, textAlign: 'center' }}>
                    <img src={employee.photo ? `${API_URL}/${employee.photo.replace(/\\/g, '/')}` : '/default-avatar.png'} alt={employee.fullName} style={{ width: '120px', height: '120px', borderRadius: '50%', objectFit: 'cover' }} crossOrigin="anonymous" />
                  </Box>
                  <Box sx={{ flexGrow: 1 }}>
                    {isEditMode ? ( <> <TextField fullWidth margin="normal" label="Full Name" name="fullName" value={formData.fullName || ''} onChange={handleFormChange} /> <TextField fullWidth margin="normal" label="Email" name="email" value={formData.email || ''} onChange={handleFormChange} disabled /> <DatePicker label="Date of Birth" value={formData.dateOfBirth ? new Date(formData.dateOfBirth) : null} onChange={(date) => handleDateChange(date, 'dateOfBirth')} slotProps={{ textField: { fullWidth: true, margin: 'normal' } }} /> <TextField fullWidth margin="normal" label="Personal Contact" name="personalContact" value={formData.personalContact || ''} onChange={handleFormChange} /> <TextField fullWidth margin="normal" label="Street" name="address.street" value={formData.address?.street || ''} onChange={handleFormChange} /> <TextField fullWidth margin="normal" label="City" name="address.city" value={formData.address?.city || ''} onChange={handleFormChange} /> <TextField fullWidth margin="normal" label="State" name="address.state" value={formData.address?.state || ''} onChange={handleFormChange} /> <TextField fullWidth margin="normal" label="Zip Code" name="address.zipCode" value={formData.address?.zipCode || ''} onChange={handleFormChange} /> <TextField fullWidth margin="normal" label="Country" name="address.country" value={formData.address?.country || ''} onChange={handleFormChange} /> </> ) : ( <Box> <Typography variant="body1"><strong>Email:</strong> {employee.email}</Typography> <Typography variant="body1"><strong>Date of Birth:</strong> {formatDate(employee.dateOfBirth)}</Typography> <Typography variant="body1"><strong>Personal Contact:</strong> {employee.personalContact || 'N/A'}</Typography> <Typography variant="body1"><strong>Address:</strong> {renderAddress()}</Typography> </Box> )}
                  </Box>
                </Box>
              </CardContent>
            </Card>

            <Card sx={{ mb: 3 }}>
              <CardContent>
                <Typography variant="h5" gutterBottom>Work Information</Typography>
                {isEditMode ? ( <> <TextField fullWidth margin="normal" label="Department" name="department" value={formData.department || ''} onChange={handleFormChange} /> <TextField fullWidth margin="normal" label="Job Title" name="jobTitle" value={formData.jobTitle || ''} onChange={handleFormChange} /> <DatePicker label="Join Date" value={formData.joinDate ? new Date(formData.joinDate) : null} onChange={(date) => handleDateChange(date, 'joinDate')} slotProps={{ textField: { fullWidth: true, margin: 'normal' } }} disabled /> <FormControl fullWidth margin="normal"> <InputLabel id="status-label">Status</InputLabel> <Select labelId="status-label" name="status" value={formData.status || 'ACTIVE'} label="Status" onChange={(e) => handleFormChange(e as React.ChangeEvent<HTMLInputElement>)}> <MenuItem value={'ACTIVE'}>ACTIVE</MenuItem> <MenuItem value={'INACTIVE'}>INACTIVE</MenuItem> <MenuItem value={'ON_LEAVE'}>ON_LEAVE</MenuItem> <MenuItem value={'TERMINATED'}>TERMINATED</MenuItem> </Select> </FormControl> <TextField fullWidth margin="normal" label="Work Progress Notes" name="workProgressNotes" multiline rows={4} value={formData.workProgressNotes || ''} onChange={handleFormChange} /> </> ) : ( <Box> <Typography variant="body1"><strong>Department:</strong> {employee.department}</Typography> <Typography variant="body1"><strong>Job Title:</strong> {employee.jobTitle}</Typography> <Typography variant="body1"><strong>Join Date:</strong> {formatDate(employee.joinDate)}</Typography> <Typography variant="body1"><strong>Status:</strong> {employee.status}</Typography> <Typography variant="body1"><strong>Work Progress Notes:</strong> {employee.workProgressNotes || 'N/A'}</Typography> </Box> )}
              </CardContent>
            </Card>

            {isAdmin && ( <Stack direction="row" spacing={2} sx={{ mt: 3, flexWrap: 'wrap' }}> {isEditMode ? ( <> <Button variant="contained" onClick={handleSave} disabled={loading}> Save Changes </Button> <Button variant="outlined" onClick={() => setIsEditMode(false)} disabled={loading}> Cancel </Button> </> ) : ( <Button variant="contained" onClick={() => setIsEditMode(true)}> Edit Details </Button> )} <Button variant="outlined" color="warning" onClick={handleOpenResetPasswordModal}> Reset Password </Button> <Button variant="outlined" color="secondary" onClick={handleDownloadPdf} startIcon={<DownloadIcon />}> Download PDF </Button> </Stack> )}

            <Card sx={{ mt: 3, mb: 3 }}>
              <CardContent>
                <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1 }}>
                  <Typography variant="h5" gutterBottom>Promotion History</Typography>
                  {isAdmin && <Button size="small" startIcon={<AddCircleOutlineIcon />} onClick={() => handleOpenDialog('promotion')}>Add Promotion</Button>}
                </Stack>
                {employee.promotionHistory && employee.promotionHistory.length > 0 ? ( <List dense> {employee.promotionHistory.map((promo, index) => ( <ListItem key={index}> <ListItemText primary={`${formatDate(promo.date)}: Promoted to ${promo.newJobTitle}`} secondary={`From: ${promo.oldJobTitle} | Reason: ${promo.reason || 'N/A'}`} /> </ListItem> ))} </List> ) : ( <Typography variant="body2" color="text.secondary">No promotion history.</Typography> )}
              </CardContent>
            </Card>

            <Card sx={{ mt: 3, mb: 3 }}>
              <CardContent>
                <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1 }}>
                  <Typography variant="h5" gutterBottom>Employee Ratings</Typography>
                  {isAdmin && <Button size="small" startIcon={<AddCircleOutlineIcon />} onClick={() => handleOpenDialog('rating')}>Add Rating</Button>}
                </Stack>
                {employee.ratings && employee.ratings.length > 0 ? ( <List dense> {employee.ratings.map((rating, index) => ( <ListItem key={index}> <ListItemText primary={<Box sx={{ display: 'flex', alignItems: 'center' }}><MuiRating value={rating.score} readOnly size="small" sx={{ mr: 1 }} /> ({formatDate(rating.date)})</Box>} secondary={`Comment: ${rating.comments || 'No comments'} | By: ${typeof rating.reviewedBy === 'object' && rating.reviewedBy ? rating.reviewedBy.fullName : 'N/A'}`} /> </ListItem> ))} </List> ) : ( <Typography variant="body2" color="text.secondary">No ratings available.</Typography> )}
              </CardContent>
            </Card>

            <Card sx={{ mt: 3 }}>
              <CardContent>
                <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1 }}>
                  <Typography variant="h5" gutterBottom>Feedback</Typography>
                  {isAdmin && <Button size="small" startIcon={<AddCircleOutlineIcon />} onClick={() => handleOpenDialog('feedback')}>Add Feedback</Button>}
                </Stack>
                {employee.feedback && employee.feedback.length > 0 ? ( <List dense> {employee.feedback.map((fb, index) => ( <ListItem key={index}> <ListItemText primary={`${formatDate(fb.date)} (${fb.type})`} secondary={`"${fb.comment}" | By: ${typeof fb.givenBy === 'object' && fb.givenBy ? fb.givenBy.fullName : 'N/A'}`} /> </ListItem> ))} </List> ) : ( <Typography variant="body2" color="text.secondary">No feedback available.</Typography> )}
              </CardContent>
            </Card>
          </Box>
        )}

        {currentTab === 1 && ( <Box sx={{ mt: 3 }}> <Typography variant="h5" gutterBottom>Assigned Tasks</Typography> {tasks.length > 0 ? ( <List> {tasks.map((task) => ( <Card key={task._id} sx={{ mb: 2 }}> <CardContent> <Typography variant="h6">{task.title}</Typography> <Typography variant="body2" color="text.secondary">Status: {task.status} | Priority: {task.priority}</Typography> <Typography variant="body2">Due: {formatDate(task.dueDate)}</Typography> <Typography variant="body2">{task.description}</Typography> </CardContent> </Card> ))} </List> ) : ( <Typography variant="body1">No tasks assigned.</Typography> )} </Box> )}

        <Dialog open={isResetPasswordModalOpen} onClose={handleCloseResetPasswordModal}> <DialogTitle>Reset Employee Password</DialogTitle> <DialogContent> <DialogContentText> Enter a new password for {employee.fullName}. </DialogContentText> <TextField autoFocus margin="dense" label="New Password" type="password" fullWidth variant="outlined" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} error={!!passwordError} helperText={passwordError} sx={{ mt: 2 }} /> <TextField margin="dense" label="Confirm New Password" type="password" fullWidth variant="outlined" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} /> </DialogContent> <DialogActions> <Button onClick={handleCloseResetPasswordModal}>Cancel</Button> <Button onClick={handleResetPassword} variant="contained" color="primary"> Reset </Button> </DialogActions> </Dialog>

        <AddRecordDialog
          open={dialogState.open}
          dialogType={dialogState.type}
          onClose={handleCloseDialog}
          onSubmit={handleDialogSubmit}
          currentJobTitle={employee?.jobTitle}
        />
      </Box>
    </LocalizationProvider>
  );
}
