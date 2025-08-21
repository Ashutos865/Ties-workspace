// client/src/components/layout/SharedLayout.tsx


import React from 'react';
import {
  Box, List, ListItem, ListItemButton, ListItemIcon, ListItemText, Typography, Divider,
  AppBar, Toolbar, IconButton, Drawer, CssBaseline, CircularProgress
} from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../store/auth.store';
import useMediaQuery from '@mui/material/useMediaQuery';
import { useTheme } from '@mui/material/styles';


// --- Icons ---
import DashboardIcon from '@mui/icons-material/Dashboard';
import LogoutIcon from '@mui/icons-material/Logout';
import PeopleIcon from '@mui/icons-material/People';
import TaskAltIcon from '@mui/icons-material/TaskAlt';
import AccountCircleIcon from '@mui/icons-material/AccountCircle';
import WorkHistoryIcon from '@mui/icons-material/WorkHistory';
import EventNoteIcon from '@mui/icons-material/EventNote';
import PlaylistAddCheckIcon from '@mui/icons-material/PlaylistAddCheck';
import WorkspacesIcon from '@mui/icons-material/Workspaces';
import SupervisorAccountIcon from '@mui/icons-material/SupervisorAccount';



const SIDEBAR_WIDTH = 240;


// --- NAVIGATION ITEMS CONFIGURATION ---
const allNavItems = [
  // The generic dashboard is now for Admins and Employees
  { text: 'Dashboard', path: '/', icon: <DashboardIcon />, roles: ['ADMIN', 'EMPLOYEE'] },
  
  // Add the new, dedicated link for Managers
  { text: 'Manager Dashboard', path: '/manager-dashboard', icon: <SupervisorAccountIcon />, roles: ['MANAGER'] },


  // Common links for everyone
  { text: 'Tasks', path: '/tasks', icon: <TaskAltIcon />, roles: ['ADMIN', 'MANAGER', 'EMPLOYEE'] },
  { text: 'My Workspaces', path: '/my-workspaces', icon: <WorkspacesIcon />, roles: ['ADMIN', 'MANAGER', 'EMPLOYEE'] },
  { text: 'Submit Leave', path: '/submit-leave', icon: <EventNoteIcon />, roles: ['ADMIN', 'MANAGER', 'EMPLOYEE'] },
  
  // Links for Admins and Managers
  { text: 'Manage Workspaces', path: '/workspaces', icon: <WorkspacesIcon />, roles: ['ADMIN', 'MANAGER'] },

  // --- THIS IS THE FIX ---
  // The 'Recruitment' link is now only visible to users with the 'ADMIN' role.
  { text: 'Recruitment', path: '/recruitment', icon: <WorkHistoryIcon />, roles: ['ADMIN'] },

  { text: 'Leave Management', path: '/leave-management', icon: <PlaylistAddCheckIcon />, roles: ['ADMIN', 'MANAGER'] },
  { text: 'Employees', path: '/employees', icon: <PeopleIcon />, roles: ['ADMIN', 'MANAGER'] },
  
  // Profile link for everyone
  { text: 'My Profile', path: '/profile', icon: <AccountCircleIcon />, roles: ['ADMIN', 'MANAGER', 'EMPLOYEE'] },
];


export default function SharedLayout() {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const [mobileOpen, setMobileOpen] = React.useState(false);


  const handleDrawerToggle = () => setMobileOpen(!mobileOpen);
  const handleLogout = () => {
    logout();
    navigate('/login');
  };


  if (!user) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <CircularProgress />
      </Box>
    );
  }


  const navItems = allNavItems.filter(item => item.roles.includes(user.role));


  const drawer = (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100vh', backgroundColor: '#111827' }}>
      <Box sx={{ p: 2, textAlign: 'center' }}>
        <Typography variant="h6" sx={{ color: 'white', fontWeight: 'bold' }}>HR Workspace</Typography>
      </Box>
      <Divider sx={{ borderColor: 'rgba(255, 255, 255, 0.12)' }} />
      <List sx={{ flexGrow: 1 }}>
        {navItems.map((item) => (
          <ListItem key={item.text} disablePadding>
            <ListItemButton component={NavLink} to={item.path} end={item.path === '/'} onClick={isMobile ? handleDrawerToggle : undefined}
              sx={{ color: 'rgba(255, 255, 255, 0.7)', '&:hover': { backgroundColor: 'rgba(255, 255, 255, 0.08)' }, '&.active': { backgroundColor: '#1D4ED8', color: 'white' }, '& .MuiListItemIcon-root': { color: 'inherit' } }}
            >
              <ListItemIcon>{item.icon}</ListItemIcon>
              <ListItemText primary={item.text} />
            </ListItemButton>
          </ListItem>
        ))}
      </List>
      <Box>
        <Divider sx={{ borderColor: 'rgba(255, 255, 255, 0.12)' }} />
        <List>
          <ListItem disablePadding>
            <ListItemButton onClick={handleLogout} sx={{ color: 'rgba(255, 255, 255, 0.7)' }}>
              <ListItemIcon sx={{ color: 'inherit' }}><LogoutIcon /></ListItemIcon>
              <ListItemText primary="Log Out" />
            </ListItemButton>
          </ListItem>
        </List>
      </Box>
    </Box>
  );


  return (
    <Box sx={{ display: 'flex' }}>
      <CssBaseline />
      <AppBar position="fixed" sx={{ width: isMobile ? '100%' : `calc(100% - ${SIDEBAR_WIDTH}px)`, ml: isMobile ? 0 : `${SIDEBAR_WIDTH}px`, backgroundColor: '#1C2536' }}>
        <Toolbar>
          {isMobile && <IconButton color="inherit" edge="start" onClick={handleDrawerToggle} sx={{ mr: 2 }}><MenuIcon /></IconButton>}
          <Typography variant="h6" noWrap component="div" sx={{ flexGrow: 1 }}>HR Workspace</Typography>
          <Typography variant="body1" component="span" sx={{ color: 'white', mr: 2 }}>Welcome, {user.fullName || 'User'}</Typography>
        </Toolbar>
      </AppBar>
      <Box component="nav" sx={{ width: { md: SIDEBAR_WIDTH }, flexShrink: { md: 0 } }}>
        <Drawer variant="temporary" open={mobileOpen} onClose={handleDrawerToggle} ModalProps={{ keepMounted: true }} sx={{ display: { xs: 'block', md: 'none' }, '& .MuiDrawer-paper': { boxSizing: 'border-box', width: SIDEBAR_WIDTH } }}>
          {drawer}
        </Drawer>
        <Drawer variant="permanent" sx={{ display: { xs: 'none', md: 'block' }, '& .MuiDrawer-paper': { boxSizing: 'border-box', width: SIDEBAR_WIDTH } }} open>
          {drawer}
        </Drawer>
      </Box>
      <Box component="main" sx={{ flexGrow: 1, p: 3, width: { md: `calc(100% - ${SIDEBAR_WIDTH}px)` }, mt: '64px', backgroundColor: '#F3F4F6', minHeight: 'calc(100vh - 64px)' }}>
        <Outlet />
      </Box>
    </Box>
  );
}
