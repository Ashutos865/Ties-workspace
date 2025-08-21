import React, { useEffect, useState } from 'react';
import {
  Dialog, DialogTitle, DialogContent, DialogActions, Button, TextField, Box,
  FormControl, InputLabel, Select, MenuItem, FormHelperText, CircularProgress
} from '@mui/material';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Job, JobFormData, getJobById } from '../../services/jobService';
import toast from 'react-hot-toast';

const jobFormSchema = z.object({
  title: z.string().min(3, 'Title is required'),
  department: z.string().min(2, 'Department is required'),
  location: z.string().min(2, 'Location is required'),
  jobType: z.enum(['Full-time', 'Part-time', 'Internship', 'Contract']),
  reportingTo: z.string().optional(),
  description: z.string().min(20, 'A detailed description is required'),
  benefits: z.string().optional(),
  status: z.enum(['Open', 'Closed', 'Archived']),
});

interface JobFormModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: JobFormData) => void;
  initialData?: Job | null;
}

const JobFormModal: React.FC<JobFormModalProps> = ({ open, onClose, onSubmit, initialData }) => {
  const isEditMode = !!initialData;
  // --- FIX: Removed the unused 'jobDetails' state ---
  const [loadingDetails, setLoadingDetails] = useState<boolean>(false);

  const {
    handleSubmit,
    control,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<JobFormData>({
    resolver: zodResolver(jobFormSchema),
    defaultValues: {
      title: '', department: '', location: '', jobType: 'Full-time',
      reportingTo: '', description: '', benefits: '', status: 'Open'
    }
  });

  useEffect(() => {
    if (open) {
      if (isEditMode && initialData) {
        setLoadingDetails(true);
        getJobById(initialData._id)
          .then(data => {
            // Directly reset the form with fetched data
            reset({
              title: data.title || '',
              department: data.department || '',
              location: data.location || '',
              jobType: data.jobType || 'Full-time',
              reportingTo: data.reportingTo || '',
              description: data.description || '',
              benefits: data.benefits || '',
              status: data.status || 'Open',
            });
          })
          .catch(() => toast.error("Failed to load job details for editing."))
          .finally(() => setLoadingDetails(false));
      } else {
        // Reset to empty defaults for creating a new job
        reset({
          title: '', department: '', location: '', jobType: 'Full-time',
          reportingTo: '', description: '', benefits: '', status: 'Open'
        });
      }
    }
  }, [open, initialData, reset, isEditMode]);

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle sx={{ fontWeight: 'bold' }}>
        {isEditMode ? 'Edit Job Opening' : 'Create New Job Opening'}
      </DialogTitle>
      {loadingDetails ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
          <CircularProgress />
        </Box>
      ) : (
        <Box component="form" onSubmit={handleSubmit(onSubmit)} noValidate>
          <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2.5, pt: 1 }}>
            {/* Form fields remain the same */}
            <Controller name="title" control={control} render={({ field }) => <TextField {...field} label="Job Title" fullWidth required error={!!errors.title} helperText={errors.title?.message} />} />
            <Controller name="department" control={control} render={({ field }) => <TextField {...field} label="Department" fullWidth required error={!!errors.department} helperText={errors.department?.message} />} />
            <FormControl fullWidth required error={!!errors.jobType}>
              <InputLabel id="job-type-select-label">Job Type</InputLabel>
              <Controller name="jobType" control={control} render={({ field }) => ( <Select labelId="job-type-select-label" label="Job Type" {...field}> <MenuItem value="Full-time">Full-time</MenuItem> <MenuItem value="Part-time">Part-time</MenuItem> <MenuItem value="Internship">Internship</MenuItem> <MenuItem value="Contract">Contract</MenuItem> </Select> )} />
              {errors.jobType && <FormHelperText error>{errors.jobType.message}</FormHelperText>}
            </FormControl>
            <Controller name="location" control={control} render={({ field }) => <TextField {...field} label="Location" fullWidth required error={!!errors.location} helperText={errors.location?.message} />} />
            <Controller name="description" control={control} render={({ field }) => <TextField {...field} label="Job Description" fullWidth multiline rows={4} required error={!!errors.description} helperText={errors.description?.message} />} />
            <Controller name="reportingTo" control={control} render={({ field }) => <TextField {...field} label="Reporting To (Optional)" fullWidth />} />
            <Controller name="benefits" control={control} render={({ field }) => <TextField {...field} label="Benefits (Optional)" fullWidth />} />
            <FormControl fullWidth required error={!!errors.status}>
              <InputLabel id="status-select-label">Status</InputLabel>
              <Controller name="status" control={control} render={({ field }) => ( <Select labelId="status-select-label" label="Status" {...field}> <MenuItem value="Open">Open</MenuItem> <MenuItem value="Closed">Closed</MenuItem> <MenuItem value="Archived">Archived</MenuItem> </Select> )} />
              {errors.status && <FormHelperText error>{errors.status.message}</FormHelperText>}
            </FormControl>
          </DialogContent>
          <DialogActions sx={{ p: '16px 24px' }}>
            <Button onClick={onClose} color="inherit" disabled={isSubmitting}>Cancel</Button>
            <Button type="submit" variant="contained" disabled={isSubmitting}>
              {isSubmitting ? 'Saving...' : (isEditMode ? 'Save Changes' : 'Create Job')}
            </Button>
          </DialogActions>
        </Box>
      )}
    </Dialog>
  );
};

export default JobFormModal;
