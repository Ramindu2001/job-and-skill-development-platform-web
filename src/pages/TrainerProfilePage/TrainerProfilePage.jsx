import {
  Container, Paper, Typography, Box, Avatar, Button, TextField, Select, MenuItem,
  Grid, Card, CardContent, CardActions, Dialog, DialogTitle, DialogContent,
  DialogActions, Snackbar, Alert, IconButton, InputLabel, FormControl, Chip
} from '@mui/material';
import {
  Person, Edit, Lock, Delete, CameraAlt, Logout, School, EmojiEvents,
  LocationOn, Email, Phone, Language
} from '@mui/icons-material';
import { useState, useEffect } from 'react';
import instance from '../../service/AxiosOrder';

export default function TrainerProfilePage({ profile, readOnly = false }) {
  const [trainerData, setTrainerData] = useState({
    avatar: null,
    firstName: '',
    lastName: '',
    bio: '',
    specialization: '',
    yearsExperience: '',
    certifications: [],
    email: '',
    phone: '',
    website: '',
    location: '',
    languages: []
  });

  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState({ ...trainerData });
  const [passwordDialog, setPasswordDialog] = useState(false);
  const [deleteDialog, setDeleteDialog] = useState(false);
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [notification, setNotification] = useState({ open: false, message: '', severity: 'success' });

  const specializations = [
    'Leadership Development', 'Communication Skills', 'Team Building', 'Project Management',
    'Sales Training', 'Customer Service', 'Technical Training', 'Soft Skills Development',
    'Change Management', 'Conflict Resolution', 'Time Management', 'Public Speaking',
    'Data Analysis', 'Digital Marketing', 'Human Resources', 'Other'
  ];

  const experienceRanges = [
    '1-2', '3-5', '6-10', '11-15', '16-20', '20+'
  ];

  const languageOptions = [
    'English', 'Sinhala', 'Tamil'
  ];

  const showNotification = (message, severity = 'success') => {
    setNotification({ open: true, message, severity });
  };

  const handleCloseNotification = () => {
    setNotification({ ...notification, open: false });
  };

  const handleEdit = () => {
    setEditData({ ...trainerData });
    setIsEditing(true);
  };

  useEffect(() => {
    const fetchTrainerProfile = async () => {
      try {
        const response = await instance.get('/trainer/get');

        const data = response.data;

        const mappedData = {
          avatar: data.profile_pic ? `http://localhost:3000${data.profile_pic}` : null,
          firstName: data.first_name || '',
          lastName: data.last_name || '',
          bio: data.bio || '',
          specialization: data.specialization || '',
          yearsExperience: data.years_of_experience || '',
          certifications: data.certifications || [],
          email: data.email || '',
          phone: data.phone || '',
          website: data.website || '',
          location: data.location || '',
          languages: data.languages || []
        };

        setTrainerData(mappedData);
      } catch (error) {
        console.error('Failed to fetch trainer profile:', error);
        showNotification('Failed to load trainer profile.', 'error');
      }
    };

    fetchTrainerProfile();
  }, []);

  const handleSave = async () => {
    const updatedData = {
      first_name: editData.firstName,
      last_name: editData.lastName,
      bio: editData.bio,
      specialization: editData.specialization,
      years_of_experience: editData.yearsExperience,
      certifications: editData.certifications,
      phone: editData.phone,
      website: editData.website,
      location: editData.location,
      languages: editData.languages
    };

    try {
      const response = await instance.put('/trainer/update', updatedData);

      setTrainerData({ ...editData });
      setIsEditing(false);
      showNotification(response.data.message || 'Trainer profile updated successfully!');
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to update profile.';
      showNotification(message, 'error');
    }
  };

  const handleCancel = () => {
    setEditData({ ...trainerData });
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
      const response = await instance.post('/trainer/profile-pic', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      const imageUrl = response.data?.avatarUrl || URL.createObjectURL(file);

      if (isEditing) {
        setEditData(prev => ({ ...prev, avatar: imageUrl }));
      } else {
        setTrainerData(prev => ({ ...prev, avatar: imageUrl }));
      }

      showNotification('Profile picture updated successfully!');
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to upload profile picture.';
      showNotification(message, 'error');
    }
  };

  const handleCertificationChange = (index, value) => {
    const newCertifications = [...editData.certifications];
    newCertifications[index] = value;
    setEditData(prev => ({ ...prev, certifications: newCertifications }));
  };

  const addCertification = () => {
    setEditData(prev => ({ ...prev, certifications: [...prev.certifications, ''] }));
  };

  const removeCertification = (index) => {
    const newCertifications = editData.certifications.filter((_, i) => i !== index);
    setEditData(prev => ({ ...prev, certifications: newCertifications }));
  };

  const handleLanguageChange = (language) => {
    const currentLanguages = editData.languages;
    const newLanguages = currentLanguages.includes(language)
      ? currentLanguages.filter(l => l !== language)
      : [...currentLanguages, language];
    setEditData(prev => ({ ...prev, languages: newLanguages }));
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
      const message = error.response?.data?.message || 'Password change failed.';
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
      const message = error.response?.data?.message || 'Failed to delete account.';
      showNotification(message, 'error');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    location.reload();
  };

  return (
    <Box sx={{ width: '100%', minHeight: '100vh', py: 4 }}>
      <Paper elevation={3} sx={{ p: 4, maxWidth: 1200, mx: 'auto', borderRadius: 2 }}>
        {/* Header */}
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 4 }}>
          <Person sx={{ fontSize: 40, mr: 2, color: 'primary.main' }} />
          <Typography variant="h4" fontWeight="bold" color="primary.main">
            Trainer Profile
          </Typography>
        </Box>

        {/* Trainer Avatar and Basic Info */}
        <Card sx={{ mb: 3, borderRadius: 2 }}>
          <CardContent>
            <Grid container spacing={3}>
              <Grid size={{ xs: 12, md: 3 }} sx={{ display: 'flex', justifyContent: 'center' }}>
                <Box sx={{ position: 'relative' }}>
                  <Avatar
                    src={isEditing ? editData.avatar : trainerData.avatar}
                    sx={{
                      width: 120,
                      height: 120,
                      bgcolor: 'primary.main',
                      border: '4px solid',
                      borderColor: 'primary.main'
                    }}
                    imgProps={{
                      style: {
                        objectFit: 'cover',
                        objectPosition: 'center'
                      }
                    }}
                  >
                    {!trainerData.avatar && (
                      <Person sx={{ fontSize: 60, color: 'white' }} />
                    )}
                  </Avatar>
                  {!readOnly && (
                    <IconButton
                      component="label"
                      sx={{
                        position: 'absolute',
                        bottom: 145,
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
              <Grid size={{ xs: 12, md: 9 }}>
                <Grid container spacing={2}>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <TextField
                      fullWidth
                      label="First Name"
                      value={isEditing ? editData.firstName : trainerData.firstName}
                      onChange={(e) => handleInputChange('firstName', e.target.value)}
                      disabled={!isEditing || readOnly}
                      variant="outlined"
                    />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <TextField
                      fullWidth
                      label="Last Name"
                      value={isEditing ? editData.lastName : trainerData.lastName}
                      onChange={(e) => handleInputChange('lastName', e.target.value)}
                      disabled={!isEditing || readOnly}
                      variant="outlined"
                    />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <FormControl fullWidth>
                      <InputLabel>Specialization</InputLabel>
                      <Select
                        value={isEditing ? editData.specialization : trainerData.specialization}
                        onChange={(e) => handleInputChange('specialization', e.target.value)}
                        disabled={!isEditing || readOnly}
                        label="Specialization"
                      >
                        {specializations.map((spec) => (
                          <MenuItem key={spec} value={spec}>
                            {spec}
                          </MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <FormControl fullWidth>
                      <InputLabel>Years of Experience</InputLabel>
                      <Select
                        value={isEditing ? (editData.yearsExperience || '') : (trainerData.yearsExperience || '')}
                        onChange={(e) => handleInputChange('yearsExperience', e.target.value)}
                        disabled={!isEditing || readOnly}
                        label="Years of Experience"
                        displayEmpty
                      >
                        {/* <MenuItem value="">
                          <em>Select experience range</em>
                        </MenuItem> */}
                        {experienceRanges.map((years) => (
                          <MenuItem key={years} value={years}>
                            {years} years
                          </MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                  </Grid>
                  <Grid size={12}>
                    <TextField
                      fullWidth
                      label="Bio"
                      value={isEditing ? editData.bio : trainerData.bio}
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
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  fullWidth
                  label="Email"
                  type="email"
                  value={isEditing ? editData.email : trainerData.email}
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
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  fullWidth
                  label="Phone Number"
                  type="tel"
                  value={isEditing ? editData.phone : trainerData.phone}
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
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  fullWidth
                  label="Website"
                  type="url"
                  value={isEditing ? editData.website : trainerData.website}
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
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  fullWidth
                  label="Location"
                  value={isEditing ? editData.location : trainerData.location}
                  onChange={(e) => handleInputChange('location', e.target.value)}
                  disabled={!isEditing || readOnly}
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
        </Card>

        {/* Certifications */}
        <Card sx={{ mb: 3, borderRadius: 2, bgcolor: 'grey.50' }}>
          <CardContent>
            <Typography variant="h6" fontWeight="bold" color="primary.main" sx={{ mb: 2 }}>
              Certifications
            </Typography>
            {isEditing ? (
              <Box>
                {editData.certifications.map((cert, index) => (
                  <Box key={index} sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                    <School color="primary" sx={{ mr: 1 }} />
                    <TextField
                      fullWidth
                      label={`Certification ${index + 1}`}
                      value={cert}
                      onChange={(e) => handleCertificationChange(index, e.target.value)}
                      variant="outlined"
                      disabled={readOnly}
                    />
                    <IconButton
                      color="error"
                      onClick={() => removeCertification(index)}
                      sx={{ alignSelf: 'center' }}
                      disabled={readOnly}
                    >
                      <Delete />
                    </IconButton>
                  </Box>
                ))}
                <Button
                  variant="outlined"
                  startIcon={<EmojiEvents />}
                  onClick={addCertification}
                  sx={{ mt: 1 }}
                  disabled={readOnly}
                >
                  Add Certification
                </Button>
              </Box>
            ) : (
              <Box>
                {trainerData.certifications.map((cert, index) => (
                  <Box key={index} sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2, p: 1.5, bgcolor: 'grey.100', borderRadius: 2 }}>
                    <School color="primary" sx={{ fontSize: 28 }} />
                    <Box>
                      <Typography variant="subtitle1" fontWeight="medium">
                        {cert}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        Issued by: Professional Board
                      </Typography>
                    </Box>
                  </Box>
                ))}
              </Box>
            )}
          </CardContent>
        </Card>

        {/* Languages */}
        <Card sx={{ mb: 3, borderRadius: 2 }}>
          <CardContent>
            <Typography variant="h6" fontWeight="bold" color="primary.main" sx={{ mb: 2 }}>
              Languages
            </Typography>
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
              {languageOptions.map((language) => (
                <Chip
                  key={language}
                  label={language}
                  onClick={!readOnly && isEditing ? () => handleLanguageChange(language) : undefined}
                  color={(isEditing ? editData.languages : trainerData.languages).includes(language) ? 'primary' : 'default'}
                  variant={(isEditing ? editData.languages : trainerData.languages).includes(language) ? 'filled' : 'outlined'}
                  sx={{ cursor: !readOnly && isEditing ? 'pointer' : 'default' }}
                />
              ))}
            </Box>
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
                <Grid>
                  <Button
                    variant="outlined"
                    color="primary"
                    startIcon={<Lock />}
                    onClick={() => setPasswordDialog(true)}
                  >
                    Change Password
                  </Button>
                </Grid>
                <Grid>
                  <Button
                    variant="outlined"
                    color="warning"
                    startIcon={<Logout />}
                    onClick={handleLogout}
                  >
                    Log out
                  </Button>
                </Grid>
                <Grid>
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
                Are you sure you want to delete your trainer account? This action cannot be undone. All your data will be permanently removed from our system.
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