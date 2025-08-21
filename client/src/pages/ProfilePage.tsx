// client/src/pages/ProfilePage.tsx

import { useState, useEffect } from 'react';
import {
    Box,
    Typography,
    Card,
    CardContent,
    CircularProgress,
    Alert,
    Avatar,
    Divider,
    Stack,
    // --- 1. IMPORTS FOR THE NEW LIST ---
    List,
    ListItemButton,
    ListItemText,
    ListItemAvatar
} from '@mui/material';
import { Link } from 'react-router-dom'; // For clickable links
import FolderIcon from '@mui/icons-material/Folder'; // For the list icons
import { getMyProfile } from '../services/employeeService';
import { Employee } from '../services/employeeService';

// Helper function to format dates nicely
const formatDate = (dateString?: string) => {
  if (!dateString) return 'N/A';
  return new Date(dateString).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
};

export default function ProfilePage() {
    const [profile, setProfile] = useState<Employee | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const API_URL = 'http://localhost:5000';

    useEffect(() => {
        const fetchProfile = async () => {
            try {
                setLoading(true);
                const data = await getMyProfile();
                setProfile(data);
            } catch (err: any) {
                setError(err.response?.data?.message || 'Failed to fetch your profile.');
            } finally {
                setLoading(false);
            }
        };
        fetchProfile();
    }, []);

    if (loading) {
        return <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}><CircularProgress /></Box>;
    }

    if (error) {
        return <Alert severity="error">{error}</Alert>;
    }

    if (!profile) {
        return <Alert severity="info">No profile data found.</Alert>;
    }

    const renderAddress = () => {
        if (!profile.address) return 'N/A';
        const { street, city, state, zipCode, country } = profile.address;
        return [street, city, state, zipCode, country].filter(Boolean).join(', ');
    };

    return (
        <Box sx={{ p: { xs: 1, md: 2 } }}>
            <Typography variant="h4" gutterBottom>My Profile</Typography>
            <Card>
                <CardContent>
                    <Stack
                        direction={{ xs: 'column', md: 'row' }}
                        spacing={{ xs: 3, md: 4 }}
                        alignItems="flex-start" // Align items to the top
                    >
                        {/* Left Column: Avatar and Name */}
                        <Stack
                            direction="column"
                            alignItems="center"
                            spacing={1}
                            sx={{ width: { xs: '100%', md: '300px' }, flexShrink: 0 }}
                        >
                            <Avatar
                                src={profile.photo ? `${API_URL}/${profile.photo.replace(/\\/g, '/')}` : '/default-avatar.png'}
                                sx={{ width: 160, height: 160, border: '3px solid #eee' }}
                                alt={profile.fullName}
                            />
                            <Typography variant="h5" component="h2">{profile.fullName}</Typography>
                            <Typography variant="subtitle1" color="text.secondary">{profile.jobTitle}</Typography>
                        </Stack>

                        {/* Right Column: Details */}
                        <Box sx={{ width: '100%' }}>
                            <Typography variant="h6" gutterBottom>Contact Information</Typography>
                            <Divider />
                            <Box sx={{ py: 2 }}>
                                <Typography><strong>Email:</strong> {profile.email}</Typography>
                                <Typography sx={{ mt: 1 }}><strong>Personal Contact:</strong> {profile.personalContact || 'N/A'}</Typography>
                                <Typography sx={{ mt: 1 }}><strong>Address:</strong> {renderAddress()}</Typography>
                                <Typography sx={{ mt: 1 }}><strong>Date of Birth:</strong> {formatDate(profile.dateOfBirth)}</Typography>
                            </Box>
                            
                            <Typography variant="h6" gutterBottom sx={{ mt: 2 }}>Work Details</Typography>
                            <Divider />
                            <Box sx={{ py: 2 }}>
                                <Typography><strong>Department:</strong> {profile.department}</Typography>
                                <Typography sx={{ mt: 1 }}><strong>Status:</strong> {profile.status}</Typography>
                                <Typography sx={{ mt: 1 }}><strong>Join Date:</strong> {formatDate(profile.joinDate)}</Typography>
                                <Typography sx={{ mt: 1 }}><strong>Teams:</strong> {profile.teams?.join(', ') || 'N/A'}</Typography>
                            </Box>

                            {/* --- 2. THIS IS THE NEW WORKSPACES SECTION --- */}
                            <Typography variant="h6" gutterBottom sx={{ mt: 2 }}>My Workspaces</Typography>
                            <Divider />
                            <List dense>
                                {profile.workspaces && profile.workspaces.length > 0 ? (
                                    profile.workspaces.map((workspace) => (
                                        <ListItemButton key={workspace._id} component={Link} to={`/workspaces/${workspace._id}`}>
                                            <ListItemAvatar>
                                                <Avatar>
                                                    <FolderIcon />
                                                </Avatar>
                                            </ListItemAvatar>
                                            <ListItemText primary={workspace.name} />
                                        </ListItemButton>
                                    ))
                                ) : (
                                    <Box sx={{ py: 2 }}>
                                        <Typography color="text.secondary">
                                            You are not currently a member of any workspaces.
                                        </Typography>
                                    </Box>
                                )}
                            </List>
                        </Box>
                    </Stack>
                </CardContent>
            </Card>
        </Box>
    );
}
