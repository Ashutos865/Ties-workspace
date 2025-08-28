// client/src/pages/WorkspaceDetailPage.tsx

import { useState, useEffect, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  Box, Typography, CircularProgress, Alert, Paper, Avatar, List, ListItem,
  ListItemAvatar, ListItemText, Divider, Chip, IconButton, TextField, InputAdornment,
  Button, Dialog, DialogActions, DialogContent, DialogTitle, ListItemButton,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Tooltip,
  FormControl, InputLabel, Select, MenuItem, SelectChangeEvent,
  Switch, FormControlLabel, Menu
} from '@mui/material';
import FolderIcon from '@mui/icons-material/Folder';
import DeleteIcon from '@mui/icons-material/Delete';
import SearchIcon from '@mui/icons-material/Search';
import AddIcon from '@mui/icons-material/Add';
import PersonAddIcon from '@mui/icons-material/PersonAdd';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import toast from 'react-hot-toast';

import {
  getWorkspaceById, Workspace, searchUsers, SearchedUser, addMemberToWorkspace,
  removeMemberFromWorkspace, createSubWorkspace, getTasksByWorkspace, PopulatedUser,
  updateMemberRoleInWorkspace, RoleAction
} from '../services/workspaceService';
import { createTask, Task, TaskFormData, TaskPriority } from '../services/taskService';
import { useAuthStore } from '../store/auth.store';

const formatDate = (dateString?: string) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString();
};

