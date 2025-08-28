import { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  CircularProgress,
  Alert,
  Button,
  Dialog,
  DialogActions, DialogContent, DialogContentText, DialogTitle,
  ToggleButtonGroup, ToggleButton
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import ViewListIcon from '@mui/icons-material/ViewList';
import ViewModuleIcon from '@mui/icons-material/ViewModule';
import toast from 'react-hot-toast';

import TaskFormModal from '../components/TaskFormModal';
import TaskBoard from '../components/TaskBoard';
import TaskTable from '../components/TaskTable'; 

import { getTasks, createTask, updateTask, deleteTask, updateTaskStatus } from '../services/taskService';
import { Task, TaskFormData } from '../services/taskService';
import { useAuthStore } from '../store/auth.store';

export default function TasksPage() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'board' | 'table'>('board');
  const [isModalOpen, setModalOpen] = useState(false);
  const [taskToEdit, setTaskToEdit] = useState<Task | null>(null);
  const [editMode, setEditMode] = useState<'full' | 'descriptionOnly'>('full');
  const [isConfirmOpen, setConfirmOpen] = useState(false);
  const [taskToDeleteId, setTaskToDeleteId] = useState<string | null>(null);
  const { user } = useAuthStore();
  const isManagerOrAdmin = user?.role === 'ADMIN' || user?.role === 'MANAGER';

  // --- THE FIX: 'event' is now '_event' to remove the warning ---
  const handleViewChange = (
    _event: React.MouseEvent<HTMLElement>,
    newViewMode: 'board' | 'table' | null,
  ) => {
    if (newViewMode !== null) {
      setViewMode(newViewMode);
    }
  };

  const fetchTasks = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await getTasks();
      setTasks(data);
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to fetch tasks.');
      setError(err.message || 'An error occurred while fetching tasks.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  const handleOpenCreateModal = () => {
    setTaskToEdit(null);
    setEditMode('full');
    setModalOpen(true);
  };
  
  const handleOpenEditModal = (task: Task) => {
    setTaskToEdit(task);
    setEditMode('full');
    setModalOpen(true);
  };
  
  const handleOpenDescriptionModal = (task: Task) => {
    setTaskToEdit(task);
    setEditMode('descriptionOnly');
    setModalOpen(true);
  };

  const handleCloseModal = () => {
    setModalOpen(false);
    setTaskToEdit(null);
  };

  const handleOpenConfirm = (taskId: string) => {
    setTaskToDeleteId(taskId);
    setConfirmOpen(true);
  };
  
  const handleCloseConfirm = () => {
    setTaskToDeleteId(null);
    setConfirmOpen(false);
  };

  const handleFormSubmit = async (data: Partial<TaskFormData>) => {
    try {
      if (!taskToEdit) {
        const newTask = await createTask(data as TaskFormData);
        setTasks(prev => [newTask, ...prev]);
        toast.success('Task created successfully!');
      } else {
        const updatedTask = await updateTask(taskToEdit._id, data);
        setTasks(prev => prev.map(t => (t._id === updatedTask._id ? updatedTask : t)));
        toast.success('Task updated successfully!');
      }
      handleCloseModal();
    } catch (err: any) {
      toast.error(err.response?.data?.message || `Failed to save the task.`);
    }
  };

  const handleDeleteTask = async () => {
    if (!taskToDeleteId) return;
    try {
      await deleteTask(taskToDeleteId);
      setTasks(prev => prev.filter(t => t._id !== taskToDeleteId));
      toast.success('Task deleted successfully!');
      handleCloseConfirm();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to delete task.');
    }
  };

  const handleTaskStatusChange = async (taskId: string, newStatus: Task['status']) => {
    const originalTasks = [...tasks];
    setTasks(prevTasks => prevTasks.map(task => task._id === taskId ? { ...task, status: newStatus } : task));
    try {
      const updatedTaskFromServer = await updateTaskStatus(taskId, newStatus);
      setTasks(prevTasks => prevTasks.map(task => task._id === updatedTaskFromServer._id ? updatedTaskFromServer : task));
      toast.success('Task status updated!');
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to update status.';
      toast.error(`${errorMessage} Reverting changes.`);
      setTasks(originalTasks);
    }
  };

  const renderContent = () => {
    if (loading) return <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}><CircularProgress /></Box>;
    if (error) return <Alert severity="error" sx={{ mt: 2 }}>{error}</Alert>;
    if (tasks.length === 0) {
      return (
        <Typography sx={{ mt: 2 }}>
          {isManagerOrAdmin ? 'No tasks found. Click "Add Task" to create one.' : 'You have no tasks assigned to you.'}
        </Typography>
      );
    }
    
    if (viewMode === 'board') {
      return (
        <TaskBoard 
          tasks={tasks} 
          onDragEnd={handleTaskStatusChange} 
          onEditTask={isManagerOrAdmin ? handleOpenEditModal : undefined} 
          onDeleteTask={isManagerOrAdmin ? handleOpenConfirm : undefined}
          onEditDescription={!isManagerOrAdmin ? handleOpenDescriptionModal : undefined}
        />
      );
    } else {
      return (
        <TaskTable 
          tasks={tasks} 
          onEdit={isManagerOrAdmin ? handleOpenEditModal : handleOpenDescriptionModal} 
          onDelete={isManagerOrAdmin ? handleOpenConfirm : () => { toast.error("You are not authorized to delete tasks."); }}
        />
      );
    }
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" component="h1" sx={{ fontWeight: 'bold' }}>
          {isManagerOrAdmin ? 'Task Management' : 'My Assigned Tasks'}
        </Typography>
        <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
          <ToggleButtonGroup
            value={viewMode}
            exclusive
            onChange={handleViewChange}
            aria-label="task view mode"
          >
            <ToggleButton value="board" aria-label="board view">
              <ViewListIcon />
            </ToggleButton>
            <ToggleButton value="table" aria-label="table view">
              <ViewModuleIcon />
            </ToggleButton>
          </ToggleButtonGroup>
          {isManagerOrAdmin && (
            <Button variant="contained" startIcon={<AddIcon />} onClick={handleOpenCreateModal}>
              Add Task
            </Button>
          )}
        </Box>
      </Box>

      {renderContent()}

      <TaskFormModal
        open={isModalOpen}
        onClose={handleCloseModal}
        onSubmit={handleFormSubmit}
        taskToEdit={taskToEdit}
        mode={editMode}
      />
      <Dialog open={isConfirmOpen} onClose={handleCloseConfirm}>
        <DialogTitle>Confirm Delete</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Are you sure you want to delete this task? This action cannot be undone.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseConfirm} color="inherit">Cancel</Button>
          <Button onClick={handleDeleteTask} color="error" variant="contained" autoFocus>Delete</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
