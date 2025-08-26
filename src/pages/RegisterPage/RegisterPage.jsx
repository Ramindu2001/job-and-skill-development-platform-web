import './style.css';
import { useState } from 'react';
import instance from '../../service/AxiosOrder';
import {
    Box,
    Container,
    TextField,
    Button,
    Typography,
    Paper,
    FormControl,
    RadioGroup,
    FormControlLabel,
    Radio,
    LinearProgress,
    Alert,
    IconButton,
    Divider,
} from '@mui/material';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import EmailOutlinedIcon from '@mui/icons-material/EmailOutlined';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';
import PersonAddOutlinedIcon from '@mui/icons-material/PersonAddOutlined';
import PhoneOutlinedIcon from '@mui/icons-material/PhoneOutlined';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import SendOutlinedIcon from '@mui/icons-material/SendOutlined';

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
        MuiRadio: {
            styleOverrides: {
                root: {
                    color: '#6b7280',
                    '&.Mui-checked': {
                        color: '#1565c0',
                    },
                },
            },
        },
        MuiLinearProgress: {
            styleOverrides: {
                root: {
                    height: 6,
                    borderRadius: 3,
                    backgroundColor: '#e5e7eb',
                },
                bar: {
                    backgroundColor: '#1565c0',
                },
            },
        },
    },
});

