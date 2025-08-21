// client/src/components/employees/AddEmployeeModal.tsx

import {
  Modal, Box, Typography, TextField, Button,
  FormControl, InputLabel, Select, MenuItem,
} from '@mui/material';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useEffect } from 'react';

// Correct relative path for employeeService
import { EmployeeRegistrationData } from '../../services/employeeService';

// Define allowed literal values for roles
const allowedRoles = ['EMPLOYEE', 'MANAGER', 'ADMIN'] as const;

// Zod schema for the Add Employee form. This schema validates the raw form input.
// Note: 'confirmPassword' is included for form validation but explicitly excluded from API call.
const addEmployeeFormSchema = z.object({
  fullName: z.string().min(2, 'Full name is required'),
  email: z.string().email('A valid email is required'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  confirmPassword: z.string().min(6, 'Please confirm the password'),
  department: z.string().min(2, 'Department is required'),
  jobTitle: z.string().min(2, 'Job title is required'),
  // Validate role using string.refine to ensure it's one of the allowed roles
  role: z.string().refine((val) => allowedRoles.includes(val as 'ADMIN' | 'MANAGER' | 'EMPLOYEE'), { 
    message: "Please select a valid role (EMPLOYEE, MANAGER, or ADMIN)" 
  }),
  teams: z.string().optional(), // Teams input is a single string (e.g., "Team A, Team B")
}).refine((data) => data.password === data.confirmPassword, { // Custom refinement for password match
  message: 'Passwords do not match',
  path: ['confirmPassword'],
});

// Type inferred from the form schema. This is the type of 'data' received by onSubmit.
export type AddEmployeeFormData = z.infer<typeof addEmployeeFormSchema>;

interface AddEmployeeModalProps {
  open: boolean;
  onClose: () => void;
  // onAddEmployee expects the fully prepared EmployeeRegistrationData for the API
  onAddEmployee: (data: EmployeeRegistrationData) => void;
}

const style = {
  position: 'absolute' as const,
  top: '50%', left: '50%',
  transform: 'translate(-50%, -50%)',
  width: 400, bgcolor: 'background.paper',
  boxShadow: 24, p: 4, borderRadius: 2,
};

export default function AddEmployeeModal({ open, onClose, onAddEmployee }: AddEmployeeModalProps) {
  const {
    register, handleSubmit, control,
    formState: { errors }, reset,
  } = useForm<AddEmployeeFormData>({
    resolver: zodResolver(addEmployeeFormSchema),
    defaultValues: { // Set initial values for form fields
      fullName: '', email: '', password: '', confirmPassword: '',
      department: '', jobTitle: '', role: 'EMPLOYEE', teams: ''
    }
  });

  // This function takes the validated form data and transforms it into the API-expected format
  const onSubmit = (data: AddEmployeeFormData) => {
    const apiReadyData: EmployeeRegistrationData = {
      ...data, // All fields from AddEmployeeFormData are copied
      // Explicitly cast 'role' to its literal type as required by EmployeeRegistrationData
      role: data.role as 'EMPLOYEE' | 'MANAGER' | 'ADMIN', 
      // Convert the 'teams' string (e.g., "Team A, Team B") into a string array
      teams: data.teams ? data.teams.split(',').map(s => s.trim()).filter(Boolean) : [],
      // 'status' and 'joinDate' are not part of this form, typically handled by backend defaults or separate process
      // If needed, they'd be explicitly added here with a default or user input
      status: 'ACTIVE', // Assuming new employees are active by default
    };
    onAddEmployee(apiReadyData); // Pass the API-ready data to the parent component
  };

  // Reset form when the modal is closed
  useEffect(() => { if (!open) reset(); }, [open, reset]);

  return (
    <Modal open={open} onClose={onClose} aria-labelledby="add-employee-modal-title">
      <Box component="form" onSubmit={handleSubmit(onSubmit)} sx={style} noValidate>
        <Typography id="add-employee-modal-title" variant="h6" component="h2" sx={{ mb: 2 }}>
          Add New Employee
        </Typography>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          <TextField autoFocus label="Full Name" fullWidth {...register('fullName')} error={!!errors.fullName} helperText={errors.fullName?.message} />
          <TextField label="Email" type="email" fullWidth {...register('email')} error={!!errors.email} helperText={errors.email?.message} />
          <TextField label="Password" type="password" fullWidth {...register('password')} error={!!errors.password} helperText={errors.password?.message} />
          <TextField label="Confirm Password" type="password" fullWidth {...register('confirmPassword')} error={!!errors.confirmPassword} helperText={errors.confirmPassword?.message} />
          <TextField label="Department" fullWidth {...register('department')} error={!!errors.department} helperText={errors.department?.message} />
          <TextField label="Job Title" fullWidth {...register('jobTitle')} error={!!errors.jobTitle} helperText={errors.jobTitle?.message} />
          {/* Controller is used for MUI Select components with react-hook-form */}
          <Controller
            name="role"
            control={control}
            render={({ field }) => (
              <FormControl fullWidth error={!!errors.role}>
                <InputLabel>Role</InputLabel>
                <Select label="Role" {...field}>
                  {allowedRoles.map(role => <MenuItem key={role} value={role}>{role}</MenuItem>)}
                </Select>
                {errors.role && <Typography color="error" variant="caption" sx={{ pl: 2, pt: 0.5 }}>{errors.role.message}</Typography>}
              </FormControl>
            )}
          />
          <TextField label="Teams (comma-separated)" fullWidth {...register('teams')} error={!!errors.teams} helperText={errors.teams?.message} />
        </Box>
        <Box sx={{ mt: 3, display: 'flex', justifyContent: 'flex-end', gap: 1 }}>
          <Button onClick={onClose}>Cancel</Button>
          <Button type="submit" variant="contained">Add Employee</Button>
        </Box>
      </Box>
    </Modal>
  );
}
