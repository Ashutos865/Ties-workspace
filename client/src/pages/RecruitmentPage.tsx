import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Box, Typography, Button, CircularProgress, Alert, Table, TableBody,
  TableCell, TableContainer, TableHead, TableRow, Paper, Chip,
  IconButton, Stack
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import VisibilityIcon from '@mui/icons-material/Visibility';
import toast from 'react-hot-toast';

import { getAllJobs, createJob, updateJob, deleteJob, Job, JobFormData } from '../services/jobService';
import JobFormModal from '../components/recruitment/JobFormModal';
// --- 1. IMPORT THE NEW DIALOG COMPONENT ---
import ConfirmationDialog from '../components/common/ConfirmationDialog';

const getStatusChipColor = (status: Job['status']) => {
  switch (status) {
    case 'Open': return 'success';
    case 'Closed': return 'error';
    case 'Archived': return 'default';
    default: return 'default';
  }
};

export default function RecruitmentPage() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [isModalOpen, setModalOpen] = useState(false);
  const [editingJob, setEditingJob] = useState<Job | null>(null);
  
  // --- 2. PREPARE STATE FOR THE CONFIRMATION DIALOG ---
  const [jobToDelete, setJobToDelete] = useState<Job | null>(null);
  const [isConfirmOpen, setConfirmOpen] = useState(false);

  const fetchJobs = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await getAllJobs();
      setJobs(data);
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to fetch job openings.';
      toast.error(errorMessage);
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, []);

  const handleOpenModal = (jobToEdit: Job | null = null) => {
    setEditingJob(jobToEdit);
    setModalOpen(true);
  };
  
  const handleCloseModal = () => {
    setEditingJob(null);
    setModalOpen(false);
  };

  const handleFormSubmit = async (data: JobFormData) => {
    const isEditing = editingJob !== null;
    const apiCall = isEditing ? updateJob(editingJob._id, data) : createJob(data);
    const toastMessages = {
      loading: isEditing ? 'Updating job...' : 'Creating job...',
      success: isEditing ? 'Job updated successfully!' : 'Job created successfully!',
      error: (err: any) => err.response?.data?.message || `Failed to ${isEditing ? 'update' : 'create'} job.`,
    };

    try {
      toast.promise(apiCall, toastMessages);
      // Fetch the full list again to ensure data consistency
      await apiCall;
      fetchJobs();
      handleCloseModal();
    } catch (err) {
      console.error("Submission failed:", err);
    }
  };

  // --- 3. UPDATE HANDLERS FOR DELETION FLOW ---
  const handleDeleteClick = (job: Job) => {
    setJobToDelete(job); // Set which job to delete
    setConfirmOpen(true); // Open the confirmation dialog
  };

  const handleCloseConfirm = () => {
    setJobToDelete(null); // Clear the job to delete
    setConfirmOpen(false); // Close the dialog
  };

  const handleConfirmDelete = async () => {
    if (!jobToDelete) return;

    try {
      await toast.promise(deleteJob(jobToDelete._id), {
        loading: 'Deleting job...',
        success: `Job "${jobToDelete.title}" deleted.`,
        error: (err) => err.response?.data?.message || 'Failed to delete job.'
      });
      // Update UI by removing the job from the list
      setJobs(jobs.filter(j => j._id !== jobToDelete._id));
    } catch (err) {
      console.error('Delete failed:', err);
    } finally {
      handleCloseConfirm(); // Close the dialog whether it succeeded or failed
    }
  };

  const renderContent = () => {
    if (loading) {
      return <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}><CircularProgress /></Box>;
    }
    if (error && jobs.length === 0) {
      return <Alert severity="error" sx={{ mt: 2 }}>{error}</Alert>;
    }
    if (!loading && jobs.length === 0) {
      return (
        <Typography sx={{ mt: 4, textAlign: 'center', color: 'text.secondary' }}>
          No job openings found. Click "Create New Job" to get started.
        </Typography>
      );
    }
    return (
      <TableContainer component={Paper} sx={{ mt: 3 }}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell sx={{ fontWeight: 'bold' }}>Job Title</TableCell>
              <TableCell sx={{ fontWeight: 'bold' }}>Status</TableCell>
              <TableCell align="center" sx={{ fontWeight: 'bold' }}>Applicants</TableCell>
              <TableCell sx={{ fontWeight: 'bold' }}>Created On</TableCell>
              <TableCell sx={{ fontWeight: 'bold', textAlign: 'center' }}>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {jobs.map((job) => (
              <TableRow key={job._id} hover>
                <TableCell>{job.title}</TableCell>
                <TableCell>
                  <Chip label={job.status} color={getStatusChipColor(job.status)} size="small" />
                </TableCell>
                <TableCell align="center">{job.applicantCount}</TableCell>
                <TableCell>{new Date(job.createdAt).toLocaleDateString()}</TableCell>
                <TableCell align="center">
                  <Stack direction="row" spacing={0} justifyContent="center">
                    <IconButton component={Link} to={`/recruitment/${job._id}`} color="primary" aria-label="view job">
                      <VisibilityIcon />
                    </IconButton>
                    <IconButton color="secondary" aria-label="edit job" onClick={() => handleOpenModal(job)}>
                      <EditIcon />
                    </IconButton>
                    <IconButton color="error" aria-label="delete job" onClick={() => handleDeleteClick(job)}>
                      <DeleteIcon />
                    </IconButton>
                  </Stack>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    );
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" component="h1" sx={{ fontWeight: 'bold' }}>
          Recruitment
        </Typography>
        <Button variant="contained" startIcon={<AddIcon />} onClick={() => handleOpenModal()}>
          Create New Job
        </Button>
      </Box>

      {renderContent()}

      <JobFormModal
        open={isModalOpen}
        onClose={handleCloseModal}
        onSubmit={handleFormSubmit}
        initialData={editingJob}
      />
      
      {/* --- 4. ADD THE CONFIRMATION DIALOG TO THE PAGE --- */}
      <ConfirmationDialog
        open={isConfirmOpen}
        onClose={handleCloseConfirm}
        onConfirm={handleConfirmDelete}
        title="Confirm Deletion"
        description={`Are you sure you want to permanently delete the job posting for "${jobToDelete?.title}"? This action cannot be undone.`}
        confirmText="Delete"
      />
    </Box>
  );
}
