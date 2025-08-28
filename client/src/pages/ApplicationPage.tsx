import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { useForm, Controller } from 'react-hook-form';
import axios from 'axios';
import {
    Box,
    Container,
    Typography,
    TextField,
    Button,
    CircularProgress,
    Alert,
    Paper,
    Slide,
    Avatar,
    Chip,
    Fade,
    useMediaQuery,
    useTheme,
} from '@mui/material';
import WorkOutlineIcon from '@mui/icons-material/WorkOutline';
import BusinessIcon from '@mui/icons-material/Business';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';

interface ApplicationFormData {
    fullName: string;
    email: string;
    phone: string;
    coverLetter?: string;
    resume: FileList;
}

interface JobData {
    title: string;
    department: string;
    location: string;
    jobType: string;
    description: string;
    benefits?: string;
}

const api = axios.create({ baseURL: '/api' });

const GlassPaper = (props: any) => (
    <Paper
        elevation={8}
        sx={{
            p: { xs: 2, sm: 3, md: 5 },
            borderRadius: '20px',
            backdropFilter: 'blur(12px)',
            backgroundColor: 'rgba(255, 255, 255, 0.75)',
            border: '1px solid rgba(255, 255, 255, 0.2)',
            boxShadow: '0 8px 32px 0 rgba(31, 38, 135, 0.15)',
        }}
        {...props}
    />
);

