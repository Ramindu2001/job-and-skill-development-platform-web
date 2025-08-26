import './style.css';
import { useState } from 'react';
import {
    Box,
    Container,
    TextField,
    Button,
    Typography,
    Link,
    Grid,
    Paper,
    Divider,
    Alert
} from '@mui/material';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import instance from '../../service/AxiosOrder';

const theme = createTheme({
    palette: {
        primary: {
            main: '#1565c0',
        },
        secondary: {
            main: '#e91e63',
        },
        background: {
            default: '#f5f7fa',
        },
    },
    typography: {
        fontFamily: '"Roboto", "Helvetica", "Arial", sans-serif',
        h5: {
            fontWeight: 600,
        },
        body2: {
            fontSize: '0.9rem',
        },
    },
    components: {
        MuiButton: {
            styleOverrides: {
                root: {
                    borderRadius: 8,
                    textTransform: 'none',
                    fontSize: '1rem',
                    padding: '10px 24px',
                    transition: 'all 0.3s ease',
                    '&:hover': {
                        transform: 'translateY(-2px)',
                        boxShadow: '0 4px 8px rgba(0, 0, 0, 0.2)',
                    },
                },
            },
        },
        MuiLink: {
            styleOverrides: {
                root: {
                    transition: 'color 0.3s ease',
                    '&:hover': {
                        color: '#1565c0',
                        textDecoration: 'underline',
                    },
                },
            },
        },
        MuiTextField: {
            styleOverrides: {
                root: {
                    '& .MuiOutlinedInput-root': {
                        borderRadius: 8,
                        '&:hover fieldset': {
                            borderColor: '#1565c0',
                        },
                    },
                },
            },
        },
    },
});

export default function LoginPage() {

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [apiMessage, setApiMessage] = useState('');
    const [apiSuccess, setApiSuccess] = useState(false);

    const handleSubmit = (event) => {
        event.preventDefault();

        instance.post('/auth/login', {
            email: email,
            password: password
        })
            .then(function (response) {
                setApiMessage(response.data.message);
                setApiSuccess(true);

                localStorage.setItem('token', response.data.token);

                location.reload();
            })
            .catch(function (error) {
                const errorMsg = error.response?.data?.message || 'Login failed';
                setApiMessage(errorMsg);
                setApiSuccess(false);
            });
    };

    return (
        <ThemeProvider theme={theme} >
            <Box
                sx={{
                    minHeight: '100vh',
                    display: 'flex',
                    alignItems: 'center',
                    background: 'linear-gradient(135deg, #e3f2fd 0%, #bbdefb 100%)',
                }}
            >
                <Container maxWidth="xs">
                    <Paper
                        elevation={6}
                        sx={{
                            p: 4,
                            borderRadius: 3,
                            backgroundColor: '#ffffff',
                            boxShadow: '0 8px 24px rgba(0, 0, 0, 0.12)',
                        }}
                    >
                        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                            <LockOutlinedIcon sx={{ fontSize: 40, color: 'primary.main', mb: 2 }} />
                            <Typography variant="h5" component="h1" gutterBottom>
                                Sign In
                            </Typography>
                            <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                                Access your account
                            </Typography>

                            <Box component="form" onSubmit={handleSubmit} sx={{ width: '100%' }}>
                                <TextField
                                    fullWidth
                                    label="Email Address"
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    required
                                    margin="normal"
                                    variant="outlined"
                                    autoComplete="email"
                                />
                                <TextField
                                    fullWidth
                                    label="Password"
                                    type="password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    required
                                    margin="normal"
                                    variant="outlined"
                                    autoComplete="current-password"
                                />

                                <Button
                                    type="submit"
                                    fullWidth
                                    variant="contained"
                                    color="primary"
                                    sx={{ mt: 3, mb: 2 }}
                                >
                                    Sign In
                                </Button>

                                {apiMessage && (
                                    <Alert severity={apiSuccess ? 'success' : 'error'} sx={{ mb: 2, width: '100%' }}>
                                        {apiMessage}
                                    </Alert>
                                )}

                                <Divider sx={{ my: 2 }}>OR</Divider>
                                <Grid container justifyContent="space-between" sx={{ mt: 1 }}>
                                    <Grid item>
                                        <Link href="/register" variant="body2">
                                            Create an account
                                        </Link>
                                    </Grid>
                                    <Grid item>
                                        <Link href="/forgot-password" variant="body2">
                                            Forgot Password?
                                        </Link>
                                    </Grid>
                                </Grid>
                            </Box>
                        </Box>
                    </Paper>
                </Container>
            </Box>
        </ThemeProvider>
    )
}
