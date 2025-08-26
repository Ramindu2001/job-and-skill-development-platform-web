import './style.css';
import * as React from 'react';
import { useState } from 'react';
import {
    Box,
    Container,
    TextField,
    Button,
    Typography,
    Paper,
    Alert,
    Divider,
} from '@mui/material';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import EmailOutlinedIcon from '@mui/icons-material/EmailOutlined';
import SendOutlinedIcon from '@mui/icons-material/SendOutlined';

const theme = createTheme({
    palette: {
        primary: {
            main: '#1565c0', // Professional blue
        },
        secondary: {
            main: '#e91e63', // Vibrant pink for accents
        },
        background: {
            default: '#f5f7fa', // Light gray background
        },
        error: {
            main: '#dc2626',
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
                    '&:disabled': {
                        backgroundColor: '#a5b4fc',
                        color: '#fff',
                        cursor: 'not-allowed',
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

export default function ForgotPassword() {
    const [email, setEmail] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [errors, setErrors] = useState({});
    const [isEmailSent, setIsEmailSent] = useState(false);

    const validateEmail = () => {
        const newErrors = {};
        if (!email) {
            newErrors.email = 'Email is required';
        } else if (!/\S+@\S+\.\S+/.test(email)) {
            newErrors.email = 'Please enter a valid email address';
        }
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSendResetLink = async () => {
        if (!validateEmail()) return;
        setIsLoading(true);
        try {
            // Simulate API call to send reset link
            await new Promise((resolve) => setTimeout(resolve, 2000));
            console.log('Sending password reset link to:', email);
            console.log('Reset link: http://localhost:5173/reset-password/sample-token-123');
            setIsEmailSent(true);
            setErrors({});
        } catch (error) {
            console.error('Email sending error:', error);
            setErrors({ general: 'Failed to send reset link. Please try again.' });
        } finally {
            setIsLoading(false);
        }
    };

    const handleInputChange = (e) => {
        setEmail(e.target.value);
        if (errors.email) {
            setErrors((prev) => ({ ...prev, email: '' }));
        }
    };

    return (
        <ThemeProvider theme={theme}>
            <Box
                sx={{
                    minHeight: '100vh',
                    display: 'flex',
                    alignItems: 'center',
                    background: 'linear-gradient(135deg, #e3f2fd 0%, #bbdefb 100%)',
                    p: 2,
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
                        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                            <Box sx={{ textAlign: 'center' }}>
                                <Box sx={{ display: 'flex', justifyContent: 'center', mb: 2 }}>
                                    <EmailOutlinedIcon sx={{ fontSize: 40, color: 'primary.main' }} />
                                </Box>
                                <Typography variant="h5" gutterBottom>Reset Password</Typography>
                                <Typography variant="body2" color="text.secondary">
                                    Enter your email to receive a password reset link
                                </Typography>
                            </Box>
                            {isEmailSent ? (
                                <Alert severity="success" sx={{ mb: 2 }}>
                                    A password reset link has been sent to <strong>{email}</strong>. Please check your inbox (and spam folder).
                                </Alert>
                            ) : (
                                <>
                                    {errors.general && <Alert severity="error" sx={{ mb: 2 }}>{errors.general}</Alert>}
                                    <TextField
                                        fullWidth
                                        label="Email Address"
                                        name="email"
                                        type="email"
                                        value={email}
                                        onChange={handleInputChange}
                                        error={!!errors.email}
                                        helperText={errors.email}
                                        variant="outlined"
                                        autoComplete="email"
                                        InputProps={{
                                            startAdornment: <EmailOutlinedIcon sx={{ color: 'grey.500', mr: 1 }} />,
                                        }}
                                    />
                                    <Button
                                        fullWidth
                                        variant="contained"
                                        color="primary"
                                        onClick={handleSendResetLink}
                                        disabled={isLoading}
                                        startIcon={isLoading ? null : <SendOutlinedIcon />}
                                    >
                                        {isLoading ? 'Sending Reset Link...' : 'Send Reset Link'}
                                    </Button>
                                </>
                            )}
                            <Divider sx={{ my: 3 }} />
                            <Box sx={{ textAlign: 'center' }}>
                                <Typography variant="body2" color="text.secondary" component="span">
                                    Remembered your password?{' '}
                                    <Button variant="text" color="primary" href="/login">
                                        Sign in here
                                    </Button>
                                </Typography>
                            </Box>
                            {/* <Box sx={{ textAlign: 'center', mt: 2, color: 'grey.600', typography: 'body2' }}>
                                © 2025 Your Company. All rights reserved.
                            </Box> */}
                        </Box>
                    </Paper>
                </Container>
            </Box>
        </ThemeProvider>
    );
}