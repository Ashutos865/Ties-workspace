import { useState, useEffect } from 'react';
import {
    Box,
    Typography,
    CircularProgress,
    Alert,
    Paper,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    TablePagination,
    TextField,
    InputAdornment,
    Container,
    useTheme,
    useMediaQuery,
    Card,
    CardContent,
    Divider,
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import toast from 'react-hot-toast';
import { format } from 'date-fns';
import { getAllAttendanceRecords, AttendanceRecord } from '../services/attendanceService';

// Helper functions
const formatTime = (dateString?: string) => {
    if (!dateString) return 'N/A';
    return format(new Date(dateString), 'hh:mm a');
};
const formatDate = (dateString: string) => {
    return format(new Date(dateString), 'MMMM dd, yyyy');
};

export default function AdminAttendanceRecordsPage() {
    const [records, setRecords] = useState<AttendanceRecord[]>([]);
    const [filteredRecords, setFilteredRecords] = useState<AttendanceRecord[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(10);
    const [searchTerm, setSearchTerm] = useState('');

    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

    // Fetch Data
    useEffect(() => {
        const fetchAllRecords = async () => {
            try {
                setLoading(true);
                const data = await getAllAttendanceRecords();
                const sanitizedData = data.map(record => {
                    if (typeof record.employee === 'string') {
                        return {
                            ...record,
                            employee: { _id: record.employee, fullName: 'Unknown User', email: 'N/A', role: 'EMPLOYEE' as const },
                        };
                    }
                    return record;
                });
                setRecords(sanitizedData);
                setFilteredRecords(sanitizedData);
            } catch (err: any) {
                const errorMessage = err.response?.data?.message || 'Failed to fetch attendance records.';
                setError(errorMessage);
                toast.error(errorMessage);
            } finally {
                setLoading(false);
            }
        };
        fetchAllRecords();
    }, []);

    // Filter Search
    useEffect(() => {
        const lowercasedFilter = searchTerm.toLowerCase();
        const filteredData = records.filter(item => {
            const employeeName = (item.employee && typeof item.employee === 'object') ? item.employee.fullName : '';
            return (
                employeeName.toLowerCase().includes(lowercasedFilter) ||
                formatDate(item.date).toLowerCase().includes(lowercasedFilter)
            );
        });
        setFilteredRecords(filteredData);
    }, [searchTerm, records]);

    // Pagination
    const handleChangePage = (_event: unknown, newPage: number) => {
        setPage(newPage);
    };
    const handleChangeRowsPerPage = (event: React.ChangeEvent<HTMLInputElement>) => {
        setRowsPerPage(parseInt(event.target.value, 10));
        setPage(0);
    };

    if (loading) {
        return <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}><CircularProgress /></Box>;
    }
    if (error) {
        return <Alert severity="error" sx={{ mt: 2 }}>{error}</Alert>;
    }

    return (
        <Container maxWidth="lg" sx={{ mt: isMobile ? 2 : 4, mb: isMobile ? 2 : 4 }}>
            <Typography
                variant={isMobile ? 'h5' : 'h4'}
                component="h1"
                sx={{ fontWeight: 'bold', mb: 3 }}
            >
                All Attendance Records
            </Typography>

            <Paper elevation={3} sx={{ p: isMobile ? 1.5 : 2, width: '100%' }}>
                <TextField
                    fullWidth
                    size={isMobile ? 'small' : 'medium'}
                    variant="outlined"
                    placeholder="Search by name or date..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    InputProps={{
                        startAdornment: (
                            <InputAdornment position="start">
                                <SearchIcon fontSize={isMobile ? 'small' : 'medium'} />
                            </InputAdornment>
                        ),
                    }}
                    sx={{ mb: 2 }}
                />

                {/* Desktop Table */}
                {!isMobile && (
                    <TableContainer sx={{ overflowX: 'auto' }}>
                        <Table sx={{ minWidth: 650 }} aria-label="attendance table">
                            <TableHead>
                                <TableRow>
                                    <TableCell sx={{ fontWeight: 'bold' }}>Employee Name</TableCell>
                                    <TableCell sx={{ fontWeight: 'bold' }}>Date</TableCell>
                                    <TableCell sx={{ fontWeight: 'bold' }}>Check-In Time</TableCell>
                                    <TableCell sx={{ fontWeight: 'bold' }}>Check-Out Time</TableCell>
                                    <TableCell sx={{ fontWeight: 'bold' }}>Status</TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {filteredRecords.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage).map((record) => (
                                    <TableRow key={record._id} hover>
                                        <TableCell>{(typeof record.employee === 'object') ? record.employee.fullName : 'Unknown'}</TableCell>
                                        <TableCell>{formatDate(record.date)}</TableCell>
                                        <TableCell>{formatTime(record.checkInTime)}</TableCell>
                                        <TableCell>{formatTime(record.checkOutTime)}</TableCell>
                                        <TableCell>{record.status}</TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </TableContainer>
                )}

                {/* Mobile Card View */}
                {isMobile && (
                    <Box>
                        {filteredRecords.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage).map((record) => (
                            <Card key={record._id} variant="outlined" sx={{ mb: 2 }}>
                                <CardContent>
                                    <Typography variant="subtitle1" fontWeight="bold">
                                        {(typeof record.employee === 'object') ? record.employee.fullName : 'Unknown'}
                                    </Typography>
                                    <Divider sx={{ my: 1 }} />
                                    <Typography variant="body2"><strong>Date:</strong> {formatDate(record.date)}</Typography>
                                    <Typography variant="body2"><strong>Check-In:</strong> {formatTime(record.checkInTime)}</Typography>
                                    <Typography variant="body2"><strong>Check-Out:</strong> {formatTime(record.checkOutTime)}</Typography>
                                    <Typography variant="body2"><strong>Status:</strong> {record.status}</Typography>
                                </CardContent>
                            </Card>
                        ))}
                    </Box>
                )}

                <TablePagination
                    rowsPerPageOptions={[5, 10, 25]}
                    component="div"
                    count={filteredRecords.length}
                    rowsPerPage={rowsPerPage}
                    page={page}
                    onPageChange={handleChangePage}
                    onRowsPerPageChange={handleChangeRowsPerPage}
                />
            </Paper>
        </Container>
    );
}
