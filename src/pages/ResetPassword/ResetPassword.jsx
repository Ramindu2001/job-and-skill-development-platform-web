import * as React from 'react';
import { useState } from 'react';
import { useParams } from 'react-router-dom';
import {
  Box,
  Container,
  TextField,
  Button,
  Typography,
  Paper,
  Alert,
  IconButton,
  Divider,
} from '@mui/material';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';
import PasswordOutlinedIcon from '@mui/icons-material/PasswordOutlined';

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
  },
});

export default function ResetPassword() {
  const { token } = useParams(); // Get token from URL
  const [formData, setFormData] = useState({
    newPassword: '',
    confirmPassword: '',
  });
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [isResetSuccessful, setIsResetSuccessful] = useState(false);

  const validatePasswordForm = () => {
    const newErrors = {};
    if (!formData.newPassword) {
      newErrors.newPassword = 'New password is required';
    } else if (formData.newPassword.length < 8) {
      newErrors.newPassword = 'Password must be at least 8 characters';
    } else if (!/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(formData.newPassword)) {
      newErrors.newPassword = 'Password must contain uppercase, lowercase, and number';
    }
    if (!formData.confirmPassword) {
      newErrors.confirmPassword = 'Please confirm your password';
    } else if (formData.newPassword !== formData.confirmPassword) {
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
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const handleResetPassword = async () => {
    if (!validatePasswordForm()) return;
    setIsLoading(true);
    try {
      // Simulate API call to reset password with token
      await new Promise((resolve) => setTimeout(resolve, 2000));
      console.log('Resetting password with token:', token, 'New password:', formData.newPassword);
      setIsResetSuccessful(true);
      setErrors({});
      setFormData({ newPassword: '', confirmPassword: '' });
    } catch (error) {
      console.error('Password reset error:', error);
      setErrors({ general: 'Password reset failed. The link may be invalid or expired.' });
    } finally {
      setIsLoading(false);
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
                  <PasswordOutlinedIcon sx={{ fontSize: 40, color: 'primary.main' }} />
                </Box>
                <Typography variant="h5" gutterBottom>Set New Password</Typography>
                <Typography variant="body2" color="text.secondary">
                  Enter and confirm your new password
                </Typography>
              </Box>
              {isResetSuccessful ? (
                <Alert severity="success" sx={{ mb: 2 }}>
                  Password reset successful! Please sign in with your new password.
                </Alert>
              ) : (
                <>
                  {errors.general && <Alert severity="error" sx={{ mb: 2 }}>{errors.general}</Alert>}
                  <TextField
                    fullWidth
                    label="New Password"
                    name="newPassword"
                    type={showNewPassword ? 'text' : 'password'}
                    value={formData.newPassword}
                    onChange={handleInputChange}
                    error={!!errors.newPassword}
                    helperText={errors.newPassword}
                    variant="outlined"
                    autoComplete="new-password"
                    InputProps={{
                      startAdornment: <LockOutlinedIcon sx={{ color: 'grey.500', mr: 1 }} />,
                      endAdornment: (
                        <IconButton onClick={() => setShowNewPassword(!showNewPassword)} edge="end">
                          {showNewPassword ? <VisibilityOff /> : <Visibility />}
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
                    autoComplete="new-password"
                    InputProps={{
                      startAdornment: <LockOutlinedIcon sx={{ color: 'grey.500', mr: 1 }} />,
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
                    onClick={handleResetPassword}
                    disabled={isLoading}
                    startIcon={isLoading ? null : <PasswordOutlinedIcon />}
                  >
                    {isLoading ? 'Resetting Password...' : 'Reset Password'}
                  </Button>
                </>
              )}
              <Divider sx={{ my: 3 }} />
              <Box sx={{ textAlign: 'center' }}>
                <Typography variant="body2" color="text.secondary" component="span">
                  Return to{' '}
                  <Button variant="text" color="primary" href="/login">
                    Sign in
                  </Button>
                </Typography>
              </Box>
              <Box sx={{ textAlign: 'center', mt: 2, color: 'grey.600', typography: 'body2' }}>
                © 2025 Your Company. All rights reserved.
              </Box>
            </Box>
          </Paper>
        </Container>
      </Box>
    </ThemeProvider>
  );
}


