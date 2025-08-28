import React from 'react';
import {
  Box, List, ListItem, ListItemButton, ListItemIcon, ListItemText, Typography, Divider,
  AppBar, Toolbar, IconButton, Drawer, CssBaseline, CircularProgress, Tooltip
} from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../store/auth.store';
import useMediaQuery from '@mui/material/useMediaQuery';
import { useTheme } from '@mui/material/styles';

// --- NEW: Import the context hook and icons for the toggle ---
import { useColorMode } from '../../theme/ThemeContext';
import Brightness4Icon from '@mui/icons-material/Brightness4'; // Moon icon
import Brightness7Icon from '@mui/icons-material/Brightness7'; // Sun icon

// --- (Other icon imports remain the same) ---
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
import CoPresentIcon from '@mui/icons-material/CoPresent';
import ChatIcon from '@mui/icons-material/Chat';

const SIDEBAR_WIDTH = 240;

const allNavItems = [
  { text: 'Dashboard', path: '/', icon: <DashboardIcon />, roles: ['ADMIN', 'EMPLOYEE'] },
  { text: 'Manager Dashboard', path: '/manager-dashboard', icon: <SupervisorAccountIcon />, roles: ['MANAGER'] },
  { text: 'My Attendance', path: '/attendance', icon: <CoPresentIcon />, roles: ['ADMIN', 'MANAGER', 'EMPLOYEE'] },
  { text: 'Tasks', path: '/tasks', icon: <TaskAltIcon />, roles: ['ADMIN', 'MANAGER', 'EMPLOYEE'] },
  { text: 'My Workspaces', path: '/my-workspaces', icon: <WorkspacesIcon />, roles: ['ADMIN', 'MANAGER', 'EMPLOYEE'] },
  { text: 'Submit Leave', path: '/submit-leave', icon: <EventNoteIcon />, roles: ['ADMIN', 'MANAGER', 'EMPLOYEE'] },
  { text: 'Manage Workspaces', path: '/workspaces', icon: <WorkspacesIcon />, roles: ['ADMIN', 'MANAGER'] },
  { text: 'Recruitment', path: '/recruitment', icon: <WorkHistoryIcon />, roles: ['ADMIN'] },
  { text: 'Leave Management', path: '/leave-management', icon: <PlaylistAddCheckIcon />, roles: ['ADMIN', 'MANAGER'] },
  { text: 'Employees', path: '/employees', icon: <PeopleIcon />, roles: ['ADMIN', 'MANAGER'] },
  { text: 'Attendance Records', path: '/admin/attendance-records', icon: <PlaylistAddCheckIcon />, roles: ['ADMIN'] },
  { text: 'My Profile', path: '/profile', icon: <AccountCircleIcon />, roles: ['ADMIN', 'MANAGER', 'EMPLOYEE'] },
];

export default function SharedLayout() {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();
  const theme = useTheme();
  const colorMode = useColorMode(); // <-- Use our new context hook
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
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <Box sx={{ p: 2, textAlign: 'center', flexShrink: 0 }}>
        <Typography variant="h6" sx={{ color: 'white', fontWeight: 'bold' }}>HR Workspace</Typography>
      </Box>
      <Divider sx={{ borderColor: 'rgba(255, 255, 255, 0.12)', flexShrink: 0 }} />
      <Box sx={{ flexGrow: 1, overflowY: 'auto' }}>
        <List>
          {navItems.map((item) => (
            <ListItem key={item.text} disablePadding>
              <ListItemButton component={NavLink} to={item.path} end={item.path === '/'} onClick={isMobile ? handleDrawerToggle : undefined}
                sx={{
                  color: 'rgba(255, 255, 255, 0.7)',
                  '&:hover': { backgroundColor: 'rgba(255, 255, 255, 0.08)' },
                  '&.active': {
                    backgroundColor: theme.palette.secondary.main,
                    color: 'white',
                    '& .MuiListItemIcon-root': { color: 'white' },
                  },
                  '& .MuiListItemIcon-root': { color: 'inherit' },
                }}
              >
                <ListItemIcon>{item.icon}</ListItemIcon>
                <ListItemText primary={item.text} />
              </ListItemButton>
            </ListItem>
          ))}
        </List>
      </Box>
      <Box sx={{ flexShrink: 0 }}>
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
    <Box sx={{ display: 'flex', bgcolor: 'background.default' }}>
      <CssBaseline />
      <AppBar position="fixed" sx={{
        width: isMobile ? '100%' : `calc(100% - ${SIDEBAR_WIDTH}px)`,
        ml: isMobile ? 0 : `${SIDEBAR_WIDTH}px`,
        backgroundColor: 'background.paper',
        color: 'text.primary',
      }}>
        <Toolbar>
          {isMobile && <IconButton color="inherit" edge="start" onClick={handleDrawerToggle} sx={{ mr: 2 }}><MenuIcon /></IconButton>}
          <Typography variant="h6" noWrap component="div" sx={{ display: { xs: 'none', md: 'block' }}}>
          </Typography>
          <Box sx={{ flexGrow: 1 }} />

          <Tooltip title="Toggle light/dark theme">
            <IconButton sx={{ ml: 1 }} onClick={colorMode.toggleColorMode} color="inherit">
              {theme.palette.mode === 'dark' ? <Brightness7Icon /> : <Brightness4Icon />}
            </IconButton>
          </Tooltip>

          <Tooltip title="Chat">
            <IconButton component={NavLink} to="/chat" color="inherit" sx={{ '&.active': { color: 'secondary.main' } }}>
              <ChatIcon />
            </IconButton>
          </Tooltip>

          <Typography variant="body1" component="span" sx={{ ml: 2 }}>Welcome, {user.fullName || 'User'}</Typography>
        </Toolbar>
      </AppBar>

      <Box component="nav" sx={{ width: { md: SIDEBAR_WIDTH }, flexShrink: { md: 0 } }}>
        {/* THE FIX FOR THE DRAWER COLOR */}
        <Drawer variant="temporary" open={mobileOpen} onClose={handleDrawerToggle} ModalProps={{ keepMounted: true }} sx={{ display: { xs: 'block', md: 'none' }, '& .MuiDrawer-paper': { boxSizing: 'border-box', width: SIDEBAR_WIDTH, bgcolor: '#0B2948' } }}>
          {drawer}
        </Drawer>
        <Drawer variant="permanent" sx={{ display: { xs: 'none', md: 'block' }, '& .MuiDrawer-paper': { boxSizing: 'border-box', width: SIDEBAR_WIDTH, bgcolor: '#0B2948' } }} open>
          {drawer}
        </Drawer>
      </Box>
      
      <Box component="main" sx={{ flexGrow: 1, p: 3, width: { md: `calc(100% - ${SIDEBAR_WIDTH}px)` }, mt: '64px', minHeight: 'calc(100vh - 64px)' }}>
        <Outlet />
      </Box>
    </Box>
  );
}
