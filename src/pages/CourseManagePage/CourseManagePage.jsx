import React, { useState, useEffect } from 'react';
import {
  Container, Grid, Card, CardContent, CardActions, Typography, Button, Chip, Box, Fab,
  Dialog, DialogTitle, DialogContent, DialogActions, TextField, Select, MenuItem, Switch,
  Snackbar, Alert, FormControl, InputLabel, Stack, Divider
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import { jwtDecode } from 'jwt-decode';
import axios from 'axios';

const courseCategories = [
  'Development', 'Business', 'Finance', 'IT & Software', 'Design', 'Marketing', 'Personal Development', 'Photography', 'Music', 'Other'
];
const difficultyLevels = ['Beginner', 'Intermediate', 'Advanced', 'All Levels'];

const initialFormData = {
  courseCategory: '',
  courseTitle: '',
  courseDescription: '',
  courseObjectives: '',
  difficultyLevel: '',
  duration: '',
  courseFee: '',
  isFree: false,
  maxStudents: '',
  totalEnrollment: 0,
  createdAt: '',
  updatedAt: '',
  startDate: '',
  coveredContent: '',
};

export default function CourseManagePage() {
  const [coursePosts, setCoursePosts] = useState([]);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingCourse, setEditingCourse] = useState(null);
  const [notification, setNotification] = useState({ show: false, message: '', type: 'success' });
  const [formData, setFormData] = useState(initialFormData);

  // Fetch courses from backend
  useEffect(() => {
    const fetchCourses = async () => {
      const token = localStorage.getItem('token');
      if (!token) {
        showNotification('You are not logged in!', 'error');
        return;
      }

      try {
        const decoded = jwtDecode(token);
        const trainer_id = decoded?.user_id;

        const response = await axios.get(`http://localhost:3000/api/v1/courses/trainer/${trainer_id}`, {
          headers: { 'x-auth-token': token }
        });

        const mappedCourses = response.data.map(course => ({
          id: course.course_id,
          courseCategory: course.category_name,
          courseTitle: course.course_title,
          courseDescription: course.course_description,
          courseObjectives: course.course_objectives,
          coveredContent: course.covered_content || '',
          prerequisite: course.prerequisite || '',
          difficultyLevel: course.difficulty_level,
          duration: course.duration,
          courseFee: course.course_fee,
          isFree: !!course.is_free,
          maxStudents: course.max_students,
          totalEnrollment: course.total_enrollment || 0,
          createdAt: course.created_at,
          updatedAt: course.updated_at,
          startDate: course.start_date || '',
        }));

        setCoursePosts(mappedCourses);
      } catch (error) {
        console.error('Failed to fetch courses:', error);
        showNotification('Failed to load courses', 'error');
      }
    };

    fetchCourses();
  }, []);


  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const resetForm = () => setFormData(initialFormData);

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
    const trainer_id = decoded?.user_id;

    if (!formData.courseTitle || !formData.courseCategory || !formData.courseDescription) {
      showNotification('Please fill in all required fields', 'error');
      return;
    }

    const courseData = {
      category_name: formData.courseCategory,
      course_title: formData.courseTitle,
      course_description: formData.courseDescription,
      course_objectives: formData.courseObjectives,
      covered_content: formData.coveredContent || '',
      prerequisite: formData.prerequisite || '',
      difficulty_level: formData.difficultyLevel?.toLowerCase() || 'beginner',
      duration: formData.duration,
      course_fee: formData.isFree ? 0.00 : parseFloat(formData.courseFee) || 0.00,
      is_free: formData.isFree,
      max_students: parseInt(formData.maxStudents) || 0,
    };

    try {
      if (editingCourse) {
        // Update existing course post
        await axios.put(
          `http://localhost:3000/api/v1/courses/${editingCourse.id}`,
          courseData,
          {
            headers: {
              'x-auth-token': token,
              'Content-Type': 'application/json',
            },
          }
        );
        showNotification('Course post updated successfully!');
      } else {
        // Add new course post
        await axios.post(
          'http://localhost:3000/api/v1/courses',
          { trainer_id, ...courseData },
          {
            headers: {
              'x-auth-token': token,
              'Content-Type': 'application/json',
            },
          }
        );
        showNotification('Course post added successfully!');
      }

      setIsDialogOpen(false);
      resetForm();
      setEditingCourse(null);
      // fetchCourses(); // Uncomment this if you have a fetchCourses() function to reload list

    } catch (error) {
      console.error(error);
      showNotification('Failed to submit course post', 'error');
    }
  };



  const handleEdit = (course) => {
    setEditingCourse(course);
    setFormData({ ...course });
    setIsDialogOpen(true);
  };

  const handleDelete = async (courseId) => {
    const token = localStorage.getItem('token');
    if (!token) {
      showNotification('You are not logged in!', 'error');
      return;
    }

    try {
      await axios.delete(`http://localhost:3000/api/v1/courses/${courseId}`, {
        headers: {
          'x-auth-token': token
        }
      });

      // Remove course from state after successful delete
      setCoursePosts(prev => prev.filter(course => course.id !== courseId));
      showNotification('Course post deleted successfully!');
    } catch (error) {
      console.error('Delete failed:', error);
      showNotification('Failed to delete course post', 'error');
    }
  };


  const handleOpenDialog = () => {
    resetForm();
    setEditingCourse(null);
    setIsDialogOpen(true);
  };

  return (
    <Container sx={{ maxWidth: '1200px !important', py: 4, minHeight: '100vh'}}>

      <Grid container spacing={3} sx={{ m: 0, width: '100%' }}>
        {coursePosts.map((course) => (
          <Grid item xs={12} sm={6} md={4} key={course.id} sx={{ display: 'flex', justifyContent: 'center', p: 1 }}>
            <Card sx={{
              borderRadius: 2,
              boxShadow: 2,
              transition: '0.3s',
              '&:hover': { boxShadow: 6, transform: 'translateY(-4px)' },
              maxWidth: 340,
              width: '100%',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
            }}>
              <CardContent sx={{ pb: 0, flex: 1, minHeight: 0 }}>
                <Typography variant="h6" fontWeight="bold" sx={{ fontSize: 17, color: 'black', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: 180 }}>
                  {course.courseTitle}
                </Typography>
                <Chip label={course.courseCategory} color="primary" size="small" sx={{ mt: 0.5, mb: 1 }} />
                <Typography variant="body2" color="text.secondary" sx={{ mb: 0.5, fontSize: 13 }}>
                  <Box component="span" sx={{ mr: 1 }}>🎯</Box>{course.courseObjectives}
                </Typography>
                <Typography variant="body2" sx={{ color: 'text.primary', mb: 0.5, fontSize: 13 }}>
                  {course.courseDescription}
                </Typography>
                <Typography variant="body2" sx={{ color: 'text.primary', mb: 0.5, fontSize: 13, fontWeight: 500, mt: 1 }} align="center">
                  Covered Content
                </Typography>
                <Typography variant="body2" sx={{ color: 'text.primary', mb: 0.5, fontSize: 14, lineHeight: 1.7, bgcolor: 'grey.100', borderRadius: 1, p: 1, fontWeight: 400 }}>
                  {course.coveredContent}
                </Typography>
                <Stack direction="row" spacing={0.5} sx={{ flexWrap: 'wrap', gap: 0.5, mb: 0.5 }}>
                  <Chip label={course.difficultyLevel} color="secondary" size="small" />
                  <Chip label={`Duration: ${course.duration}`} color="info" size="small" />
                  <Chip label={course.isFree ? 'Free' : `Rs. ${course.courseFee}`} color={course.isFree ? 'success' : 'warning'} size="small" />
                  <Chip label={`Max: ${course.maxStudents}`} color="default" size="small" />
                </Stack>
                <Typography variant="caption" color="text.secondary" sx={{ fontSize: 11, display: 'block' }}>
                  Created: {course.createdAt} | Updated: {course.updatedAt}
                </Typography>
              </CardContent>
              <Box sx={{ pt: 1 }}>
                <Divider sx={{ mb: 1 }} />
                <CardActions sx={{ pt: 0, pb: 1, justifyContent: 'flex-end' }}>
                  <Button startIcon={<EditIcon />} size="small" color="primary" onClick={() => handleEdit(course)}>Edit</Button>
                  <Button startIcon={<DeleteIcon />} size="small" color="error" onClick={() => handleDelete(course.id)}>Delete</Button>
                </CardActions>
              </Box>
            </Card>
          </Grid>
        ))}
      </Grid>

      <Fab color="primary" aria-label="add" sx={{ position: 'fixed', bottom: 32, right: 32, zIndex: 1200 }} onClick={handleOpenDialog}>
        <AddIcon />
      </Fab>

      {/* Dialog */}
      <Dialog open={isDialogOpen} onClose={() => setIsDialogOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle>{editingCourse ? 'Edit Course Post' : 'Add New Course Post'}</DialogTitle>
        <DialogContent>
          <Box component="form" onSubmit={handleSubmit} sx={{ mt: 1 }}>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <FormControl fullWidth required>
                  <InputLabel>Course Category *</InputLabel>
                  <Select value={formData.courseCategory} label="Course Category *" onChange={e => handleInputChange('courseCategory', e.target.value)}>
                    {courseCategories.map(category => (
                      <MenuItem key={category} value={category}>{category}</MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField label="Course Title *" fullWidth required value={formData.courseTitle} onChange={e => handleInputChange('courseTitle', e.target.value)} />
              </Grid>
              <Grid item xs={12}>
                <TextField label="Course Description *" fullWidth required multiline rows={2} value={formData.courseDescription} onChange={e => handleInputChange('courseDescription', e.target.value)} />
              </Grid>
              <Grid item xs={12}>
                <TextField label="Course Objectives" fullWidth multiline rows={2} value={formData.courseObjectives} onChange={e => handleInputChange('courseObjectives', e.target.value)} />
              </Grid>
              <Grid item xs={12}>
                <TextField label="Covered Content" fullWidth multiline rows={2} value={formData.coveredContent} onChange={e => handleInputChange('coveredContent', e.target.value)} />
              </Grid>
              <Grid item xs={12} sm={6}>
                <FormControl fullWidth>
                  <InputLabel>Difficulty Level</InputLabel>
                  <Select value={formData.difficultyLevel} label="Difficulty Level" onChange={e => handleInputChange('difficultyLevel', e.target.value)}>
                    {difficultyLevels.map(level => (
                      <MenuItem key={level} value={level}>{level}</MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField label="Duration" fullWidth value={formData.duration} onChange={e => handleInputChange('duration', e.target.value)} />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField label="Course Fee (Rs)" type="number" fullWidth value={formData.courseFee} onChange={e => handleInputChange('courseFee', e.target.value)} disabled={formData.isFree} />
              </Grid>
              <Grid item xs={12} sm={6}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mt: 1 }}>
                  <Typography>Is Free</Typography>
                  <Switch checked={formData.isFree} onChange={e => handleInputChange('isFree', e.target.checked)} />
                  <Typography color={formData.isFree ? 'success.main' : 'text.secondary'}>
                    {formData.isFree ? 'Yes' : 'No'}
                  </Typography>
                </Box>
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField label="Max Students" type="number" fullWidth value={formData.maxStudents} onChange={e => handleInputChange('maxStudents', e.target.value)} />
              </Grid>
            </Grid>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setIsDialogOpen(false)} color="secondary">Cancel</Button>
          <Button onClick={handleSubmit} color="primary" variant="contained">{editingCourse ? 'Update' : 'Add'} Course Post</Button>
        </DialogActions>
      </Dialog>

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
    </Container>
  );
}