export default function RegisterPage() {
    const [currentStep, setCurrentStep] = useState('email');
    const [formData, setFormData] = useState({
        email: '',
        userType: '',
        phone: '',
        password: '',
        confirmPassword: '',
    });
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [errors, setErrors] = useState({});
    const [verificationCode, setVerificationCode] = useState('');
    const [isEmailSent, setIsEmailSent] = useState(false);

    const validateEmail = () => {
        const newErrors = {};
        if (!formData.email) {
            newErrors.email = 'Email is required';
        } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
            newErrors.email = 'Please enter a valid email address';
        }
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const validateFullForm = () => {
        const newErrors = {};
        if (!formData.userType) {
            newErrors.userType = 'Please select a user type';
        }
        if (!formData.phone) {
            newErrors.phone = 'Phone number is required';
        } else if (!/^\+?[\d\s-()]+$/.test(formData.phone) || formData.phone.replace(/\D/g, '').length < 10) {
            newErrors.phone = 'Please enter a valid phone number';
        }
        if (!formData.password) {
            newErrors.password = 'Password is required';
        } else if (formData.password.length < 8) {
            newErrors.password = 'Password must be at least 8 characters';
        } else if (!/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(formData.password)) {
            newErrors.password = 'Password must contain uppercase, lowercase, and number';
        }
        if (!formData.confirmPassword) {
            newErrors.confirmPassword = 'Please confirm your password';
        } else if (formData.password !== formData.confirmPassword) {
            newErrors.confirmPassword = 'Passwords do not match';
        }
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }));
        if (errors[name]) {
            setErrors((prev) => ({
                ...prev,
                [name]: '',
            }));
        }
    };

    // ✅ Send verification email
    const handleSendVerification = async () => {
        if (!validateEmail()) return;
        setIsLoading(true);
        try {
            await instance.post('/auth/send-verification-code', { email: formData.email });
            setIsEmailSent(true);
            setCurrentStep('verification');
        } catch (error) {
            setErrors({ email: error.response?.data?.message || 'Failed to send verification email' });
        } finally {
            setIsLoading(false);
        }
    };

    // ✅ Verify code
    const handleVerifyEmail = async () => {
        if (!verificationCode) {
            setErrors({ verification: 'Please enter the verification code' });
            return;
        }
        setIsLoading(true);
        try {
            await instance.post('/auth/check-verification-code', {
                email: formData.email,
                code: verificationCode
            });
            setCurrentStep('details');
            setErrors({});
        } catch (error) {
            setErrors({ verification: error.response?.data?.message || 'Invalid or expired verification code' });
        } finally {
            setIsLoading(false);
        }
    };

    // ✅ Register user
    const handleRegister = async () => {
        if (!validateFullForm()) return;
        setIsLoading(true);
        try {
            await instance.post('/auth/register', {
                email: formData.email,
                password: formData.password,
                phone: formData.phone,
                type: formData.userType
            });
            alert('Registration successful! Welcome aboard!');
            setFormData({ email: '', userType: '', phone: '', password: '', confirmPassword: '' });
            setCurrentStep('email');
            setIsEmailSent(false);
            setVerificationCode('');
        } catch (error) {
            setErrors({ general: error.response?.data?.message || 'Registration failed. Please try again.' });
        } finally {
            setIsLoading(false);
        }
    };

    const renderEmailStep = () => (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <Box sx={{ textAlign: 'center' }}>
                <EmailOutlinedIcon sx={{ fontSize: 40, color: 'primary.main', mb: 2 }} />
                <Typography variant="h5">Create Account</Typography>
                <Typography variant="body2" color="text.secondary">
                    Enter your email to get started
                </Typography>
            </Box>
            <TextField
                fullWidth
                label="Email Address"
                name="email"
                type="email"
                value={formData.email}
                onChange={handleInputChange}
                error={!!errors.email}
                helperText={errors.email}
                variant="outlined"
                autoComplete="email"
            />
            <Button
                fullWidth
                variant="contained"
                color="primary"
                onClick={handleSendVerification}
                disabled={isLoading}
                startIcon={<SendOutlinedIcon />}
            >
                {isLoading ? 'Sending Verification...' : 'Send Verification Email'}
            </Button>
        </Box>
    );

    const renderVerificationStep = () => (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <Box sx={{ textAlign: 'center' }}>
                <CheckCircleOutlineIcon sx={{ fontSize: 40, color: 'primary.main', mb: 2 }} />
                <Typography variant="h5">Verify Email</Typography>
                <Typography variant="body2" color="text.secondary">
                    We've sent a verification code to <strong>{formData.email}</strong>
                </Typography>
            </Box>
            <TextField
                fullWidth
                label="Verification Code"
                type="text"
                value={verificationCode}
                onChange={(e) => setVerificationCode(e.target.value)}
                error={!!errors.verification}
                helperText={errors.verification}
                inputProps={{ maxLength: 6, style: { textAlign: 'center', letterSpacing: '0.5rem' } }}
            />
            <Button
                fullWidth
                variant="contained"
                color="primary"
                onClick={handleVerifyEmail}
                disabled={isLoading}
                startIcon={<CheckCircleOutlineIcon />}
            >
                {isLoading ? 'Verifying...' : 'Verify Email'}
            </Button>
            <Button
                fullWidth
                variant="outlined"
                color="primary"
                onClick={() => setCurrentStep('email')}
            >
                Change Email Address
            </Button>
        </Box>
    );

    const renderDetailsStep = () => (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <Box sx={{ textAlign: 'center' }}>
                <PersonAddOutlinedIcon sx={{ fontSize: 40, color: 'primary.main', mb: 2 }} />
                <Typography variant="h5">Complete Registration</Typography>
                <Typography variant="body2" color="text.secondary">
                    Fill in your details to create your account
                </Typography>
            </Box>
            <FormControl fullWidth error={!!errors.userType}>
                <Typography variant="body2" sx={{ mb: 1, fontWeight: 500 }}>I am a:</Typography>
                <RadioGroup
                    row
                    name="userType"
                    value={formData.userType}
                    onChange={handleInputChange}
                >
                    <FormControlLabel value="trainer" control={<Radio />} label="Trainer" />
                    <FormControlLabel value="employer" control={<Radio />} label="Employer" />
                </RadioGroup>
                {errors.userType && <Typography variant="caption" color="error">{errors.userType}</Typography>}
            </FormControl>
            <TextField
                fullWidth
                label="Phone Number"
                name="phone"
                type="tel"
                value={formData.phone}
                onChange={handleInputChange}
                error={!!errors.phone}
                helperText={errors.phone}
                variant="outlined"
            />
            <TextField
                fullWidth
                label="Password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                value={formData.password}
                onChange={handleInputChange}
                error={!!errors.password}
                helperText={errors.password}
                variant="outlined"
                InputProps={{
                    endAdornment: (
                        <IconButton onClick={() => setShowPassword(!showPassword)} edge="end">
                            {showPassword ? <VisibilityOff /> : <Visibility />}
                        </IconButton>
                    ),
                }}
            />
            <TextField
                fullWidth
                label="Confirm Password"
                name="confirmPassword"
                type={showConfirmPassword ? 'text' : 'password'}
                value={formData.confirmPassword}
                onChange={handleInputChange}
                error={!!errors.confirmPassword}
                helperText={errors.confirmPassword}
                variant="outlined"
                InputProps={{
                    endAdornment: (
                        <IconButton onClick={() => setShowConfirmPassword(!showConfirmPassword)} edge="end">
                            {showConfirmPassword ? <VisibilityOff /> : <Visibility />}
                        </IconButton>
                    ),
                }}
            />
            <Button
                fullWidth
                variant="contained"
                color="primary"
                onClick={handleRegister}
                disabled={isLoading}
                startIcon={<PersonAddOutlinedIcon />}
            >
                {isLoading ? 'Creating Account...' : 'Create Account'}
            </Button>
        </Box>
    );

    return (
        <ThemeProvider theme={theme}>
            <Box sx={{
                minHeight: '100vh',
                display: 'flex',
                alignItems: 'center',
                background: 'linear-gradient(135deg, #e3f2fd 0%, #bbdefb 100%)',
                p: 2,
            }}>
                <Container maxWidth="xs">
                    <Paper elevation={6} sx={{ p: 4, borderRadius: 3, backgroundColor: '#ffffff' }}>
                        <Box sx={{ mb: 3 }}>
                            <LinearProgress
                                variant="determinate"
                                value={currentStep === 'email' ? 33 : currentStep === 'verification' ? 66 : 100}
                                sx={{ mb: 1 }}
                            />
                            <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                                <Typography color={currentStep === 'email' ? 'primary.main' : 'text.secondary'}>Email</Typography>
                                <Typography color={currentStep === 'verification' ? 'primary.main' : 'text.secondary'}>Verify</Typography>
                                <Typography color={currentStep === 'details' ? 'primary.main' : 'text.secondary'}>Details</Typography>
                            </Box>
                        </Box>
                        {errors.general && <Alert severity="error" sx={{ mb: 2 }}>{errors.general}</Alert>}
                        {currentStep === 'email' && renderEmailStep()}
                        {currentStep === 'verification' && renderVerificationStep()}
                        {currentStep === 'details' && renderDetailsStep()}
                        <Divider sx={{ my: 3 }} />
                        <Box sx={{ textAlign: 'center' }}>
                            <Typography variant="body2">
                                Already have an account?{' '}
                                <Button variant="text" color="primary" href="/login">
                                    Sign in here
                                </Button>
                            </Typography>
                        </Box>
                    </Paper>
                </Container>
            </Box>
        </ThemeProvider>
    )
}