const WorkspaceDetailPage = () => {
  const { workspaceId } = useParams<{ workspaceId: string }>();
  const { user: currentUser } = useAuthStore(); 
  const addMemberRef = useRef<HTMLDivElement>(null);

  const [workspace, setWorkspace] = useState<Workspace | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isManager, setIsManager] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<SearchedUser[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [addingMemberId, setAddingMemberId] = useState<string | null>(null);
  const [removingMemberId, setRemovingMemberId] = useState<string | null>(null);
  const [updatingRoleId, setUpdatingRoleId] = useState<string | null>(null);
  const [menuAnchorEl, setMenuAnchorEl] = useState<null | HTMLElement>(null);
  const [selectedMemberForMenu, setSelectedMemberForMenu] = useState<PopulatedUser | null>(null);
  // The managerToggles state is no longer needed
  // const [managerToggles, setManagerToggles] = useState<{ [key: string]: boolean }>({}); 
  const [isSubWorkspaceModalOpen, setSubWorkspaceModalOpen] = useState(false);
  const [subWorkspaceName, setSubWorkspaceName] = useState('');
  const [subWorkspaceDescription, setSubWorkspaceDescription] = useState('');
  const [isCreatingSubWorkspace, setIsCreatingSubWorkspace] = useState(false);
  const [isTaskModalOpen, setTaskModalOpen] = useState(false);
  const [isCreatingTask, setIsCreatingTask] = useState(false);
  const [newTaskData, setNewTaskData] = useState<Partial<TaskFormData>>({
      title: '',
      description: '',
      priority: 'Medium',
      status: 'To Do'
  });

  const fetchAndSetWorkspaceData = async () => {
    if (!workspaceId) return;
    try {
        setLoading(true);
        
        const [workspaceResponse, tasksData] = await Promise.all([
            getWorkspaceById(workspaceId),
            getTasksByWorkspace(workspaceId)
        ]);

        const workspaceData = (workspaceResponse as any).data || workspaceResponse;

        setWorkspace(workspaceData);
        setTasks(tasksData);

        if (currentUser && workspaceData) {
            const currentUserId = (currentUser as any)._id || (currentUser as any).id;
            const ownerId = typeof workspaceData.owner === 'object' && workspaceData.owner !== null ? workspaceData.owner._id : workspaceData.owner;
            
            if (!currentUserId || !ownerId) {
                setIsManager(false);
                return;
            }

            const managerIds = (workspaceData.managers || []).map((manager: PopulatedUser | string) => 
                typeof manager === 'object' && manager !== null ? manager._id : manager
            );

            const isOwner = String(currentUserId).trim() === String(ownerId).trim();
            const isListedManager = managerIds.some((managerId: string) => String(managerId).trim() === String(currentUserId).trim());
            
            const canManage = isOwner || isListedManager;
            setIsManager(canManage);
        } else {
             setIsManager(false);
        }

    } catch (err: unknown) {
        const errorMessage = (err as any)?.response?.data?.message || 'Failed to fetch workspace details.';
        setError(errorMessage);
    } finally {
        setLoading(false);
    }
  };

  useEffect(() => {
    if (workspaceId) {
        fetchAndSetWorkspaceData();
    } else {
        setError('No workspace ID provided.');
        setLoading(false);
    }
  }, [workspaceId, currentUser?._id, (currentUser as any)?.id]); 

  useEffect(() => {
      if (!searchQuery.trim()) {
        setSearchResults([]);
        return;
      }
      const debounceTimer = setTimeout(async () => {
        setIsSearching(true);
        try {
            const results = await searchUsers(searchQuery);
            const memberIds = new Set(workspace?.members.map(m => m._id) ?? []);
            setSearchResults(results.filter(u => !memberIds.has(u._id)));
        } catch {
            toast.error('Failed to search for users.');
        } finally {
            setIsSearching(false);
        }
      }, 500);
      return () => clearTimeout(debounceTimer);
  }, [searchQuery, workspace?.members]);
  
    // --- FIX: Modified this function ---
    const handleAddMember = async (userId: string) => {
        if (!workspaceId) return;
        setAddingMemberId(userId);
        try {
            // We now always pass 'false' for the makeManager flag.
            await addMemberToWorkspace(workspaceId, userId, false);
            await fetchAndSetWorkspaceData();
            toast.success("Member added!");
            setSearchQuery('');
        } catch (err: any) {
            toast.error(err?.response?.data?.message || "Failed to add member.");
        } finally {
            setAddingMemberId(null);
        }
    };

    const handleRemoveMember = async (memberId: string) => {
        if (!workspaceId) return;
        setRemovingMemberId(memberId);
        try {
            await removeMemberFromWorkspace(workspaceId, memberId);
            await fetchAndSetWorkspaceData(); 
            toast.success("Member removed!");
        } catch (err: any) {
            toast.error(err?.response?.data?.message || "Failed to remove member.");
        } finally {
            setRemovingMemberId(null);
        }
    };

    const handleMenuOpen = (event: React.MouseEvent<HTMLElement>, member: PopulatedUser) => {
      setMenuAnchorEl(event.currentTarget);
      setSelectedMemberForMenu(member);
    };
  
    const handleMenuClose = () => {
      setMenuAnchorEl(null);
      setSelectedMemberForMenu(null);
    };
  
    const handleRoleChange = async (memberId: string, action: RoleAction) => {
      if (!workspaceId || !currentUser) return;
      setUpdatingRoleId(memberId);
      handleMenuClose();
      try {
          const updatedWorkspaceResponse = await updateMemberRoleInWorkspace(workspaceId, memberId, action);
          const updatedWorkspace = (updatedWorkspaceResponse as any).data || updatedWorkspaceResponse;
          
          setWorkspace(updatedWorkspace);
          
          const currentUserId = (currentUser as any)._id || (currentUser as any).id;
          const isOwner = String(updatedWorkspace.owner._id).trim() === String(currentUserId).trim();
          const isListedManager = updatedWorkspace.managers.some((m: PopulatedUser | string) => {
              const managerId = typeof m === 'object' && m !== null ? m._id : m;
              return String(managerId).trim() === String(currentUserId).trim();
          });
          setIsManager(isOwner || isListedManager);
          toast.success(`Member role successfully ${action === 'promote' ? 'promoted' : 'demoted'}.`);
      } catch (err: any) {
          toast.error(err?.response?.data?.message || 'Failed to update member role.');
      } finally {
          setUpdatingRoleId(null);
      }
    };
  
    const handleCreateSubWorkspace = async () => {
        if (!workspaceId || !subWorkspaceName) return;
        setIsCreatingSubWorkspace(true);
        try {
            await createSubWorkspace(workspaceId, { name: subWorkspaceName, description: subWorkspaceDescription });
            await fetchAndSetWorkspaceData();
            toast.success("Sub-workspace created!");
            setSubWorkspaceModalOpen(false);
            setSubWorkspaceName('');
            setSubWorkspaceDescription('');
        } catch (err: any) {
            toast.error(err?.response?.data?.message || "Failed to create sub-workspace.");
        } finally {
            setIsCreatingSubWorkspace(false);
        }
    };
  
    const handleCreateTask = async () => {
      if (!workspaceId) return;
      const title = newTaskData.title?.trim();
      if (!title) {
          return toast.error('Task title is required.');
      }
      setIsCreatingTask(true);
      try {
          const payload: TaskFormData = {
              title: title,
              description: newTaskData.description,
              status: newTaskData.status,
              priority: newTaskData.priority,
              dueDate: newTaskData.dueDate,
              assignee: newTaskData.assignee,
              team: newTaskData.team,
              assignedToWorkspace: workspaceId,
          };
          const createdTask = await createTask(payload);
          setTasks(prev => [createdTask, ...prev]);
          toast.success('Task created successfully!');
          setTaskModalOpen(false);
          setNewTaskData({ title: '', description: '', priority: 'Medium', status: 'To Do' });
      } catch (err: unknown) {
          toast.error((err as any)?.response?.data?.message || 'Failed to create task.');
      } finally {
          setIsCreatingTask(false);
      }
    };
  
    const handleOpenTaskModal = () => {
      if (document.activeElement instanceof HTMLElement) {
        document.activeElement.blur();
      }
      setTaskModalOpen(true);
    };
  
    const handleOpenSubWorkspaceModal = () => {
      if (document.activeElement instanceof HTMLElement) {
          document.activeElement.blur();
      }
      setSubWorkspaceModalOpen(true);
    };

  if (loading) return <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}><CircularProgress /></Box>;
  if (error || !workspace) return <Alert severity="error">{error || 'Could not load workspace.'}</Alert>;

  return (
    <Box sx={{ p: { xs: 1, md: 3 } }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2, flexWrap: 'wrap', gap: 2 }}>
          <Box>
              <Typography variant="h4" component="h1" sx={{ fontWeight: 'bold' }}>{workspace.name}</Typography>
              <Typography variant="body1" color="text.secondary">{workspace.description}</Typography>
          </Box>
          
          {isManager && (
              <Box sx={{ display: 'flex', gap: 2, flexShrink: 0 }}>
                  <Button
                    variant="outlined"
                    startIcon={<PersonAddIcon />}
                    onClick={() => addMemberRef.current?.scrollIntoView({ behavior: 'smooth' })}
                  >
                      Add Member
                  </Button>
                  <Button
                    variant="contained"
                    startIcon={<AddIcon />}
                    onClick={handleOpenTaskModal}
                  >
                      Create Task
                  </Button>
              </Box>
          )}
      </Box>
      <Divider sx={{ my: 3 }} />
      <Box sx={{ display: 'flex', flexDirection: { xs: 'column', lg: 'row' }, gap: 4 }}>
          <Box sx={{ flex: 3, minWidth: 0 }}>
              <Paper elevation={3} sx={{ p: 2 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                      <Typography variant="h6" component="h2">Tasks ({tasks.length})</Typography>
                  </Box>
                  <TableContainer>
                    <Table stickyHeader size="small">
                        <TableHead><TableRow><TableCell>Title</TableCell><TableCell>Assignee</TableCell><TableCell>Status</TableCell><TableCell>Priority</TableCell><TableCell>Due Date</TableCell></TableRow></TableHead>
                        <TableBody>
                        {tasks.map(task => (
                            <TableRow key={task._id} hover>
                            <TableCell><Typography variant="body2">{task.title}</Typography></TableCell>
                            <TableCell>{task.assignee ? <Tooltip title={task.assignee.fullName}><Avatar src={task.assignee.photo} sx={{ width: 28, height: 28 }}/></Tooltip> : <Chip label="Workspace" size="small" variant="outlined" />}</TableCell>
                            <TableCell><Chip label={task.status} size="small" /></TableCell>
                            <TableCell>{task.priority}</TableCell>
                            <TableCell>{formatDate(task.dueDate)}</TableCell>
                            </TableRow>
                        ))}
                        </TableBody>
                    </Table>
                  </TableContainer>
                  {tasks.length === 0 && <Typography sx={{ mt: 2, textAlign: 'center', color: 'text.secondary' }}>No tasks in this workspace yet.</Typography>}
              </Paper>
          </Box>
          <Box sx={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 4 }}>
            <Paper elevation={3} sx={{ p: 2 }}>
                <Typography variant="h6" component="h2" gutterBottom>Members ({workspace.members.length})</Typography>
                <List dense>{workspace.members.map((member) => (
                <ListItem
                    key={member._id}
                    secondaryAction={
                    isManager && workspace.owner._id !== member._id ? (
                        <Box sx={{ display: 'flex', alignItems: 'center' }}>
                            {updatingRoleId === member._id ? (
                            <CircularProgress size={24} sx={{ mx: 2 }} />
                            ) : (
                            <>
                                <Tooltip title="Manage Role">
                                <IconButton size="small" onClick={(e) => handleMenuOpen(e, member)}>
                                    <MoreVertIcon fontSize="small" />
                                </IconButton>
                                </Tooltip>
                                <Tooltip title="Remove Member">
                                <IconButton
                                    size="small"
                                    onClick={() => handleRemoveMember(member._id)}
                                    disabled={removingMemberId === member._id}
                                >
                                    {removingMemberId === member._id ? <CircularProgress size={18} /> : <DeleteIcon fontSize="small" />}
                                </IconButton>
                                </Tooltip>
                            </>
                            )}
                        </Box>
                    ) : null
                    }
                >
                    <ListItemAvatar><Avatar sx={{ width: 32, height: 32 }} src={member.profilePicture || ''}>{member.fullName.charAt(0)}</Avatar></ListItemAvatar>
                    <ListItemText
                    primary={member.fullName}
                    secondary={workspace.owner._id === member._id ? "Owner" : (workspace.managers.some(m => m._id === member._id) ? "Manager" : "Member")}
                    />
                </ListItem>
                ))}</List>
            </Paper>
            {isManager && (
                <Paper ref={addMemberRef} elevation={3} sx={{ p: 2, scrollMarginTop: '80px' }}>
                <Typography variant="h6" component="h2" gutterBottom>Add Members</Typography>
                <TextField
                    fullWidth size="small" variant="outlined" placeholder="Search users..."
                    value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)}
                    InputProps={{
                    startAdornment: <InputAdornment position="start"><SearchIcon /></InputAdornment>,
                    endAdornment: isSearching ? <CircularProgress size={20} /> : null
                    }}
                />
                <List sx={{ mt: 1 }} dense>
                    {searchResults.map(user => (
                    // --- FIX: Simplified ListItem ---
                    <ListItem
                        key={user._id}
                        secondaryAction={
                            <Button
                                size="small"
                                onClick={() => handleAddMember(user._id)}
                                disabled={addingMemberId === user._id}
                            >
                                {addingMemberId === user._id ? <CircularProgress size={20} /> : "Add"}
                            </Button>
                        }
                    >
                        <ListItemAvatar><Avatar sx={{ width: 32, height: 32 }} src={user.profilePicture || ''}>{user.fullName.charAt(0)}</Avatar></ListItemAvatar>
                        <ListItemText 
                            primary={user.fullName} 
                            primaryTypographyProps={{ noWrap: true }} 
                        />
                    </ListItem>
                    ))}
                </List>
                </Paper>
            )}
            <Paper elevation={3} sx={{ p: 2 }}><Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}><Typography variant="h6" component="h2" gutterBottom>Sub-Workspaces</Typography>{isManager && <Button size="small" startIcon={<AddIcon />} onClick={handleOpenSubWorkspaceModal}>Create</Button>}</Box>{workspace.subWorkspaces.length > 0 ? (<List dense>{workspace.subWorkspaces.map(sub => (<ListItem key={sub._id} disablePadding><ListItemButton component={Link} to={`/workspaces/${sub._id}`}><ListItemAvatar><Avatar><FolderIcon /></Avatar></ListItemAvatar><ListItemText primary={sub.name} /></ListItemButton></ListItem>))}</List>) : <Typography variant='body2' color='text.secondary' sx={{mt:1}}>No sub-workspaces yet.</Typography>}</Paper>
          </Box>
      </Box>
      <Menu
          anchorEl={menuAnchorEl}
          open={Boolean(menuAnchorEl)}
          onClose={handleMenuClose}
          transformOrigin={{ horizontal: 'right', vertical: 'top' }}
          anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
      >
          {selectedMemberForMenu && (
          workspace.managers.some(m => m._id === selectedMemberForMenu._id) ? (
              <MenuItem onClick={() => handleRoleChange(selectedMemberForMenu._id, 'demote')}>
              Demote to Member
              </MenuItem>
          ) : (
              <MenuItem onClick={() => handleRoleChange(selectedMemberForMenu._id, 'promote')}>
              Promote to Manager
              </MenuItem>
          )
          )}
      </Menu>
      <Dialog open={isTaskModalOpen} onClose={() => setTaskModalOpen(false)} maxWidth="sm" fullWidth>
          <DialogTitle>Create New Task in {workspace.name}</DialogTitle>
          <DialogContent>
          <Box component="form" sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 1 }}>
              <TextField label="Task Title" fullWidth required value={newTaskData.title} onChange={(e) => setNewTaskData(p => ({...p, title: e.target.value}))} />
              <TextField label="Description" fullWidth multiline rows={3} value={newTaskData.description} onChange={(e) => setNewTaskData(p => ({...p, description: e.target.value}))} />
              <Box sx={{ display: 'flex', gap: 2 }}>
              <FormControl fullWidth>
                  <InputLabel>Assign To</InputLabel>
                  <Select label="Assign To" value={newTaskData.assignee || ''} onChange={(e: SelectChangeEvent) => setNewTaskData(p => ({...p, assignee: e.target.value as string}))}>
                  <MenuItem value=""><em>Full Workspace (Unassigned)</em></MenuItem>
                  {workspace.members.map(member => <MenuItem key={member._id} value={member._id}>{member.fullName}</MenuItem>)}
                  </Select>
              </FormControl>
              <FormControl fullWidth>
                  <InputLabel>Priority</InputLabel>
                  <Select label="Priority" value={newTaskData.priority} onChange={(e: SelectChangeEvent) => setNewTaskData(p => ({...p, priority: e.target.value as TaskPriority}))}>
                  <MenuItem value="Low">Low</MenuItem>
                  <MenuItem value="Medium">Medium</MenuItem>
                  <MenuItem value="High">High</MenuItem>
                  <MenuItem value="Urgent">Urgent</MenuItem>
                  </Select>
              </FormControl>
              </Box>
              <TextField type="date" label="Due Date" fullWidth InputLabelProps={{ shrink: true }} value={newTaskData.dueDate || ''} onChange={(e) => setNewTaskData(p => ({...p, dueDate: e.target.value}))} />
          </Box>
          </DialogContent>
          <DialogActions><Button onClick={() => setTaskModalOpen(false)}>Cancel</Button><Button onClick={handleCreateTask} variant="contained" disabled={isCreatingTask}>{isCreatingTask ? <CircularProgress size={24} /> : 'Create Task'}</Button></DialogActions>
      </Dialog>
      <Dialog open={isSubWorkspaceModalOpen} onClose={() => setSubWorkspaceModalOpen(false)}>
          <DialogTitle>Create New Sub-Workspace</DialogTitle>
          <DialogContent><TextField autoFocus margin="dense" label="Name" type="text" fullWidth value={subWorkspaceName} onChange={(e) => setSubWorkspaceName(e.target.value)} /><TextField margin="dense" label="Description" type="text" fullWidth multiline rows={2} value={subWorkspaceDescription} onChange={(e) => setSubWorkspaceDescription(e.target.value)} /></DialogContent>
          <DialogActions><Button onClick={() => setSubWorkspaceModalOpen(false)}>Cancel</Button><Button onClick={handleCreateSubWorkspace} disabled={isCreatingSubWorkspace}>Create</Button></DialogActions>
      </Dialog>
    </Box>
  );
};

export default WorkspaceDetailPage;
    