export default function ApplicationPage() {
    const { jobSlug } = useParams<{ jobSlug: string }>();
    const [job, setJob] = useState<JobData | null>(null);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);
    const [isSubmitted, setIsSubmitted] = useState<boolean>(false);
    const [fileName, setFileName] = useState<string>('');

    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

    const {
        control,
        handleSubmit,
        formState: { errors, isSubmitting },
    } = useForm<ApplicationFormData>({
        defaultValues: {
            fullName: '',
            email: '',
            phone: '',
            coverLetter: '',
        },
    });

    useEffect(() => {
        const fetchJob = async () => {
            if (!jobSlug) {
                setLoading(false);
                setError('Job identifier is missing.');
                return;
            }
            try {
                const { data } = await api.get(`/jobs/public/${jobSlug}`);
                setJob(data);
            } catch (err) {
                setError('This job opening could not be found or is no longer available.');
            } finally {
                setLoading(false);
            }
        };
        fetchJob();
    }, [jobSlug]);

    const onSubmit = async (data: ApplicationFormData) => {
        if (!jobSlug || !data.resume || data.resume.length === 0) {
            setError('A resume file is required.');
            return;
        }
        const formData = new FormData();
        formData.append('fullName', data.fullName);
        formData.append('email', data.email);
        formData.append('phone', data.phone);
        formData.append('coverLetter', data.coverLetter || '');
        formData.append('resume', data.resume[0]);

        try {
            await api.post(`/jobs/public/apply/${jobSlug}`, formData);
            setIsSubmitted(true);
        } catch (err: any) {
            setError(err.response?.data?.message || 'An unexpected error occurred.');
        }
    };

    const PageWrapper = ({ children }: { children: React.ReactNode }) => (
        <Box
            sx={{
                minHeight: '100vh',
                background: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)',
                py: { xs: 3, md: 8 },
            }}
        >
            <Container maxWidth="lg">{children}</Container>
        </Box>
    );

    if (loading) {
        return (
            <PageWrapper>
                <CircularProgress sx={{ display: 'block', mx: 'auto' }} />
            </PageWrapper>
        );
    }

    if (isSubmitted) {
        return (
            <PageWrapper>
                <Fade in={true} timeout={1000}>
                    <Box sx={{ textAlign: 'center', maxWidth: 'md', mx: 'auto' }}>
                        <GlassPaper>
                            <Avatar sx={{ bgcolor: 'success.main', width: 80, height: 80, mx: 'auto', mb: 3 }}>
                                <CheckCircleOutlineIcon sx={{ fontSize: 50 }} />
                            </Avatar>
                            <Typography variant={isMobile ? 'h4' : 'h3'} component="h1" gutterBottom sx={{ fontWeight: 700 }}>
                                Application Sent!
                            </Typography>
                            <Typography variant="h6" color="text.secondary">
                                Thank you for applying for the <strong>{job?.title}</strong> position. We've received your application and will be in touch if your profile is a match.
                            </Typography>
                        </GlassPaper>
                    </Box>
                </Fade>
            </PageWrapper>
        );
    }

    if (error) {
        return (
            <PageWrapper>
                <Alert severity="error">{error}</Alert>
            </PageWrapper>
        );
    }

    return (
        <PageWrapper>
            <Slide in={true} direction="up" timeout={500}>
                <GlassPaper>
                    <Box
                        sx={{
                            display: 'flex',
                            flexDirection: { xs: 'column', md: 'row' },
                            gap: { xs: 4, md: 6 },
                        }}
                    >
                        {/* Job Description */}
                        <Box sx={{ flex: 5 }}>
                            <Typography variant={isMobile ? 'h4' : 'h3'} component="h1" sx={{ fontWeight: 700, mb: 1.5 }}>
                                {job?.title}
                            </Typography>
                            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1.2, mb: 3 }}>
                                <Chip icon={<BusinessIcon />} label={job?.department} />
                                <Chip icon={<LocationOnIcon />} label={job?.location} />
                                <Chip icon={<WorkOutlineIcon />} label={job?.jobType} />
                            </Box>
                            <Typography variant={isMobile ? 'h6' : 'h5'} sx={{ fontWeight: 600, mb: 1 }}>
                                About the Role
                            </Typography>
                            <Typography variant="body1" color="text.secondary" sx={{ mb: 3, whiteSpace: 'pre-wrap' }}>
                                {job?.description}
                            </Typography>
                            {job?.benefits && (
                                <>
                                    <Typography variant={isMobile ? 'h6' : 'h5'} sx={{ fontWeight: 600, mb: 1 }}>
                                        Perks & Benefits
                                    </Typography>
                                    <Typography variant="body1" color="text.secondary" sx={{ whiteSpace: 'pre-wrap' }}>
                                        {job.benefits}
                                    </Typography>
                                </>
                            )}
                        </Box>

                        {/* Application Form */}
                        <Box sx={{ flex: 7 }}>
                            <Typography variant={isMobile ? 'h5' : 'h4'} component="h2" sx={{ fontWeight: 600, mb: 3 }}>
                                Apply Now
                            </Typography>
                            <form onSubmit={handleSubmit(onSubmit)} noValidate>
                                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
                                    <Controller
                                        name="fullName"
                                        control={control}
                                        rules={{ required: 'Full name is required' }}
                                        render={({ field }) => (
                                            <TextField {...field} fullWidth label="Full Name" error={!!errors.fullName} helperText={errors.fullName?.message} />
                                        )}
                                    />

                                    <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, gap: 2.5 }}>
                                        <Controller
                                            name="email"
                                            control={control}
                                            rules={{
                                                required: 'A valid email is required',
                                                pattern: { value: /^\S+@\S+$/i, message: 'Invalid email format' },
                                            }}
                                            render={({ field }) => (
                                                <TextField {...field} type="email" fullWidth label="Email Address" error={!!errors.email} helperText={errors.email?.message} />
                                            )}
                                        />
                                        <Controller
                                            name="phone"
                                            control={control}
                                            rules={{ required: 'Phone number is required' }}
                                            render={({ field }) => (
                                                <TextField {...field} fullWidth label="Phone Number" error={!!errors.phone} helperText={errors.phone?.message} />
                                            )}
                                        />
                                    </Box>

                                    <Controller
                                        name="coverLetter"
                                        control={control}
                                        render={({ field }) => <TextField {...field} fullWidth multiline rows={4} label="Cover Letter (Optional)" />}
                                    />

                                    {/* Resume Upload */}
                                    <Button
                                        variant="outlined"
                                        component="label"
                                        fullWidth
                                        startIcon={<CloudUploadIcon />}
                                        sx={{
                                            py: 1.5,
                                            textTransform: 'none',
                                            justifyContent: 'flex-start',
                                            fontSize: isMobile ? '0.85rem' : '1rem',
                                        }}
                                    >
                                        {fileName || 'Upload Resume (PDF, DOC, DOCX)'}
                                        <Controller
                                            name="resume"
                                            control={control}
                                            rules={{ required: 'A resume file is required' }}
                                            render={({ field: { onChange, name, ref } }) => (
                                                <input
                                                    type="file"
                                                    hidden
                                                    accept=".pdf,.doc,.docx"
                                                    name={name}
                                                    ref={ref}
                                                    onChange={(e) => {
                                                        onChange(e.target.files);
                                                        setFileName(e.target.files && e.target.files[0] ? e.target.files[0].name : '');
                                                    }}
                                                />
                                            )}
                                        />
                                    </Button>
                                    {errors.resume && (
                                        <Typography color="error" variant="caption" sx={{ mt: -1, display: 'block' }}>
                                            {errors.resume?.message}
                                        </Typography>
                                    )}

                                    <Button
                                        type="submit"
                                        fullWidth
                                        variant="contained"
                                        size="large"
                                        disabled={isSubmitting}
                                        sx={{ py: 1.5, fontWeight: 'bold' }}
                                    >
                                        {isSubmitting ? <CircularProgress size={24} color="inherit" /> : 'Submit Application'}
                                    </Button>
                                </Box>
                            </form>
                        </Box>
                    </Box>
                </GlassPaper>
            </Slide>
        </PageWrapper>
    );
}
