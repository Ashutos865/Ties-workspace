import { useEffect, useState } from 'react';
import {
  Dialog, DialogTitle, DialogContent, DialogActions,
  Button, TextField, Box, Typography,
  FormControl, InputLabel, Select, MenuItem, CircularProgress
} from '@mui/material';
// --- MODIFIED: Added FieldErrors for the validation handler ---
import { useForm, Controller, FieldErrors } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast from 'react-hot-toast';

import { getAssignableEmployees, AssignableEmployee } from '../services/employeeService';
import { Task, TaskFormData } from '../services/taskService';

// Validation Schemas (Unchanged)
const fullTaskSchema = z.object({
  title: z.string().min(2, 'Title is required'),
  description: z.string().optional(),
  status: z.enum(['To Do', 'In Progress', 'In Review', 'Done']),
  priority: z.enum(['Low', 'Medium', 'High', 'Urgent']),
  dueDate: z.string().optional(),
  assignee: z.string().min(1, 'Assignee is required'),
  team: z.string().optional(),
});
const descriptionOnlySchema = z.object({
  description: z.string().optional(),
});

interface TaskFormModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: Partial<TaskFormData>) => void;
  taskToEdit?: Task | null;
  mode?: 'full' | 'descriptionOnly';
}

export default function TaskFormModal({ open, onClose, onSubmit, taskToEdit, mode = 'full' }: TaskFormModalProps) {
  const isEditMode = !!taskToEdit;
  const isDescriptionOnlyMode = isEditMode && mode === 'descriptionOnly';
  const currentSchema = isDescriptionOnlyMode ? descriptionOnlySchema : fullTaskSchema;

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
    control,
  } = useForm<Partial<TaskFormData>>({
    resolver: zodResolver(currentSchema),
    defaultValues: {
      title: '',
      description: '',
      status: 'To Do',
      priority: 'Medium',
      dueDate: '',
      assignee: '',
      team: '',
    }
  });

  useEffect(() => {
    if (open) {
      if (taskToEdit) {
        // When editing, reset the form with the task's data
        reset({
          title: taskToEdit.title,
          description: taskToEdit.description || '',
          status: taskToEdit.status,
          priority: taskToEdit.priority,
          dueDate: taskToEdit.dueDate ? new Date(taskToEdit.dueDate).toISOString().split('T')[0] : '',
          assignee: taskToEdit.assignee?._id || '',
          // --- FIX: A critical typo was corrected here. It was 'taskToToEdit.team' ---
          team: taskToEdit.team || '',
        });
      } else {
        // When creating, reset to the initial default values
        reset({
          title: '', description: '', status: 'To Do', priority: 'Medium',
          dueDate: '', assignee: '', team: ''
        });
      }
    }
  }, [open, taskToEdit, reset]);

  const [assignableEmployees, setAssignableEmployees] = useState<AssignableEmployee[]>([]);
  const [loadingEmployees, setLoadingEmployees] = useState(true);

  useEffect(() => {
    if (open && mode === 'full') {
      const fetchEmployees = async () => {
        setLoadingEmployees(true);
        try {
          const data = await getAssignableEmployees();
          setAssignableEmployees(data);
        } catch {
          toast.error('Failed to load employees for assignment.');
        } finally {
          setLoadingEmployees(false);
        }
      };
      fetchEmployees();
    }
  }, [open, mode]);

  const handleInternalSubmit = (data: Partial<TaskFormData>) => {
    const dataToSubmit = isDescriptionOnlyMode ? { description: data.description } : data;
    onSubmit(dataToSubmit);
  };
  
  // --- IMPROVEMENT: Added an error handler for failed form validation ---
  const onValidationErrors = (error: FieldErrors) => {
    console.error("Form Validation Errors:", error);
    toast.error("Please ensure all required fields are filled out correctly.");
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>
        {isDescriptionOnlyMode ? 'Add Note to Task' : (isEditMode ? 'Edit Task' : 'Create New Task')}
      </DialogTitle>
      {/* --- MODIFIED: Added the onValidationErrors handler to handleSubmit --- */}
      <Box component="form" onSubmit={handleSubmit(handleInternalSubmit, onValidationErrors)} noValidate>
        <DialogContent>
          <TextField margin="dense" label="Task Title" fullWidth {...register('title')} error={!!errors.title} helperText={errors.title?.message as string} disabled={isDescriptionOnlyMode} />
          <TextField margin="dense" label="Description / Notes" fullWidth multiline rows={4} {...register('description')} error={!!errors.description} helperText={errors.description?.message as string} />
          
          <FormControl fullWidth margin="dense" disabled={isDescriptionOnlyMode}>
            <InputLabel>Status</InputLabel>
            <Controller
              name="status"
              control={control}
              render={({ field }) => (
                <Select {...field} label="Status">
                  <MenuItem value="To Do">To Do</MenuItem>
                  <MenuItem value="In Progress">In Progress</MenuItem>
                  <MenuItem value="In Review">In Review</MenuItem>
                  <MenuItem value="Done">Done</MenuItem>
                </Select>
              )}
            />
          </FormControl>

          <FormControl fullWidth margin="dense" disabled={isDescriptionOnlyMode}>
            <InputLabel>Priority</InputLabel>
            <Controller
                name="priority"
                control={control}
                render={({ field }) => (
                    <Select {...field} label="Priority">
                        <MenuItem value="Low">Low</MenuItem>
                        <MenuItem value="Medium">Medium</MenuItem>
                        <MenuItem value="High">High</MenuItem>
                        <MenuItem value="Urgent">Urgent</MenuItem>
                    </Select>
                )}
            />
          </FormControl>

          <TextField margin="dense" label="Due Date" type="date" fullWidth InputLabelProps={{ shrink: true }} {...register('dueDate')} disabled={isDescriptionOnlyMode} />

          {mode === 'full' && (
            loadingEmployees ? <CircularProgress sx={{ my: 2 }} /> : (
              <FormControl fullWidth margin="dense" error={!!errors.assignee}>
                <InputLabel>Assign To</InputLabel>
                <Controller
                    name="assignee"
                    control={control}
                    render={({ field }) => (
                        <Select {...field} label="Assign To">
                          {assignableEmployees.map((emp) => (
                            <MenuItem key={emp._id} value={emp._id}>{emp.fullName}</MenuItem>
                          ))}
                        </Select>
                    )}
                />
                {errors.assignee && <Typography color="error" variant="caption">{errors.assignee.message as string}</Typography>}
              </FormControl>
            )
          )}
          
          <TextField margin="dense" label="Team (Optional)" fullWidth {...register('team')} disabled={isDescriptionOnlyMode} />
        </DialogContent>
        <DialogActions sx={{ p: '0 24px 16px' }}>
          <Button onClick={onClose} color="inherit" disabled={isSubmitting}>Cancel</Button>
          <Button type="submit" variant="contained" disabled={isSubmitting}>
            {isSubmitting ? <CircularProgress size={24} color="inherit" /> : (isDescriptionOnlyMode ? 'Save Note' : (isEditMode ? 'Update Task' : 'Create Task'))}
          </Button>
        </DialogActions>
      </Box>
    </Dialog>
  );
}
