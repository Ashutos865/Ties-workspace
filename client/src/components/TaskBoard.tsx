// client/src/components/TaskBoard.tsx

import React from 'react';
import { DragDropContext, Droppable, Draggable, DropResult } from '@hello-pangea/dnd';
import { Box, Typography, Paper, Card, CardContent, Chip, IconButton, Avatar, Stack } from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import NoteAddIcon from '@mui/icons-material/NoteAdd';
import { Task } from '../services/taskService';
import { useAuthStore } from '../store/auth.store';

const API_URL = 'http://localhost:5000';

interface TaskBoardProps {
  tasks: Task[];
  onDragEnd: (taskId: string, newStatus: Task['status']) => void;
  onEditTask?: (task: Task) => void;
  onDeleteTask?: (taskId: string) => void;
  onEditDescription?: (task: Task) => void;
}

type TTaskColumn = Task['status'] | 'Overdue';
const COLUMN_ORDER: TTaskColumn[] = ['Overdue', 'To Do', 'In Progress', 'In Review', 'Done'];

const getPriorityColor = (priority: Task['priority']) => {
  switch (priority) {
    case 'Urgent': return 'error';
    case 'High': return 'warning';
    case 'Medium': return 'primary';
    case 'Low': return 'info';
    default: return 'default';
  }
};

const TaskBoard: React.FC<TaskBoardProps> = ({ tasks, onDragEnd, onEditTask, onDeleteTask, onEditDescription }) => {
  const { user } = useAuthStore();
  const isManagerOrAdmin = user?.role === 'ADMIN' || user?.role === 'MANAGER';

  const getTasksForColumn = (column: TTaskColumn) => {
    const now = new Date();
    if (column === 'Overdue') {
      return tasks.filter(task => task.dueDate && new Date(task.dueDate) < now && task.status !== 'Done');
    }
    return tasks.filter(task => {
      const isOverdue = task.dueDate && new Date(task.dueDate) < now && task.status !== 'Done';
      return task.status === column && !isOverdue;
    });
  };

  const handleDragEnd = (result: DropResult) => {
    const { destination, source, draggableId } = result;
    if (!destination || destination.droppableId === 'Overdue') return;
    if (destination.droppableId === source.droppableId) return;

    const draggedTask = tasks.find(task => task._id === draggableId);
    if (draggedTask) {
      onDragEnd(draggedTask._id, destination.droppableId as Task['status']);
    }
  };

  return (
    <DragDropContext onDragEnd={handleDragEnd}>
      <Box display="flex" gap={2} sx={{ overflowX: 'auto', pb: 2 }}>
        {COLUMN_ORDER.map((columnId) => (
          <Box key={columnId} sx={{ minWidth: 300, flex: '1 0 auto' }}>
            <Paper elevation={3} sx={{ p: 2, height: '100%', display: 'flex', flexDirection: 'column', backgroundColor: columnId === 'Overdue' ? '#FFFBEB' : '#f4f5f7' }}>
              <Typography variant="h6" component="h2" gutterBottom align="center" sx={{ fontWeight: 'bold', color: columnId === 'Overdue' ? 'error.main' : 'text.primary' }}>
                {columnId} ({getTasksForColumn(columnId).length})
              </Typography>
              <Droppable droppableId={columnId} isDropDisabled={columnId === 'Overdue'}>
                {(provided) => (
                  <Box ref={provided.innerRef} {...provided.droppableProps} sx={{ flexGrow: 1, minHeight: 150, p: 1, borderRadius: 1 }}>
                    {getTasksForColumn(columnId).map((task, index) => (
                      <Draggable key={task._id} draggableId={task._id} index={index}>
                        {(providedDraggable, snapshot) => (
                          <Card ref={providedDraggable.innerRef} {...providedDraggable.draggableProps} {...providedDraggable.dragHandleProps} sx={{ mb: 1.5, backgroundColor: snapshot.isDragging ? '#E3F2FD' : 'white', boxShadow: 3 }}>
                            <CardContent sx={{ pb: '16px !important' }}>
                              <Stack direction="row" justifyContent="space-between" alignItems="flex-start">
                                <Typography variant="body1" sx={{ fontWeight: 'medium', mb: 0.5 }}>{task.title}</Typography>
                                <Stack direction="row">
                                  {isManagerOrAdmin ? (
                                    <>
                                      <IconButton size="small" onClick={() => onEditTask?.(task)}><EditIcon fontSize="small" color="primary" /></IconButton>
                                      <IconButton size="small" onClick={() => onDeleteTask?.(task._id)}><DeleteIcon fontSize="small" color="error" /></IconButton>
                                    </>
                                  ) : (
                                    <IconButton size="small" onClick={() => onEditDescription?.(task)}><NoteAddIcon fontSize="small" color="action" /></IconButton>
                                  )}
                                </Stack>
                              </Stack>
                              <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5, minHeight: '40px' }}>{task.description || 'No description provided.'}</Typography>
                              <Stack direction="row" justifyContent="space-between" alignItems="center">
                                <Chip label={task.priority} size="small" color={getPriorityColor(task.priority)} />
                                <Typography variant="caption" color="text.secondary">Due: {task.dueDate ? new Date(task.dueDate).toLocaleDateString() : 'N/A'}</Typography>
                              </Stack>
                              
                              <Box sx={{ pt: 1.5, mt: 1.5, borderTop: '1px solid #eee' }}>
                                {/* Created By Section */}
                                {task.createdBy && (
                                    <Stack direction="row" spacing={1.5} alignItems="center">
                                        <Avatar src={task.createdBy.photo ? `${API_URL}/${task.createdBy.photo.replace(/\\/g, '/')}` : undefined} sx={{ width: 32, height: 32 }} />
                                        <Box>
                                            <Typography variant="caption" display="block" color="text.secondary">
                                                {isManagerOrAdmin ? 'Created By' : 'Assigned By'}
                                            </Typography>
                                            <Typography variant="body2" sx={{ lineHeight: 1.2 }}>
                                                {task.createdBy?.fullName || 'N/A'}
                                            </Typography>
                                        </Box>
                                    </Stack>
                                )}
                                
                                {/* Assigned To Section - This is the key part */}
                                {isManagerOrAdmin && task.assignee && (
                                  <Stack direction="row" spacing={1.5} alignItems="center" sx={{ mt: 1 }}>
                                    <Avatar src={task.assignee.photo ? `${API_URL}/${task.assignee.photo.replace(/\\/g, '/')}` : undefined} sx={{ width: 32, height: 32 }} />
                                    <Box>
                                      <Typography variant="caption" display="block" color="text.secondary">Assigned To</Typography>
                                      <Typography variant="body2" sx={{ lineHeight: 1.2 }}>{task.assignee.fullName}</Typography>
                                    </Box>
                                  </Stack>
                                )}
                              </Box>
                            </CardContent>
                          </Card>
                        )}
                      </Draggable>
                    ))}
                    {provided.placeholder}
                  </Box>
                )}
              </Droppable>
            </Paper>
          </Box>
        ))}
      </Box>
    </DragDropContext>
  );
};

export default TaskBoard;
