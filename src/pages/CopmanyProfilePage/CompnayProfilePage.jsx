import {
  Container, Paper, Typography, Box, Avatar, Button, TextField, Select, MenuItem,
  Grid, Card, CardContent, CardActions, Dialog, DialogTitle, DialogContent,
  DialogActions, Snackbar, Alert, IconButton, InputLabel, FormControl
} from '@mui/material';
import {
  Business, Edit, Lock, Delete, CameraAlt, Logout,
  Email, Phone, Language, LocationOn, CalendarToday, People
} from '@mui/icons-material';
import { useState, useEffect } from 'react';
import instance from '../../service/AxiosOrder';

export default function CompanyProfileDetails({ profile, readOnly = false }) {
  const [companyData, setCompanyData] = useState({
    logo: null,
    name: '',
    description: '',
    email: '',
    phone: '',
    website: '',
    industry: '',
    size: '',
    foundingYear: '',
    headquarters: '',
  });

  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState({ ...companyData });
  const [loading, setLoading] = useState(true);
  const [passwordDialog, setPasswordDialog] = useState(false);
  const [deleteDialog, setDeleteDialog] = useState(false);
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [notification, setNotification] = useState({ open: false, message: '', severity: 'success' });

  const industries = [
    'Technology', 'Healthcare', 'Finance', 'Education', 'Manufacturing',
    'Retail', 'Real Estate', 'Consulting', 'Media', 'Transportation', 'Other'
  ];

  const companySizes = [
    '1-10', '11-50', '51-200', '201-500', '501-1000', '1000+'
  ];

  // Fetch company profile on component mount
  useEffect(() => {
    const fetchCompanyProfile = async () => {
      try {
        const response = await instance.get('/employer/get');

        const data = response.data;

        const formattedData = {
          logo: data.logo ? `http://localhost:3000${data.logo}` : null,
          name: data.company_name,
          description: data.company_description,
          email: data.email,
          phone: data.phone,
          website: data.company_website,
          industry: data.industry,
          size: data.company_size,
          foundingYear: data.founded_year,
          headquarters: data.headquarters,
        };

        setCompanyData(formattedData);
        setEditData(formattedData);
        setLoading(false);
      } catch (error) {
        setLoading(false);
      }
    };

    fetchCompanyProfile();
  }, []);

  const showNotification = (message, severity = 'success') => {
    setNotification({ open: true, message, severity });
  };

  const handleCloseNotification = () => {
    setNotification({ ...notification, open: false });
  };

  const handleEdit = () => {
    setEditData({ ...companyData });
    setIsEditing(true);
  };

  const handleSave = async () => {
    const payload = {
      company_name: editData.name,
      company_description: editData.description,
      company_website: editData.website,
      industry: editData.industry,
      company_size: editData.size,
      founded_year: editData.foundingYear,
      headquarters: editData.headquarters
    };

    try {
      const response = await instance.put('/employer/update', payload);

      setCompanyData({ ...editData });
      setIsEditing(false);
      showNotification(response.data.message || 'Company profile updated successfully!');
    } catch (error) {
      const message =
        error.response?.data?.message || 'Failed to update company profile.';
      showNotification(message, 'error');
    }
  };

  const handleCancel = () => {
    setEditData({ ...companyData });
    setIsEditing(false);
  };

  const handleInputChange = (field, value) => {
    setEditData(prev => ({ ...prev, [field]: value }));
  };

  const handleLogoUpload = async (event) => {
    if (readOnly) return;

    const file = event.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('image', file);

    try {
      const response = await instance.post('/employer/logo', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      const uploadedLogoUrl = response.data.logoUrl || response.data.logo;
      const fullLogoUrl = `http://localhost:3000${uploadedLogoUrl}`;

      setCompanyData((prev) => ({ ...prev, logo: fullLogoUrl }));
      setEditData((prev) => ({ ...prev, logo: fullLogoUrl }));

      showNotification('Logo updated successfully!');
    } catch (error) {
      const message = error.response?.data?.message || 'Logo upload failed.';
      showNotification(message, 'error');
    }
  };

  const handlePasswordChange = async () => {
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      showNotification('New passwords do not match!', 'error');
      return;
    }
    if (passwordData.newPassword.length < 8) {
      showNotification('Password must be at least 8 characters long!', 'error');
      return;
    }

    try {
      const response = await instance.put('/auth/change-password', {
        oldPassword: passwordData.currentPassword,
        newPassword: passwordData.newPassword,
      });

      showNotification(response.data.message || 'Password changed successfully!');
      setPasswordDialog(false);
      setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (error) {
      const message =
        error.response?.data?.message || 'Password change failed.';
      showNotification(message, 'error');
    }
  };

  const handleDeleteAccount = async () => {
    try {
      const response = await instance.delete('/auth/delete-account');

      showNotification(response.data.message || 'Account deleted successfully.', 'success');
      setDeleteDialog(false);

      setTimeout(() => {
        localStorage.removeItem('token');
        location.href = '/';
      }, 2000);
    } catch (error) {
      const message =
        error.response?.data?.message || 'Failed to delete account.';
      showNotification(message, 'error');
    }
  };

  function handleLogout() {
    localStorage.removeItem('token');
    location.reload();
  }

  if (loading) {
    return (
      <Box sx={{ textAlign: 'center', mt: 10 }}>
        <Typography variant="h6">Loading company profile...</Typography>
      </Box>
    );
  }

  return (
    <Box sx={{ width: '100%', minHeight: '100vh', py: 4 }}>
      <Paper elevation={3} sx={{ p: 4, maxWidth: 1200, mx: 'auto', borderRadius: 2 }}>
        {/* Header */}
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 4 }}>
          <Business sx={{ fontSize: 40, mr: 2, color: 'primary.main' }} />
          <Typography variant="h4" fontWeight="bold" color="primary.main">
            Company Profile
          </Typography>
        </Box>

        {/* Company Logo and Basic Info */}
        <Card sx={{ mb: 3, borderRadius: 2 }}>
          <CardContent>
            <Grid container spacing={3}>
              <Grid item xs={12} md={3} sx={{ display: 'flex', justifyContent: 'center' }}>
                <Box sx={{ position: 'relative' }}>
                  <Avatar
                    src={isEditing ? editData.logo : companyData.logo}
                    sx={{
                      width: 120,
                      height: 120,
                      bgcolor: 'primary.main',
                      border: '4px solid',
                      borderColor: 'primary.main',
                    }}
                    imgProps={{
                      style: {
                        objectFit: 'cover',
                        objectPosition: 'center'
                      }
                    }}
                  >
                    {!companyData.logo && <Business sx={{ fontSize: 60, color: 'white' }} />}
                  </Avatar>
                  {!readOnly && (
                    <IconButton
                      component="label"
                      sx={{
                        position: 'absolute',
                        bottom: 0,
                        right: 0,
                        bgcolor: 'primary.main',
                        color: 'white',
                        '&:hover': { bgcolor: 'primary.dark' },
                      }}
                    >
                      <CameraAlt />
                      <input type="file" accept="image/*" hidden onChange={handleLogoUpload} />
                    </IconButton>
                  )}
                </Box>
              </Grid>
              <Grid item xs={12} md={9}>
                <Grid container spacing={2}>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      label="Company Name"
                      value={isEditing ? editData.name : companyData.name}
                      onChange={(e) => handleInputChange('name', e.target.value)}
                      disabled={!isEditing || readOnly}
                      variant="outlined"
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <FormControl fullWidth sx={{ minWidth: 200 }}>
                      <InputLabel>Industry</InputLabel>
                      <Select
                        value={isEditing ? editData.industry : companyData.industry}
                        onChange={(e) => handleInputChange('industry', e.target.value)}
                        disabled={!isEditing || readOnly}
                        label="Industry"
                      >
                        {industries.map((industry) => (
                          <MenuItem key={industry} value={industry}>
                            {industry}
                          </MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                  </Grid>
                  <Grid item xs={12}>
                    <TextField
                      fullWidth
                      label="Company Description"
                      value={isEditing ? editData.description : companyData.description}
                      onChange={(e) => handleInputChange('description', e.target.value)}
                      disabled={!isEditing || readOnly}
                      multiline
                      rows={4}
                      variant="outlined"
                    />
                  </Grid>
                </Grid>
              </Grid>
            </Grid>
          </CardContent>
        </Card>

        {/* Company Details */}
        <Card sx={{ mb: 3, borderRadius: 2 }}>
          <CardContent>
            <Typography variant="h6" fontWeight="bold" color="primary.main" sx={{ mb: 2 }}>
              Company Details
            </Typography>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Email"
                  type="email"
                  value={isEditing ? editData.email : companyData.email}
                  onChange={(e) => handleInputChange('email', e.target.value)}
                  disabled={!isEditing || readOnly}
                  variant="outlined"
                  InputProps={{
                    startAdornment: (
                      <Email color="action" sx={{ mr: 1 }} />
                    ),
                  }}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Phone Number"
                  type="tel"
                  value={isEditing ? editData.phone : companyData.phone}
                  onChange={(e) => handleInputChange('phone', e.target.value)}
                  disabled={!isEditing || readOnly}
                  variant="outlined"
                  InputProps={{
                    startAdornment: (
                      <Phone color="action" sx={{ mr: 1 }} />
                    ),
                  }}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Website"
                  type="url"
                  value={isEditing ? editData.website : companyData.website}
                  onChange={(e) => handleInputChange('website', e.target.value)}
                  disabled={!isEditing || readOnly}
                  variant="outlined"
                  InputProps={{
                    startAdornment: (
                      <Language color="action" sx={{ mr: 1 }} />
                    ),
                  }}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Founding Year"
                  type="number"
                  value={isEditing ? editData.foundingYear : companyData.foundingYear}
                  onChange={(e) => handleInputChange('foundingYear', e.target.value)}
                  disabled={!isEditing || readOnly}
                  variant="outlined"
                  InputProps={{
                    startAdornment: (
                      <CalendarToday color="action" sx={{ mr: 1 }} />
                    ),
                  }}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Headquarters"
                  value={isEditing ? editData.headquarters : companyData.headquarters}
                  onChange={(e) => handleInputChange('headquarters', e.target.value)}
                  disabled={!isEditing || readOnly}
                  variant="outlined"
                  InputProps={{
                    startAdornment: (
                      <LocationOn color="action" sx={{ mr: 1 }} />
                    ),
                  }}
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <FormControl fullWidth sx={{ minWidth: 200 }}>
                  <InputLabel>Company Size</InputLabel>
                  <Select
                    value={isEditing ? editData.size : companyData.size}
                    onChange={(e) => handleInputChange('size', e.target.value)}
                    disabled={!isEditing || readOnly}
                    label="Company Size"
                    startAdornment={
                      <People color="action" sx={{ mr: 1 }} />
                    }
                  >
                    {companySizes.map((size) => (
                      <MenuItem key={size} value={size}>
                        {size} employees
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
            </Grid>
          </CardContent>

          {!readOnly && (
            <CardActions sx={{ justifyContent: 'flex-end', p: 2 }}>
              {isEditing ? (
                <>
                  <Button
                    variant="outlined"
                    color="secondary"
                    startIcon={<Edit />}
                    onClick={handleCancel}
                  >
                    Cancel
                  </Button>
                  <Button
                    variant="contained"
                    color="primary"
                    startIcon={<Edit />}
                    onClick={handleSave}
                  >
                    Save Changes
                  </Button>
                </>
              ) : (
                <Button
                  variant="contained"
                  color="primary"
                  startIcon={<Edit />}
                  onClick={handleEdit}
                >
                  Edit Profile
                </Button>
              )}
            </CardActions>
          )}
        </Card>

        {/* Account Settings */}
        {!readOnly && (
          <Card sx={{ borderRadius: 2 }}>
            <CardContent>
              <Typography variant="h6" fontWeight="bold" color="primary.main" sx={{ mb: 2 }}>
                Account Settings
              </Typography>
              <Grid container spacing={2}>
                <Grid item>
                  <Button
                    variant="outlined"
                    color="primary"
                    startIcon={<Lock />}
                    onClick={() => setPasswordDialog(true)}
                  >
                    Change Password
                  </Button>
                </Grid>
                <Grid item>
                  <Button
                    variant="outlined"
                    color="warning"
                    startIcon={<Logout />}
                    onClick={handleLogout}
                  >
                    Log out
                  </Button>
                </Grid>
                <Grid item>
                  <Button
                    variant="outlined"
                    color="error"
                    startIcon={<Delete />}
                    onClick={() => setDeleteDialog(true)}
                  >
                    Delete Account
                  </Button>
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        )}

        {/* Password Change Dialog */}
        {!readOnly && (
          <Dialog open={passwordDialog} onClose={() => setPasswordDialog(false)}>
            <DialogTitle>Change Password</DialogTitle>
            <DialogContent>
              <TextField
                fullWidth
                label="Current Password"
                type="password"
                value={passwordData.currentPassword}
                onChange={(e) => setPasswordData({ ...passwordData, currentPassword: e.target.value })}
                margin="normal"
                variant="outlined"
              />
              <TextField
                fullWidth
                label="New Password"
                type="password"
                value={passwordData.newPassword}
                onChange={(e) => setPasswordData({ ...passwordData, newPassword: e.target.value })}
                margin="normal"
                variant="outlined"
              />
              <TextField
                fullWidth
                label="Confirm New Password"
                type="password"
                value={passwordData.confirmPassword}
                onChange={(e) => setPasswordData({ ...passwordData, confirmPassword: e.target.value })}
                margin="normal"
                variant="outlined"
              />
            </DialogContent>
            <DialogActions>
              <Button onClick={() => setPasswordDialog(false)} color="secondary">
                Cancel
              </Button>
              <Button onClick={handlePasswordChange} color="primary" variant="contained">
                Change Password
              </Button>
            </DialogActions>
          </Dialog>
        )}

        {/* Delete Account Dialog */}
        {!readOnly && (
          <Dialog open={deleteDialog} onClose={() => setDeleteDialog(false)}>
            <DialogTitle sx={{ color: 'error.main' }}>Delete Account</DialogTitle>
            <DialogContent>
              <Typography>
                Are you sure you want to delete your company account? This action cannot be undone. All your data will be permanently removed from our system.
              </Typography>
            </DialogContent>
            <DialogActions>
              <Button onClick={() => setDeleteDialog(false)} color="secondary">
                Cancel
              </Button>
              <Button onClick={handleDeleteAccount} color="error" variant="contained">
                Delete Account
              </Button>
            </DialogActions>
          </Dialog>
        )}

        {/* Notification */}
        <Snackbar
          open={notification.open}
          autoHideDuration={5000}
          onClose={handleCloseNotification}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        >
          <Alert
            onClose={handleCloseNotification}
            severity={notification.severity}
            sx={{ width: '100%' }}
          >
            {notification.message}
          </Alert>
        </Snackbar>
      </Paper>
    </Box>
  );
}
