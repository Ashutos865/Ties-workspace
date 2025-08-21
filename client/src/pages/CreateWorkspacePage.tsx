// client/src/pages/CreateWorkspacePage.tsx

import { Container, Typography, Box, Paper } from '@mui/material';
// --- THE CRITICAL FIX ---
// This path is now correct based on your project's structure.
import CreateWorkspaceForm from '../components/workspaces/CreateWorkspaceForm';

const CreateWorkspacePage = () => {
  return (
    <Container maxWidth="md">
      <Box sx={{ my: 4 }}>
        <Typography variant="h4" component="h1" gutterBottom>
          Create a New Workspace
        </Typography>
        <Typography variant="body1" color="text.secondary" paragraph>
          Workspaces are used to organize teams, projects, and departments. Once created, you can invite members and start assigning tasks.
        </Typography>
        <Paper sx={{ p: 3, mt: 3 }} elevation={3}>
          <CreateWorkspaceForm />
        </Paper>
      </Box>
    </Container>
  );
};

export default CreateWorkspacePage;
