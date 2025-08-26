import React, { useState, useEffect } from 'react';
import {
  Container, Grid, Card, CardContent, CardActions, Typography, Button, Chip, Box, Fab, Dialog, DialogTitle, DialogContent, DialogActions, TextField, Select, MenuItem, Switch, Snackbar, Alert, FormControl, InputLabel, Stack, Divider
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import { jwtDecode } from 'jwt-decode'
import axios from 'axios';

const jobCategories = [
  'Development', 'Management', 'Design', 'Marketing', 'Finance', 'IT', 'Other'
];
const employmentTypes = ['Full-time', 'Part-time', 'Contract', 'Freelance', 'Internship'];
const experienceLevels = ['Entry-level', 'Mid-level', 'Senior', 'Executive'];
const jobStatuses = ['Active', 'Inactive', 'Draft', 'Closed'];

const initialFormData = {
  jobTitle: '',
  jobCategory: '',
  jobDescription: '',
  jobRequirements: '',
  employmentType: '',
  experienceLevel: '',
  minSalary: '',
  maxSalary: '',
  location: '',
  remoteWork: false,
  applicationDeadline: '',
  positionsAvailable: '',
  jobStatus: 'Active',
  requiredSkills: []
};

export default function JobPostManagePage() {
  const [jobPosts, setJobPosts] = useState([]);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingJob, setEditingJob] = useState(null);
  const [notification, setNotification] = useState({ show: false, message: '', type: 'success' });
  const [formData, setFormData] = useState(initialFormData);
  const [skillInput, setSkillInput] = useState('');


  useEffect(() => {
    const fetchJobPosts = async () => {
      const token = localStorage.getItem('token');
      if (!token) {
        showNotification('You are not logged in!', 'error');
        return;
      }

      const decoded = jwtDecode(token);
      const user_id = decoded?.user_id;

      try {
        const response = await axios.get(`http://localhost:3000/api/v1/job-posts/employer/${user_id}`, {
          headers: {
            'x-auth-token': token,
          }
        });

        const jobsFromAPI = response.data.map(job => ({
          id: job.job_id,
          jobTitle: job.job_title,
          jobCategory: job.category_name,
          jobDescription: job.job_description,
          jobRequirements: job.job_requirements,
          employmentType: job.employment_type,
          experienceLevel: job.experience_level,
          minSalary: job.salary_min,
          maxSalary: job.salary_max,
          location: job.location,
          remoteWork: job.remote_work === 1,
          applicationDeadline: job.application_deadline,
          positionsAvailable: job.positions_available,
          jobStatus: job.status,
          requiredSkills: job.job_skills || []  // ✅ Load skills from backend
        }));

        setJobPosts(jobsFromAPI);
      } catch (error) {
        console.error(error);
        showNotification('Failed to load job posts', 'error');
      }
    };

    fetchJobPosts();
  }, []);



  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleAddSkill = () => {
    if (skillInput.trim() && !formData.requiredSkills.includes(skillInput.trim())) {
      setFormData(prev => ({
        ...prev,
        requiredSkills: [...prev.requiredSkills, skillInput.trim()]
      }));
      setSkillInput('');
    }
  };

  const handleRemoveSkill = (skillToRemove) => {
    setFormData(prev => ({
      ...prev,
      requiredSkills: prev.requiredSkills.filter(skill => skill !== skillToRemove)
    }));
  };

  const resetForm = () => {
    setFormData(initialFormData);
    setSkillInput('');
  };

  const showNotification = (message, type = 'success') => {
    setNotification({ show: true, message, type });
  };

  const handleSubmit = async (e) => {
    e && e.preventDefault();

    const token = localStorage.getItem('token');
    if (!token) {
      showNotification('You are not logged in!', 'error');
      return;
    }

    const decoded = jwtDecode(token);
    const employer_id = decoded?.user_id;

    if (!formData.jobTitle || !formData.jobCategory || !formData.jobDescription) {
      showNotification('Please fill in all required fields', 'error');
      return;
    }

    const jobData = {
      category_name: formData.jobCategory,
      job_title: formData.jobTitle,
      job_description: formData.jobDescription,
      job_requirements: formData.jobRequirements,
      employment_type: formData.employmentType,
      experience_level: formData.experienceLevel,
      salary_min: parseInt(formData.minSalary),
      salary_max: parseInt(formData.maxSalary),
      location: formData.location,
      remote_work: formData.remoteWork,
      application_deadline: formData.applicationDeadline,
      positions_available: parseInt(formData.positionsAvailable),
      status: formData.jobStatus,
      skills: formData.requiredSkills
    };

    try {
      if (editingJob) {
        // 🔁 UPDATE job post
        await axios.put(
          `http://localhost:3000/api/v1/job-posts/${editingJob.id}`,
          jobData,
          {
            headers: {
              'x-auth-token': token,
              'Content-Type': 'application/json'
            }
          }
        );
        showNotification('Job post updated successfully!');
      } else {
        // ➕ ADD new job post
        await axios.post(
          'http://localhost:3000/api/v1/job-posts/post',
          { employer_id, ...jobData },
          {
            headers: {
              'x-auth-token': token,
              'Content-Type': 'application/json'
            }
          }
        );
        showNotification('Job post added successfully!');
      }

      setIsDialogOpen(false);
      resetForm();
      setEditingJob(null);
      // 🆕 Reload job posts from backend
      // fetchJobPosts();
    } catch (error) {
      console.error(error);
      showNotification('Failed to submit job post', 'error');
    }
  };



  const handleEdit = (job) => {
    setEditingJob(job);
    setFormData({ ...job });
    setIsDialogOpen(true);
  };

  const handleDelete = async (jobId) => {
    const token = localStorage.getItem('token');
    if (!token) {
      showNotification('You are not logged in!', 'error');
      return;
    }

    try {
      await axios.delete(`http://localhost:3000/api/v1/job-posts/${jobId}`, {
        headers: {
          'x-auth-token': token,
        }
      });

      showNotification('Job post deleted successfully!');
      // Update UI
      setJobPosts(prev => prev.filter(job => job.id !== jobId));
    } catch (error) {
      console.error(error);
      showNotification('Failed to delete job post', 'error');
    }
  };


  const handleOpenDialog = () => {
    resetForm();
    setEditingJob(null);
    setIsDialogOpen(true);
  };

  const formatSalary = (min, max) => {
    return `Rs. ${min} - Rs. ${max}`;
  };

  return (
    <Box sx={{ width: '100%', minHeight: '100vh', py: 4 }}>
      {/* Job Posts Grid */}
      <Grid container spacing={3} sx={{ m: 0, width: '100%' }}>
        {jobPosts.map((job) => (
          <Grid item xs={12} sm={6} md={4} key={job.id} sx={{ display: 'flex', justifyContent: 'flex-start', m: 1.5 }}>
            <Card sx={{
              borderRadius: 2,
              boxShadow: 2,
              transition: '0.3s',
              '&:hover': { boxShadow: 6, transform: 'translateY(-4px)' },
              maxWidth: 320,
              width: '100%',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
            }}>
              <CardContent sx={{ pb: 0, flex: 1, minHeight: 0 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1 }}>
                  <Typography variant="h6" fontWeight="bold" sx={{ fontSize: 17, color: 'black', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: '70%' }}>{job.jobTitle}</Typography>
                  <Chip label={job.jobStatus} color={job.jobStatus === 'Active' ? 'success' : 'default'} size="small" />
                </Box>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 0.5, fontSize: 13 }}>
                  <Box component="span" sx={{ mr: 1 }}>💼</Box>{job.jobCategory} • {job.employmentType}
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 0.5, fontSize: 13 }}>
                  <Box component="span" sx={{ mr: 1 }}>📍</Box>{job.location} {job.remoteWork && <>(Remote Available)</>}
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 0.5, fontSize: 13 }}>
                  <Box component="span" sx={{ mr: 1 }}>💰</Box>{formatSalary(job.minSalary, job.maxSalary)}
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 0.5, fontSize: 13 }}>
                  <Box component="span" sx={{ mr: 1 }}>👤</Box>{job.experienceLevel} • {job.positionsAvailable} position(s)
                </Typography>
                <Typography variant="body2" sx={{ color: 'text.primary', mb: 0.5, fontSize: 13 }}>
                  {job.jobDescription}
                </Typography>
                <Typography variant="body2" align="center" display="block" sx={{ color: 'text.primary', mb: 0.5, fontSize: 13, fontWeight: 500, mt: 1 }}>
                  Requirements
                </Typography>
                <Typography variant="body2" sx={{ color: 'text.primary', mb: 0.5, fontSize: 13 }}>
                  {job.jobRequirements}
                </Typography>
                <Stack direction="row" spacing={0.5} sx={{ flexWrap: 'wrap', gap: 0.5, mb: 0.5 }}>
                  {job.requiredSkills.map((skill, index) => (
                    <Chip key={index} label={skill} color="primary" size="small" />
                  ))}
                </Stack>
                <Typography variant="caption" color="text.secondary" sx={{ fontSize: 11 }}>
                  Deadline: {new Date(job.applicationDeadline).toLocaleDateString()}
                </Typography>
              </CardContent>
              <Box sx={{ pt: 1 }}>
                <Divider sx={{ mb: 1 }} />
                <CardActions sx={{ pt: 0, pb: 1, justifyContent: 'flex-end' }}>
                  <Button startIcon={<EditIcon />} size="small" color="primary" onClick={() => handleEdit(job)}>
                    Edit
                  </Button>
                  <Button startIcon={<DeleteIcon />} size="small" color="error" onClick={() => handleDelete(job.id)}>
                    Delete
                  </Button>
                </CardActions>
              </Box>
            </Card>
          </Grid>
        ))}
      </Grid>
      {/* Add Job FAB */}
      <Fab color="primary" aria-label="add" sx={{ position: 'fixed', bottom: 32, right: 32, zIndex: 1200 }} onClick={handleOpenDialog}>
        <AddIcon />
      </Fab>
      {/* Job Form Dialog */}
      <Dialog open={isDialogOpen} onClose={() => setIsDialogOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle>{editingJob ? 'Edit Job Post' : 'Add New Job Post'}</DialogTitle>
        <DialogContent>
          <Box component="form" onSubmit={handleSubmit} sx={{ mt: 1 }}>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <TextField label="Job Title *" fullWidth required value={formData.jobTitle} onChange={e => handleInputChange('jobTitle', e.target.value)} />
              </Grid>
              <Grid item xs={12} sm={6}>
                <FormControl fullWidth required>
                  <InputLabel>Job Category *</InputLabel>
                  <Select value={formData.jobCategory} label="Job Category *" onChange={e => handleInputChange('jobCategory', e.target.value)}>
                    {jobCategories.map(category => (
                      <MenuItem key={category} value={category}>{category}</MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12}>
                <TextField label="Job Description *" fullWidth required multiline rows={3} value={formData.jobDescription} onChange={e => handleInputChange('jobDescription', e.target.value)} />
              </Grid>
              <Grid item xs={12}>
                <TextField label="Job Requirements" fullWidth multiline rows={2} value={formData.jobRequirements} onChange={e => handleInputChange('jobRequirements', e.target.value)} />
              </Grid>
              <Grid item xs={12} sm={6}>
                <FormControl fullWidth>
                  <InputLabel>Employment Type</InputLabel>
                  <Select value={formData.employmentType} label="Employment Type" onChange={e => handleInputChange('employmentType', e.target.value)}>
                    {employmentTypes.map(type => (
                      <MenuItem key={type} value={type}>{type}</MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} sm={6}>
                <FormControl fullWidth>
                  <InputLabel>Experience Level</InputLabel>
                  <Select value={formData.experienceLevel} label="Experience Level" onChange={e => handleInputChange('experienceLevel', e.target.value)}>
                    {experienceLevels.map(level => (
                      <MenuItem key={level} value={level}>{level}</MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField label="Minimum Salary" type="number" fullWidth value={formData.minSalary} onChange={e => handleInputChange('minSalary', e.target.value)} />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField label="Maximum Salary" type="number" fullWidth value={formData.maxSalary} onChange={e => handleInputChange('maxSalary', e.target.value)} />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField label="Location" fullWidth value={formData.location} onChange={e => handleInputChange('location', e.target.value)} />
              </Grid>
              <Grid item xs={12} sm={6}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mt: 1 }}>
                  <Typography>Remote Work</Typography>
                  <Switch checked={formData.remoteWork} onChange={e => handleInputChange('remoteWork', e.target.checked)} />
                  <Typography color={formData.remoteWork ? 'success.main' : 'text.secondary'}>
                    {formData.remoteWork ? 'Allowed' : 'Not Allowed'}
                  </Typography>
                </Box>
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField label="Application Deadline" type="date" fullWidth InputLabelProps={{ shrink: true }} value={formData.applicationDeadline} onChange={e => handleInputChange('applicationDeadline', e.target.value)} />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField label="Positions Available" type="number" fullWidth value={formData.positionsAvailable} onChange={e => handleInputChange('positionsAvailable', e.target.value)} />
              </Grid>
              <Grid item xs={12} sm={6}>
                <FormControl fullWidth>
                  <InputLabel>Job Status</InputLabel>
                  <Select value={formData.jobStatus} label="Job Status" onChange={e => handleInputChange('jobStatus', e.target.value)}>
                    {jobStatuses.map(status => (
                      <MenuItem key={status} value={status}>{status}</MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} sm={6}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <TextField label="Add Skill" fullWidth value={skillInput} onChange={e => setSkillInput(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); handleAddSkill(); } }} />
                  <Button variant="contained" onClick={handleAddSkill}>Add</Button>
                </Box>
                <Stack direction="row" spacing={1} sx={{ flexWrap: 'wrap', mt: 1 }}>
                  {formData.requiredSkills.map((skill, index) => (
                    <Chip
                      key={index}
                      label={skill}
                      onDelete={() => handleRemoveSkill(skill)}
                      color="success"
                      variant="outlined"
                    />
                  ))}
                </Stack>
              </Grid>
            </Grid>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setIsDialogOpen(false)} color="secondary">Cancel</Button>
          <Button onClick={handleSubmit} color="primary" variant="contained">{editingJob ? 'Update' : 'Add'} Job Post</Button>
        </DialogActions>
      </Dialog>
      {/* Notification */}
      <Snackbar
        open={notification.show}
        autoHideDuration={3000}
        onClose={() => setNotification({ ...notification, show: false })}
        anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
      >
        <Alert severity={notification.type} onClose={() => setNotification({ ...notification, show: false })} sx={{ width: '100%' }}>
          {notification.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

