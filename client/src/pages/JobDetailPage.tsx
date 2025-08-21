import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
    Box, Typography, CircularProgress, Alert, Paper, Chip, Button, Divider, Table, TableBody,
    TableCell, TableContainer, TableHead, TableRow, IconButton, Select, MenuItem, SelectChangeEvent, Stack
} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import DownloadForOfflineIcon from '@mui/icons-material/DownloadForOffline';
// --- FIX: Import the icon for the new button ---
import ContentCopyIcon from '@mui/icons-material/ContentCopy';

import { getJobById, updateApplicantStatus, JobDetail, JobApplicant, ApplicantStatus } from '../services/jobService';

// Helper function to format text with line breaks
const formatText = (text = '') => text.split('\n').map((line, index) => (
    <Typography key={index} paragraph sx={{ whiteSpace: 'pre-wrap', mb: 1 }}>{line || '\u00A0'}</Typography>
));

const ApplicantsTable: React.FC<{
    applicants: JobApplicant[];
    onStatusChange: (applicantId: string, newStatus: ApplicantStatus) => void;
}> = ({ applicants, onStatusChange }) => {
    const handleDownloadResume = (filename: string) => {
        window.open(`/uploads/resumes/${filename}`, '_blank');
    };

    const handleStatusChange = (event: SelectChangeEvent<ApplicantStatus>, applicantId: string) => {
        onStatusChange(applicantId, event.target.value as ApplicantStatus);
    };

    if (applicants.length === 0) {
        return <Typography color="text.secondary" sx={{ mt: 2, textAlign: 'center' }}>There are currently no applicants for this position.</Typography>;
    }

    const statusOptions: ApplicantStatus[] = ['Applied', 'Screening', 'Interview', 'Offered', 'Hired', 'Rejected'];

    return (
        <TableContainer component={Paper} sx={{ mt: 2 }} variant="outlined">
            <Table>
                <TableHead>
                    <TableRow>
                        <TableCell sx={{ fontWeight: 'bold' }}>Full Name</TableCell>
                        <TableCell sx={{ fontWeight: 'bold' }}>Email</TableCell>
                        <TableCell sx={{ fontWeight: 'bold' }}>Applied On</TableCell>
                        <TableCell sx={{ fontWeight: 'bold' }}>Status</TableCell>
                        <TableCell sx={{ fontWeight: 'bold', textAlign: 'center' }}>Resume</TableCell>
                    </TableRow>
                </TableHead>
                <TableBody>
                    {applicants.map((applicant) => (
                        <TableRow key={applicant._id}>
                            <TableCell>{applicant.fullName}</TableCell>
                            <TableCell>{applicant.email}</TableCell>
                            <TableCell>{new Date(applicant.createdAt).toLocaleDateString()}</TableCell>
                            <TableCell>
                                <Select
                                    value={applicant.status}
                                    onChange={(e) => handleStatusChange(e, applicant._id)}
                                    size="small"
                                    sx={{ minWidth: 120 }}
                                >
                                    {statusOptions.map(status => (
                                        <MenuItem key={status} value={status}>{status}</MenuItem>
                                    ))}
                                </Select>
                            </TableCell>
                            <TableCell sx={{ textAlign: 'center' }}>
                                <IconButton color="primary" onClick={() => handleDownloadResume(applicant.resume)} aria-label={`Download resume for ${applicant.fullName}`}>
                                    <DownloadForOfflineIcon />
                                </IconButton>
                            </TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        </TableContainer>
    );
};

const JobDetailPage: React.FC = () => {
    const { jobId } = useParams<{ jobId: string }>();
    const [job, setJob] = useState<JobDetail | null>(null);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (!jobId) {
            setError('Job ID is missing from the URL.');
            setLoading(false);
            return;
        }
        const fetchJobDetails = async () => {
            try {
                setLoading(true);
                const data = await getJobById(jobId);
                setJob(data);
            } catch (err: unknown) {
                setError((err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Failed to fetch job details.');
            } finally {
                setLoading(false);
            }
        };
        fetchJobDetails();
    }, [jobId]);

    const handleApplicantStatusChange = async (applicantId: string, newStatus: ApplicantStatus) => {
        if (!job) return;
        const originalApplicants = job.applicants;
        const updatedApplicants = job.applicants.map(app =>
            app._id === applicantId ? { ...app, status: newStatus } : app
        );
        setJob({ ...job, applicants: updatedApplicants });
        try {
            await updateApplicantStatus(applicantId, newStatus);
            toast.success("Applicant status updated!");
        } catch {
            toast.error("Failed to update status.");
            setJob({ ...job, applicants: originalApplicants });
        }
    };

    // --- FIX: Handler for the "Copy Public Link" button ---
    const handleCopyPublicLink = () => {
        if (!job || !job.slug) {
            toast.error("A public link cannot be generated for this job.");
            return;
        }
        // Construct the full URL using the browser's current origin
        const publicUrl = `${window.location.origin}/apply/${job.slug}`;
        navigator.clipboard.writeText(publicUrl)
            .then(() => {
                toast.success("Public application link copied to clipboard!");
            })
            .catch(() => {
                toast.error("Could not copy the link. Please try again.");
            });
    };

    if (loading) return <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}><CircularProgress /></Box>;
    if (error) return <Alert severity="error" sx={{ mt: 2 }}>{error}</Alert>;
    if (!job) return <Alert severity="warning" sx={{ mt: 2 }}>Job details could not be loaded.</Alert>;

    return (
        <Box>
            <Button component={Link} to="/recruitment" startIcon={<ArrowBackIcon />} sx={{ mb: 2 }}>Back to All Jobs</Button>

            <Paper sx={{ p: { xs: 2, sm: 3, md: 4 }, mb: 3 }}>
                <Stack direction="row" spacing={2} justifyContent="space-between" alignItems="flex-start" mb={2}>
                    <Typography variant="h4" component="h1" sx={{ fontWeight: 'bold' }}>{job.title}</Typography>
                    <Chip label={job.status} color={job.status === 'Open' ? 'success' : 'default'} />
                </Stack>
                <Typography variant="subtitle1" color="text.secondary" gutterBottom>{job.department} &bull; {job.location} &bull; {job.jobType}</Typography>
                <Divider sx={{ my: 3 }} />
                <Box sx={{ display: 'flex', flexDirection: { xs: 'column', md: 'row' }, gap: 4 }}>
                    <Box sx={{ flex: 2 }}>
                        <Typography variant="h6" gutterBottom>Job Description</Typography>
                        {formatText(job.description)}
                        {job.benefits && (<><Typography variant="h6" gutterBottom sx={{ mt: 3 }}>Benefits</Typography>{formatText(job.benefits)}</>)}
                    </Box>
                    <Box sx={{ flex: 1, minWidth: '250px' }}>
                        <Box sx={{ p: 2, backgroundColor: 'grey.100', borderRadius: 2 }}>
                            <Typography variant="h6" gutterBottom>Job Details</Typography>
                            <Typography variant="body1"><strong>Created by:</strong> {job.createdBy.fullName}</Typography>
                            <Typography variant="body1"><strong>Reporting to:</strong> {job.reportingTo || 'N/A'}</Typography>
                            <Typography variant="body1"><strong>Posted On:</strong> {new Date(job.createdAt).toLocaleDateString()}</Typography>

                            {/* --- FIX: Add the "Copy Public Link" button --- */}
                            {job.status === 'Open' && job.slug && (
                                <Button
                                    variant="outlined"
                                    startIcon={<ContentCopyIcon />}
                                    onClick={handleCopyPublicLink}
                                    sx={{ mt: 2, width: '100%' }}
                                >
                                    Copy Public Link
                                </Button>
                            )}
                        </Box>
                    </Box>
                </Box>
            </Paper>

            <Paper sx={{ p: { xs: 2, sm: 3 } }}>
                <Typography variant="h5" component="h2" sx={{ fontWeight: 'bold', mb: 2 }}>Applicants ({job.applicants.length})</Typography>
                <ApplicantsTable applicants={job.applicants} onStatusChange={handleApplicantStatusChange} />
            </Paper>
        </Box>
    );
};

export default JobDetailPage;
