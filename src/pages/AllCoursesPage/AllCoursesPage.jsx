import React, { useState, useEffect } from 'react';
import instance from '../../service/AxiosOrder';
import {
  Container, Grid, Card, CardContent, Typography, Chip, Box, Stack, Divider, Avatar, Button, Dialog, DialogTitle, DialogContent, DialogActions, TextField, Select, MenuItem, InputLabel, FormControl
} from '@mui/material';

const courseCategories = [
  'Development', 'Business', 'Finance', 'IT & Software', 'Design', 'Marketing', 'Personal Development', 'Photography', 'Music', 'Other'
];

export default function AllCoursesPage() {
  const [courses, setCourses] = useState([]);
  const [trainers, setTrainers] = useState([]);
  const [openTrainer, setOpenTrainer] = useState(null);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [error, setError] = useState(null);

  // Fetch courses
  useEffect(() => {
    instance.get('/courses')
      .then(res => setCourses(res.data))
      .catch(err => {
        console.error("Courses API Error:", err);
        setError('Failed to load courses.');
      });
  }, []);

  // Fetch trainers
  useEffect(() => {
    instance.get('/trainer/get/all')
      .then(res => setTrainers(res.data))
      .catch(err => {
        console.error("Trainers API Error:", err);
        setError('Failed to load trainers.');
      });
  }, []);

  const getTrainerById = (id) => trainers.find(t => t.user_id === id);

  const filteredCourses = courses.filter(course => {
    const trainer = getTrainerById(course.trainer_id);
    const searchLower = search.toLowerCase();

    const trainerFullName = trainer ? `${trainer.first_name} ${trainer.last_name}`.toLowerCase() : '';
    const matchesSearch =
      course.course_title.toLowerCase().includes(searchLower) ||
      trainerFullName.includes(searchLower);

    const matchesCategory = category ? course.category_name === category : true;
    return matchesSearch && matchesCategory;
  });

  return (
    <Container sx={{ maxWidth: '1200px !important', py: 4, minHeight: '100vh' }}>
      {/* Search + Filter */}
      <Box sx={{ display: 'flex', gap: 2, mb: 3, flexWrap: 'wrap', justifyContent: 'center' }}>
        <TextField
          label="Search by course title or trainer name"
          variant="outlined"
          value={search}
          onChange={e => setSearch(e.target.value)}
          sx={{ minWidth: 260 }}
        />
        <FormControl sx={{ minWidth: 180 }}>
          <InputLabel>Course Category</InputLabel>
          <Select
            value={category}
            label="Course Category"
            onChange={e => setCategory(e.target.value)}
          >
            <MenuItem value="">All</MenuItem>
            {courseCategories.map(cat => (
              <MenuItem key={cat} value={cat}>{cat}</MenuItem>
            ))}
          </Select>
        </FormControl>
      </Box>

      {error ? (
        <Typography color="error" align="center">{error}</Typography>
      ) : (
        <Grid container spacing={3} sx={{ m: 0, width: '100%' }}>
          {filteredCourses.map(course => {
            const trainer = getTrainerById(course.trainer_id);
            const avatarUrl = trainer?.profile_picture
              ? `http://localhost:3000${trainer.profile_picture}`
              : '';

            return (
              <Grid item xs={12} sm={6} md={4} key={course.course_id} sx={{ display: 'flex', justifyContent: 'center', p: 1 }}>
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
                  <CardContent sx={{ pb: 0, flex: 1 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                      <Avatar
                        src={avatarUrl}
                        alt={trainer ? `${trainer.first_name} ${trainer.last_name}` : ''}
                        sx={{ width: 40, height: 40, mr: 1, border: '2px solid #1976d2', cursor: 'pointer' }}
                        onClick={() => setOpenTrainer(trainer)}
                      />
                      <Typography
                        variant="subtitle2"
                        sx={{ fontWeight: 500, color: 'primary.main', cursor: 'pointer' }}
                        onClick={() => setOpenTrainer(trainer)}
                      >
                        {trainer ? `${trainer.first_name} ${trainer.last_name}` : 'Trainer'}
                      </Typography>
                    </Box>

                    <Typography
                      variant="h6"
                      fontWeight="bold"
                      sx={{ fontSize: 17, color: 'black', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: 180 }}
                    >
                      {course.course_title}
                    </Typography>

                    <Chip label={course.category_name} color="primary" size="small" sx={{ mt: 0.5, mb: 1 }} />

                    <Typography variant="body2" color="text.secondary" sx={{ mb: 0.5, fontSize: 13 }}>
                      🎯 {course.course_objectives}
                    </Typography>

                    <Typography variant="body2" sx={{ color: 'text.primary', mb: 0.5, fontSize: 13 }}>
                      {course.course_description}
                    </Typography>

                    <Typography variant="body2" sx={{ fontWeight: 500, mt: 1 }} align="center">
                      Covered Content
                    </Typography>

                    <Typography variant="body2" sx={{ fontSize: 14, lineHeight: 1.7, bgcolor: 'grey.100', borderRadius: 1, p: 1 }}>
                      {course.covered_content}
                    </Typography>

                    <Stack direction="row" spacing={0.5} sx={{ flexWrap: 'wrap', gap: 0.5, mb: 0.5 }}>
                      <Chip label={course.difficulty_level} color="secondary" size="small" />
                      <Chip label={`Duration: ${course.duration}`} color="info" size="small" />
                      <Chip label={course.is_free ? 'Free' : `Rs. ${course.course_fee}`} color={course.is_free ? 'success' : 'warning'} size="small" />
                      <Chip label={`Max: ${course.max_students}`} color="default" size="small" />
                    </Stack>

                    <Typography variant="caption" color="text.secondary" sx={{ fontSize: 11 }}>
                      Created: {new Date(course.created_at).toLocaleDateString()} | Updated: {new Date(course.updated_at).toLocaleDateString()}
                    </Typography>
                  </CardContent>

                  <Box sx={{ p: 1, pt: 0 }}>
                    <Divider sx={{ mb: 1 }} />
                    <Button
                      variant="outlined"
                      color="primary"
                      fullWidth
                      onClick={() => setOpenTrainer(trainer)}
                      disabled={!trainer}
                    >
                      View Trainer Profile
                    </Button>
                  </Box>
                </Card>
              </Grid>
            );
          })}
        </Grid>
      )}

      {/* Trainer Dialog */}
      <Dialog open={!!openTrainer} onClose={() => setOpenTrainer(null)} maxWidth="sm" fullWidth>
        <DialogTitle>Trainer Profile</DialogTitle>
        <DialogContent>
          {openTrainer && (
            <Box sx={{ textAlign: 'center', py: 2 }}>
              <Avatar
                src={openTrainer.profile_picture ? `http://localhost:3000${openTrainer.profile_picture}` : ''}
                sx={{ width: 80, height: 80, mx: 'auto', mb: 2 }}
              />
              <Typography variant="h6" fontWeight="bold" sx={{ mb: 1 }}>
                {openTrainer.first_name} {openTrainer.last_name}
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                {openTrainer.bio}
              </Typography>
              <Divider sx={{ my: 2 }} />
              <Stack spacing={1} textAlign="left">
                <Typography variant="body2"><b>Specialization:</b> {openTrainer.specialization}</Typography>
                <Typography variant="body2"><b>Experience:</b> {openTrainer.years_of_experience}</Typography>
                <Typography variant="body2"><b>Email:</b> {openTrainer.email}</Typography>
                <Typography variant="body2"><b>Website:</b> <a href={openTrainer.website.startsWith('http') ? openTrainer.website : 'http://' + openTrainer.website} target="_blank" rel="noopener noreferrer">{openTrainer.website}</a></Typography>
                <Typography variant="body2"><b>Location:</b> {openTrainer.location}</Typography>
                <Typography variant="body2"><b>Languages:</b> {openTrainer.languages.join(', ')}</Typography>
                <Typography variant="body2"><b>Certifications:</b></Typography>
                <ul style={{ paddingLeft: 20 }}>
                  {openTrainer.certifications.map((cert, idx) => (
                    <li key={idx} style={{ fontSize: 14 }}>{cert}</li>
                  ))}
                </ul>
              </Stack>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenTrainer(null)} color="secondary">Close</Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
}
