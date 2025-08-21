// client/src/pages/ManagerDashboardPage.tsx

import { Box, Typography } from '@mui/material';

const ManagerDashboardPage = () => {
  return (
    <Box>
      <Typography variant="h4" component="h1" gutterBottom>
        Manager Dashboard
      </Typography>
      <Typography variant="body1">
        Welcome to your dashboard. Here you will find an overview of your teams,
        pending approvals, and other management tasks.
      </Typography>
      {/* We will add widgets and data here in the next steps. */}
    </Box>
  );
};

export default ManagerDashboardPage;
