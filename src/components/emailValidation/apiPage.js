import React, { useState } from 'react';
import {
    Paper,
    Typography,
    Button,
    IconButton,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Box,
    TablePagination,
    Stack,
    Link,
    InputBase,
    Snackbar,
    Switch,
    Alert,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
} from '@mui/material';
import {
    Visibility,
    VisibilityOff,
    ContentCopy,
    Delete,
} from '@mui/icons-material';
import toast from 'react-hot-toast';

const ApiPage = () => {

    //this is demo data
    const batchRequests = [
        {
            id: "67k51d4df9f3136e5d368f8",
            quantity: 6155,
            created: "01-02-2025 00:28",
            started: "01-02-2025 00:31",
            completed: "01-02-2025 00:41"
        },
        {
            id: "67k51c01d2c15a70a1eda3eb8",
            quantity: 10000,
            created: "01-02-2025 00:22",
            started: "01-02-2025 00:23",
            completed: "01-02-2025 00:36"
        },
        {
            id: "67k51e88a7b419f5d214ab78",
            quantity: 7500,
            created: "01-02-2025 00:15",
            started: "01-02-2025 00:18",
            completed: "01-02-2025 00:30"
        },
        {
            id: "67k51f35c28f4971a3bd5f62",
            quantity: 4300,
            created: "01-02-2025 00:40",
            started: "01-02-2025 00:42",
            completed: "01-02-2025 00:55"
        },
        {
            id: "67k5204d12c3a95b0f4e2f88",
            quantity: 9200,
            created: "01-02-2025 00:05",
            started: "01-02-2025 00:07",
            completed: "01-02-2025 00:20"
        },
        {
            id: "67k521aa4f68e279c9b27d33",
            quantity: 5100,
            created: "01-02-2025 00:50",
            started: "01-02-2025 00:52",
            completed: "01-02-2025 01:05"
        },
        {
            id: "67k52289f6a1b672d2e847aa",
            quantity: 8400,
            created: "01-02-2025 00:12",
            started: "01-02-2025 00:14",
            completed: "01-02-2025 00:26"
        },
        {
            id: "67k52355f9d3c984e1a927bf",
            quantity: 3800,
            created: "01-02-2025 00:32",
            started: "01-02-2025 00:34",
            completed: "01-02-2025 00:47"
        },
        {
            id: "67k52422a8e57b72f3d7a0ce",
            quantity: 7200,
            created: "01-02-2025 00:20",
            started: "01-02-2025 00:21",
            completed: "01-02-2025 00:35"
        },
        {
            id: "67k5258b3f2a5c68d5f4a7a1",
            quantity: 11000,
            created: "01-02-2025 00:02",
            started: "01-02-2025 00:03",
            completed: "01-02-2025 00:17"
        },
        {
            id: "67k5266ca4b9d147c6e25f33",
            quantity: 5900,
            created: "01-02-2025 00:55",
            started: "01-02-2025 00:57",
            completed: "01-02-2025 01:10"
        },
        {
            id: "67k5273fe69b9b4812d37a99",
            quantity: 4500,
            created: "01-02-2025 00:08",
            started: "01-02-2025 00:09",
            completed: "01-02-2025 00:22"
        },
        {
            id: "67k528cb64a1f7e23b9a59b5",
            quantity: 6800,
            created: "01-02-2025 00:36",
            started: "01-02-2025 00:38",
            completed: "01-02-2025 00:52"
        },
        {
            id: "67k529a2c8e4a478b5d019c8",
            quantity: 8900,
            created: "01-02-2025 00:45",
            started: "01-02-2025 00:46",
            completed: "01-02-2025 01:00"
        },
        {
            id: "67k52a71d5b4e3a62c7e4dba",
            quantity: 9700,
            created: "01-02-2025 00:25",
            started: "01-02-2025 00:27",
            completed: "01-02-2025 00:40"
        },
        {
            id: "67k52b3b4f7c6e8d49a258dc",
            quantity: 3200,
            created: "01-02-2025 00:58",
            started: "01-02-2025 01:00",
            completed: "01-02-2025 01:12"
        },
        {
            id: "67k52c19e8d4a74b3f527bd1",
            quantity: 8100,
            created: "01-02-2025 00:17",
            started: "01-02-2025 00:19",
            completed: "01-02-2025 00:32"
        },
        {
            id: "67k52d80c6a4e2f7b8d1a9b3",
            quantity: 7300,
            created: "01-02-2025 00:10",
            started: "01-02-2025 00:11",
            completed: "01-02-2025 00:24"
        },
        {
            id: "67k52e55f1a3b4e6c9d782ba",
            quantity: 6400,
            created: "01-02-2025 00:42",
            started: "01-02-2025 00:44",
            completed: "01-02-2025 00:58"
        },
        {
            id: "67k52f22b6e4a19d2c5d47a8",
            quantity: 7700,
            created: "01-02-2025 00:06",
            started: "01-02-2025 00:07",
            completed: "01-02-2025 00:20"
        },
        {
            id: "67k530008e4a3c5b4d7a2f89",
            quantity: 5400,
            created: "01-02-2025 00:30",
            started: "01-02-2025 00:32",
            completed: "01-02-2025 00:46"
        },
        {
            id: "67k530dde4a9b5c3f2d7a1b4",
            quantity: 6800,
            created: "01-02-2025 00:13",
            started: "01-02-2025 00:15",
            completed: "01-02-2025 00:28"
        },
        {
            id: "67k531bba6e2f4b7d8c2a5d3",
            quantity: 9900,
            created: "01-02-2025 00:48",
            started: "01-02-2025 00:50",
            completed: "01-02-2025 01:04"
        },
        {
            id: "67k5328e4a3d7c5b2d9a1f68",
            quantity: 4100,
            created: "01-02-2025 00:56",
            started: "01-02-2025 00:58",
            completed: "01-02-2025 01:11"
        }
    ];

    const [apiKeys, setApiKeys] = useState([]);
    const [visibleKeys, setVisibleKeys] = useState({});
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(10);
    const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'info' });
    const [deleteDialog, setDeleteDialog] = useState({ open: false, keyId: null });

    const generateRandomKey = () => {
        const prefix = Math.random().toString(36).substring(2, 6);
        const suffix = Math.random().toString(36).substring(2, 6);
        return `${prefix}${suffix}`;
    };

    const handleGenerateKey = () => {
        try {
            const newKey = {
                id: Math.random().toString(36).substring(2, 6),
                value: generateRandomKey(),
                enabled: true
            };
            setApiKeys(prev => [...prev, newKey]);
            toast.success('New API key generated successfully!', { duration: 3000 });
        }
        catch (error) {
            toast.error('Failed to generate API key');
        }
    };

    const handleToggleKey = (keyId) => {
        setApiKeys(prev =>
            prev.map(key => key.id === keyId ? { ...key, enabled: !key.enabled } : key)
        );
        const key = apiKeys.find(k => k.id === keyId);
        toast.success(`API key ${!key.enabled ? 'enabled' : 'disabled'} successfully`, {
            duration: 3000,
            style: {
                background: '#2196F3',
                color: '#fff',
            },
        });
    };

    const handleDeleteKey = (keyId) => {
        setApiKeys(prev => prev.filter(key => key.id !== keyId));
        setDeleteDialog({ open: false, keyId: null });
        toast.success('API key deleted successfully', {
            duration: 3000,
            style: {
                background: '#f44336',
                color: '#fff',
            },
            iconTheme: {
                primary: '#fff',
                secondary: '#f44336',
            },
        });
    };

    const toggleKeyVisibility = (keyId) => {
        setVisibleKeys(prev => ({
            ...prev,
            [keyId]: !prev[keyId]
        }));
    };

    const copyToClipboard = async (apiKey) => {
        try {
            await navigator.clipboard.writeText(apiKey);
            toast.success('API key copied to clipboard', { duration: 2000, });
        } catch (error) {
            toast.error('Failed to copy API key', {
                duration: 2000,
                style: {
                    background: '#f44336',
                    color: '#fff',
                },
            });
        }
    };

    const paginatedData = batchRequests.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);

    const handleChangePage = (event, newPage) => {
        setPage(newPage);
    };

    const handleChangeRowsPerPage = (event) => {
        setRowsPerPage(parseInt(event.target.value, 10));
        setPage(0);
    };

    return (
        <Stack spacing={3} maxWidth='1200px' >
            
            {/* API Keys Section */}
            <Paper elevation={1} sx={{ p: 3, minWidth: '100%' }}>
                <Typography variant="h6" gutterBottom>
                    List of API keys
                </Typography>

                <Box sx={{ mt: 2 }}>
                    <Stack spacing={2}>
                        {apiKeys.map((key) => (
                            <Box
                                key={key.id}
                                sx={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: 1,
                                    p: 2,
                                    border: '1px solid',
                                    borderColor: 'divider',
                                    borderRadius: 1,
                                }}
                            >
                                <InputBase
                                    fullWidth
                                    value={visibleKeys[key.id] ? key.value : key.value.replace(/[^*]/g, '*')}
                                    sx={{
                                        fontFamily: 'monospace',
                                        bgcolor: 'grey.100',
                                        p: 1,
                                        borderRadius: 1,
                                        fontSize: '0.875rem'
                                    }}
                                    readOnly
                                />
                                <IconButton
                                    onClick={() => toggleKeyVisibility(key.id)}
                                    size="small"
                                >
                                    {visibleKeys[key.id] ? <VisibilityOff /> : <Visibility />}
                                </IconButton>
                                <IconButton
                                    onClick={() => copyToClipboard(key.value)}
                                    size="small"
                                >
                                    <ContentCopy />
                                </IconButton>
                                <Switch
                                    checked={key.enabled}
                                    onChange={() => handleToggleKey(key.id)}
                                    color="success"
                                />
                                <IconButton
                                    color="error"
                                    size="small"
                                    onClick={() => setDeleteDialog({ open: true, keyId: key.id })}
                                >
                                    <Delete />
                                </IconButton>
                            </Box>
                        ))}
                    </Stack>

                    <Button
                        variant='contained'
                        color='primary'
                        onClick={handleGenerateKey}
                        sx={{ mt: 2 }}
                    >
                        Generate API key
                    </Button>

                    <Typography variant="body2" sx={{ mt: 2, color: 'text.secondary' }}>
                        For full Success.ai API Reference please visit{' '}
                        <Link href="" underline="hover">
                            ref
                        </Link>
                    </Typography>
                </Box>
            </Paper>
            {/* Snackbar for notifications */}
            <Snackbar
                open={snackbar.open}
                autoHideDuration={6000}
                onClose={() => setSnackbar(prev => ({ ...prev, open: false }))}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
            >
                <Alert
                    onClose={() => setSnackbar(prev => ({ ...prev, open: false }))}
                    severity={snackbar.severity}
                    variant="filled"
                    sx={{ width: '100%' }}
                >
                    {snackbar.message}
                </Alert>
            </Snackbar>

            {/* Delete Confirmation Dialog */}
            <Dialog
                open={deleteDialog.open}
                onClose={() => setDeleteDialog({ open: false, keyId: null })}
            >
                <DialogTitle>Delete API Key</DialogTitle>
                <DialogContent>
                    <Typography>
                        Are you sure you want to delete this API key? This action cannot be undone.
                    </Typography>
                </DialogContent>
                <DialogActions>
                    <Button
                        onClick={() => setDeleteDialog({ open: false, keyId: null })}
                    >
                        Cancel
                    </Button>
                    <Button
                        onClick={() => handleDeleteKey(deleteDialog.keyId)}
                        color="error"
                        variant="contained"
                    >
                        Delete
                    </Button>
                </DialogActions>
            </Dialog>

            {/* Batch Requests Section */}
            <Paper elevation={1} sx={{ p: 3 }}>
                <Typography variant="h6" gutterBottom>
                    API batch requests
                </Typography>

                <TableContainer>
                    <Table size="small">
                        <TableHead>
                            <TableRow>
                                <TableCell>ID</TableCell>
                                <TableCell>QUANTITY</TableCell>
                                <TableCell>CREATED</TableCell>
                                <TableCell>STARTED</TableCell>
                                <TableCell>COMPLETED</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {paginatedData.map((row) => (
                                <TableRow key={row.id} hover>
                                    <TableCell sx={{ fontFamily: 'monospace' }}>{row.id}</TableCell>
                                    <TableCell>{row.quantity}</TableCell>
                                    <TableCell>{row.created}</TableCell>
                                    <TableCell>{row.started}</TableCell>
                                    <TableCell>{row.completed}</TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </TableContainer>
                <TablePagination
                    rowsPerPageOptions={[5, 10, 20]}
                    component="div"
                    count={batchRequests.length}
                    rowsPerPage={rowsPerPage}
                    page={page}
                    onPageChange={handleChangePage}
                    onRowsPerPageChange={handleChangeRowsPerPage}
                />

                {/* <Box sx={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    mt: 2
                }}>

                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <Typography variant="body2">Items per page:</Typography>
                            <Select
                                value={rowsPerPage}
                                onChange={handleChangeRowsPerPage}
                                size="small"
                                sx={{ minWidth: 70 }}
                            >
                                <MenuItem value={5}>5</MenuItem>
                                <MenuItem value={10}>10</MenuItem>
                                <MenuItem value={20}>20</MenuItem>
                            </Select>
                        </Box>

                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <Typography variant="body2">1-10 of 160</Typography>
                            <IconButton size="small" disabled={page === 0}>
                                <NavigateBefore />
                            </IconButton>
                            <IconButton size="small">
                                <NavigateNext />
                            </IconButton>
                        </Box>
                    </Box>
                </Box> */}
            </Paper>

        </Stack>
    );
};

export default ApiPage;