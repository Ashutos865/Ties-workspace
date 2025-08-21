// client/src/pages/components/employee/AddRecordDialog.tsx

import  { useState, useEffect } from 'react';
import {
  Dialog, DialogTitle, DialogContent, DialogActions, Button, TextField,
  FormControl, InputLabel, Select, MenuItem, Rating as MuiRating, Typography, DialogContentText, Box
} from '@mui/material';
import toast from 'react-hot-toast'; // --- THIS WAS THE MISSING IMPORT ---

// Define the types of dialogs this component can handle
export type DialogType = 'feedback' | 'rating' | 'promotion';

// Define the props the component will accept
interface AddRecordDialogProps {
  open: boolean;
  dialogType: DialogType | null;
  onClose: () => void;
  onSubmit: (data: { type?: string; comment?: string; score?: number; comments?: string; newJobTitle?: string; oldJobTitle?: string; reason?: string }) => void;
  currentJobTitle?: string; // Only needed for promotions
}

export default function AddRecordDialog({ open, dialogType, onClose, onSubmit, currentJobTitle }: AddRecordDialogProps) {
  // State to hold form data for each type
  const [feedbackData, setFeedbackData] = useState({ type: 'PRAISE', comment: '' });
  const [ratingData, setRatingData] = useState({ score: 3, comments: '' });
  const [promotionData, setPromotionData] = useState({ newJobTitle: '', reason: '' });

  // Reset forms when the dialog opens
  useEffect(() => {
    if (open) {
      setFeedbackData({ type: 'PRAISE', comment: '' });
      setRatingData({ score: 3, comments: '' });
      setPromotionData({ newJobTitle: '', reason: '' });
    }
  }, [open]);

  const handleSubmit = () => {
    switch (dialogType) {
      case 'feedback':
        if (!feedbackData.comment) {
          toast.error("Comment is required for feedback.");
          return;
        }
        onSubmit(feedbackData);
        break;
      case 'rating':
        onSubmit(ratingData);
        break;
      case 'promotion':
        if (!promotionData.newJobTitle) {
          toast.error("New job title is required for promotion.");
          return;
        }
        onSubmit({ ...promotionData, oldJobTitle: currentJobTitle || 'N/A' });
        break;
      default:
        break;
    }
  };

  const renderContent = () => {
    switch (dialogType) {
      case 'feedback':
        return (
          <>
            <FormControl fullWidth margin="dense" sx={{ mt: 1 }}>
              <InputLabel>Feedback Type</InputLabel>
              <Select
                value={feedbackData.type}
                label="Feedback Type"
                onChange={(e) => setFeedbackData(p => ({ ...p, type: e.target.value as string }))}
              >
                <MenuItem value="PRAISE">Praise</MenuItem>
                <MenuItem value="CONCERN">Concern</MenuItem>
                <MenuItem value="SUGGESTION">Suggestion</MenuItem>
              </Select>
            </FormControl>
            <TextField autoFocus margin="dense" label="Comment" type="text" fullWidth multiline rows={4} variant="outlined" value={feedbackData.comment} onChange={(e) => setFeedbackData(p => ({ ...p, comment: e.target.value }))} />
          </>
        );
      case 'rating':
        return (
          <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', pt: '16px' }}>
            <Typography component="legend">Overall Performance</Typography>
            <MuiRating value={ratingData.score} onChange={(_event, newValue) => setRatingData(p => ({ ...p, score: newValue || 0 }))} sx={{mt: 1, mb: 2}} />
            <TextField label="Comments (Optional)" type="text" fullWidth multiline rows={3} variant="outlined" value={ratingData.comments} onChange={(e) => setRatingData(p => ({ ...p, comments: e.target.value }))} />
          </Box>
        );
      case 'promotion':
        return (
          <>
            <DialogContentText sx={{mb: 1}}>Current Title: <strong>{currentJobTitle}</strong></DialogContentText>
            <TextField autoFocus margin="dense" label="New Job Title" type="text" fullWidth variant="outlined" value={promotionData.newJobTitle} onChange={(e) => setPromotionData(p => ({ ...p, newJobTitle: e.target.value }))} />
            <TextField margin="dense" label="Reason for Promotion (Optional)" type="text" fullWidth multiline rows={3} variant="outlined" value={promotionData.reason} onChange={(e) => setPromotionData(p => ({ ...p, reason: e.target.value }))} />
          </>
        );
      default:
        return null;
    }
  };

  const getTitle = () => {
    switch (dialogType) {
      case 'feedback': return 'Add New Feedback';
      case 'rating': return 'Add New Rating';
      case 'promotion': return 'Record a Promotion';
      default: return '';
    }
  };

  return (
    <Dialog open={open && !!dialogType} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>{getTitle()}</DialogTitle>
      <DialogContent>{renderContent()}</DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Cancel</Button>
        <Button onClick={handleSubmit} variant="contained">Submit</Button>
      </DialogActions>
    </Dialog>
  );
}
