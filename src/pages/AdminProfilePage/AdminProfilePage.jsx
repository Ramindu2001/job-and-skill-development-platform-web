import {
  Container, Paper, Typography, Box, Avatar, Button, TextField, Select, MenuItem,
  Grid, Card, CardContent, CardActions, Dialog, DialogTitle, DialogContent,
  DialogActions, Snackbar, Alert, IconButton, InputLabel, FormControl, Chip
} from '@mui/material';
import {
  AdminPanelSettings, Edit, Lock, Delete, CameraAlt, Logout,
  LocationOn, Email, Phone, Badge, Business
} from '@mui/icons-material';
import { useState } from 'react';
import { useEffect } from 'react';
import instance from '../../service/AxiosOrder';

export default function AdminProfilePage({ profile, readOnly = false }) {
  const [adminData, setAdminData] = useState({
    avatar: null,
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    address: '',
    bio: '',
  });

  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState({ ...adminData });
  const [passwordDialog, setPasswordDialog] = useState(false);
  const [deleteDialog, setDeleteDialog] = useState(false);
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [notification, setNotification] = useState({ open: false, message: '', severity: 'success' });

  const showNotification = (message, severity = 'success') => {
    setNotification({ open: true, message, severity });
  };

  const handleCloseNotification = () => {
    setNotification({ ...notification, open: false });
  };

  const handleEdit = () => {
    setEditData({ ...adminData });
    setIsEditing(true);
  };

  useEffect(() => {
    const fetchAdminProfile = async () => {
      try {
        const response = await instance.get('/admin/get');
        const data = response.data;

        // Convert response keys to match frontend state
        setAdminData({
          avatar: `http://localhost:3000${data.profile_pic}`,
          firstName: data.first_name,
          lastName: data.last_name,
          email: data.email,
          phone: data.phone,
          address: data.address,
          bio: data.bio,
        });

      } catch (error) {
        console.error('Failed to fetch admin profile:', error);
        showNotification('Failed to load admin profile.', 'error');
      }
    };

    fetchAdminProfile();
  }, []);


  const handleSave = async () => {
    const updatedData = {
      first_name: editData.firstName,
      last_name: editData.lastName,
      bio: editData.bio,
      address: editData.address,
    };

    try {
      const response = await instance.put('/admin/update', updatedData);
      setAdminData({ ...editData });
      setIsEditing(false);
      showNotification(response.data.message || 'Admin profile updated successfully!');
    } catch (error) {
      const message =
        error.response?.data?.message || 'Failed to update profile.';
      showNotification(message, 'error');
    }
  };


  const handleCancel = () => {
    setEditData({ ...adminData });
    setIsEditing(false);
  };

  const handleInputChange = (field, value) => {
    setEditData(prev => ({ ...prev, [field]: value }));
  };

  const handleAvatarUpload = async (event) => {
    if (readOnly) return;
    const file = event.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('image', file);

    try {
      const response = await instance.post('/admin/profile-pic', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      // If backend responds with updated image URL or base64
      const imageUrl = response.data?.avatarUrl || URL.createObjectURL(file);

      if (isEditing) {
        setEditData((prev) => ({ ...prev, avatar: imageUrl }));
      } else {
        setAdminData((prev) => ({ ...prev, avatar: imageUrl }));
      }

      showNotification('Profile picture updated successfully!');
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to upload profile picture.';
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
        location.href = '/'; // redirect to login or home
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

  return (
    <Box sx={{ width: '100%', minHeight: '100vh', py: 4 }}>
      <Paper elevation={3} sx={{ p: 4, maxWidth: 1200, mx: 'auto', borderRadius: 2 }}>
        {/* Header */}
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 4 }}>
          <AdminPanelSettings sx={{ fontSize: 40, mr: 2, color: 'primary.main' }} />
          <Typography variant="h4" fontWeight="bold" color="primary.main">
            Admin Profile
          </Typography>
        </Box>

        {/* Admin Avatar and Basic Info */}
        <Card sx={{ mb: 3, borderRadius: 2 }}>
          <CardContent>
            <Grid container spacing={3}>
              <Grid item xs={12} md={3} sx={{ display: 'flex', justifyContent: 'center' }}>
                <Box sx={{ position: 'relative' }}>
                  <Avatar
                    src={isEditing ? editData.avatar : adminData.avatar}
                    sx={{
                      width: 120,
                      height: 120,
                      bgcolor: 'primary.main',
                      border: '4px solid',
                      borderColor: 'primary.main',
                    }}
                    imgProps={{
                      style: {
                        objectFit: 'cover',      // 👉 zoom and crop to cover the circle
                        objectPosition: 'center' // 👉 center the image inside the circle
                      }
                    }}
                  >
                    {!adminData.avatar && (
                      <AdminPanelSettings sx={{ fontSize: 60, color: 'white' }} />
                    )}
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
                        '&:hover': { bgcolor: 'primary.dark' }
                      }}
                    >
                      <CameraAlt />
                      <input
                        type="file"
                        accept="image/*"
                        hidden
                        onChange={handleAvatarUpload}
                      />
                    </IconButton>
                  )}
                </Box>
              </Grid>
              <Grid item xs={12} md={9}>
                <Grid container spacing={2}>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      label="First Name"
                      value={isEditing ? editData.firstName : adminData.firstName}
                      onChange={(e) => handleInputChange('firstName', e.target.value)}
                      disabled={!isEditing || readOnly}
                      variant="outlined"
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      label="Last Name"
                      value={isEditing ? editData.lastName : adminData.lastName}
                      onChange={(e) => handleInputChange('lastName', e.target.value)}
                      disabled={!isEditing || readOnly}
                      variant="outlined"
                    />
                  </Grid>
                  <Grid item xs={12}>
                    <TextField
                      fullWidth
                      label="Professional Bio"
                      value={isEditing ? editData.bio : adminData.bio}
                      onChange={(e) => handleInputChange('bio', e.target.value)}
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

        {/* Contact Information */}
        <Card sx={{ mb: 3, borderRadius: 2 }}>
          <CardContent>
            <Typography variant="h6" fontWeight="bold" color="primary.main" sx={{ mb: 2 }}>
              Contact Information
            </Typography>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Email Address"
                  type="email"
                  value={isEditing ? editData.email : adminData.email}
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
                  value={isEditing ? editData.phone : adminData.phone}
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
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Address"
                  value={isEditing ? editData.address : adminData.address}
                  onChange={(e) => handleInputChange('address', e.target.value)}
                  disabled={!isEditing || readOnly}
                  multiline
                  rows={2}
                  variant="outlined"
                  InputProps={{
                    startAdornment: (
                      <LocationOn color="action" sx={{ mr: 1 }} />
                    ),
                  }}
                />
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
                Are you sure you want to delete your admin account? This action cannot be undone. All your data and administrative access will be permanently removed from our system.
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