import React from 'react';
import {
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper,
  IconButton, Tooltip, Chip, Avatar, Typography, Box
} from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import { format } from 'date-fns';

import { Task } from '../services/taskService';

interface TaskTableProps {
  tasks: Task[];
  onEdit: (task: Task) => void;
  onDelete: (taskId: string) => void;
}

// --- FIX: Updated this function to handle all priority types ---
const getPriorityChipColor = (priority: Task['priority']) => {
  switch (priority) {
    case 'Urgent': return 'error';
    case 'High': return 'error';
    case 'Medium': return 'warning';
    case 'Low': return 'success';
    default: return 'default';
  }
};

const TaskTable: React.FC<TaskTableProps> = ({ tasks, onEdit, onDelete }) => {
  // ... (The rest of the component is the same)
  return (
    <TableContainer component={Paper}>
      <Table sx={{ minWidth: 650 }} aria-label="simple task table">
        <TableHead sx={{ bgcolor: 'action.hover' }}>
          <TableRow>
            <TableCell>Task Title</TableCell>
            <TableCell>Assignee</TableCell>
            <TableCell>Status</TableCell>
            <TableCell>Priority</TableCell>
            <TableCell>Due Date</TableCell>
            <TableCell align="right">Actions</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {tasks.map((task) => (
            <TableRow
              key={task._id}
              sx={{ '&:last-child td, &:last-child th': { border: 0 } }}
            >
              <TableCell component="th" scope="row">
                <Typography variant="body1" fontWeight="medium">{task.title}</Typography>
              </TableCell>
              <TableCell>
                {task.assignee ? (
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Avatar sx={{ width: 24, height: 24 }} src={task.assignee.photo} />
                    <Typography variant="body2">{task.assignee.fullName}</Typography>
                  </Box>
                ) : (
                  <Typography variant="body2" color="text.secondary">Unassigned</Typography>
                )}
              </TableCell>
              <TableCell>
                <Chip label={task.status} size="small" />
              </TableCell>
              <TableCell>
                {/* This now works correctly for all priorities */}
                <Chip label={task.priority} size="small" color={getPriorityChipColor(task.priority)} />
              </TableCell>
              <TableCell>
                {task.dueDate ? format(new Date(task.dueDate), 'MMM dd, yyyy') : 'N/A'}
              </TableCell>
              <TableCell align="right">
                <Tooltip title="Edit Task">
                  <IconButton onClick={() => onEdit(task)} size="small">
                    <EditIcon fontSize="small" />
                  </IconButton>
                </Tooltip>
                <Tooltip title="Delete Task">
                  <IconButton onClick={() => onDelete(task._id)} size="small" color="error">
                    <DeleteIcon fontSize="small" />
                  </IconButton>
                </Tooltip>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
};

export default TaskTable;
