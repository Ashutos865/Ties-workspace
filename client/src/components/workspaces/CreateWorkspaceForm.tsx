// client/src/components/workspaces/CreateWorkspaceForm.tsx

import React, { useState } from 'react';
import { Box, TextField, Button, CircularProgress, Alert } from '@mui/material';
import { createWorkspace, WorkspaceCreatePayload } from '../../services/workspaceService';
import toast from 'react-hot-toast';

const CreateWorkspaceForm = () => {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);
    setError(null);

    const payload: WorkspaceCreatePayload = { name, description };

    try {
      await createWorkspace(payload);
      toast.success(`Workspace "${name}" created successfully!`);
      // Reset form
      setName('');
      setDescription('');
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to create workspace.';
      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box component="form" onSubmit={handleSubmit} sx={{ display: 'flex', flexDirection: 'column', gap: 2.5, mt: 3 }}>
      <TextField
        label="Workspace Name"
        value={name}
        onChange={(e) => setName(e.target.value)}
        required
        fullWidth
        placeholder="e.g., Engineering Department"
      />
      <TextField
        label="Description (Optional)"
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        fullWidth
        multiline
        rows={3}
        placeholder="What is this workspace for?"
      />
      {error && <Alert severity="error">{error}</Alert>}
      <Box sx={{ position: 'relative', mt: 2 }}>
        <Button type="submit" variant="contained" color="primary" disabled={loading} fullWidth>
          Create Workspace
        </Button>
        {loading && (
          <CircularProgress
            size={24}
            sx={{ position: 'absolute', top: '50%', left: '50%', marginTop: '-12px', marginLeft: '-12px' }}
          />
        )}
      </Box>
    </Box>
  );
};

export default CreateWorkspaceForm;
