import React, { useState, useEffect } from 'react';
import instance from '../../service/AxiosOrder';
import {
  Container, Grid, Card, CardContent, CardActions, Typography, Button, Chip, Box,
  Dialog, DialogTitle, DialogContent, DialogActions, Avatar, Stack, Divider, Tooltip,
  TextField, Select, MenuItem, InputLabel, FormControl
} from '@mui/material';

export default function AllJobPostPage() {
  const [openCompany, setOpenCompany] = useState(null);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [jobPosts, setJobPosts] = useState([]);
  const [companies, setCompanies] = useState([]);

  useEffect(() => {
    // Fetch job posts
    instance.get('/job-posts')
      .then(response => {
        const jobs = response.data.map(job => ({
          id: job.job_id,
          companyId: job.employer_id,
          jobTitle: job.job_title,
          jobCategory: job.category_name,
          jobDescription: job.job_description,
          jobRequirements: job.job_requirements,
          employmentType: job.employment_type,
          experienceLevel: job.experience_level,
          minSalary: parseFloat(job.salary_min),
          maxSalary: parseFloat(job.salary_max),
          location: job.location,
          remoteAllowed: Boolean(job.remote_work),
          applicationDeadline: new Date(job.application_deadline).toLocaleDateString(),
          positionsAvailable: job.positions_available,
          jobStatus: job.status === 'Active' ? 'Open' : job.status,
          requiredSkills: job.required_skills,
        }));
        setJobPosts(jobs);
      })
      .catch(err => {
        console.error('Error fetching job posts:', err);
      });

    // Fetch companies
    instance.get('/employer/get/all')
      .then(response => {
        setCompanies(response.data);
      })
      .catch(err => {
        console.error('Error fetching companies:', err);
      });
  }, []);

  // Helper to map employer_id to company data
  const getCompanyById = (userId) => {
    const company = companies.find(c => c.user_id === userId);
    if (!company) {
      return {
        logo: '',
        name: 'Unknown Company',
        description: '',
        website: '',
        industry: '',
        size: '',
        foundingYear: '',
        headquarters: '',
      };
    }

    let logoUrl = company.logo || company.image_path || '';
    if (logoUrl && !logoUrl.startsWith('http')) {
      logoUrl = `http://localhost:3000${logoUrl}`;
    }

    return {
      logo: logoUrl,
      name: company.company_name,
      description: company.company_description,
      website: company.company_website,
      industry: company.industry,
      size: company.company_size,
      foundingYear: company.founded_year,
      headquarters: company.headquarters,
    };
  };

  const jobCategories = [
    'Development', 'Management', 'Design', 'Marketing', 'Finance', 'IT', 'Other'
  ];

  const filteredJobs = jobPosts.filter(job => {
    const company = getCompanyById(job.companyId);
    const searchLower = search.toLowerCase();
    const matchesSearch =
      job.jobTitle.toLowerCase().includes(searchLower) ||
      (company.name && company.name.toLowerCase().includes(searchLower));
    const matchesCategory = category ? job.jobCategory === category : true;
    return matchesSearch && matchesCategory;
  });

  return (
    <Box sx={{ width: '100%', minHeight: '100vh', py: 4 }}>
      {/* Search and Filter */}
      <Box sx={{ display: 'flex', gap: 2, mb: 3, flexWrap: 'wrap', justifyContent: 'center' }}>
        <TextField
          label="Search by job title or company name"
          variant="outlined"
          value={search}
          onChange={e => setSearch(e.target.value)}
          sx={{ minWidth: 260 }}
        />
        <FormControl sx={{ minWidth: 180 }}>
          <InputLabel>Job Category</InputLabel>
          <Select
            value={category}
            label="Job Category"
            onChange={e => setCategory(e.target.value)}
          >
            <MenuItem value="">All</MenuItem>
            {jobCategories.map(cat => (
              <MenuItem key={cat} value={cat}>{cat}</MenuItem>
            ))}
          </Select>
        </FormControl>
      </Box>

      {/* Job Cards */}
      <Box sx={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'flex-start', alignItems: 'stretch', width: '100%' }}>
        {filteredJobs.map((job) => {
          const company = getCompanyById(job.companyId);
          return (
            <Box key={job.id} sx={{ flex: '1 1 320px', maxWidth: 370, minWidth: 280, m: 1.5, display: 'flex' }}>
              <Card sx={{
                borderRadius: 2,
                boxShadow: 2,
                transition: '0.3s',
                '&:hover': { boxShadow: 6, transform: 'translateY(-4px)' },
                width: '100%',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
              }}>
                <CardContent sx={{ pb: 0, flex: 1 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                    <Tooltip title="View Company Profile">
                      <Avatar
                        src={company.logo}
                        alt={company.name}
                        sx={{ width: 48, height: 48, mr: 2, cursor: 'pointer', border: '2px solid #1976d2' }}
                        onClick={() => setOpenCompany(company)}
                      />
                    </Tooltip>
                    <Box>
                      <Typography variant="h6" fontWeight="bold" sx={{ fontSize: 17, color: 'black', maxWidth: 180, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {job.jobTitle}
                      </Typography>
                      <Typography variant="subtitle2" sx={{ color: 'text.secondary', fontWeight: 500, fontSize: 14, maxWidth: 180, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {company.name}
                      </Typography>
                      <Chip label={job.jobCategory} color="primary" size="small" sx={{ mt: 0.5 }} />
                    </Box>
                  </Box>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 0.5, fontSize: 13 }}>
                    <b>Description:</b> {job.jobDescription}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 0.5, fontSize: 13 }}>
                    <b>Requirements:</b> {job.jobRequirements}
                  </Typography>
                  <Stack direction="row" spacing={0.5} sx={{ flexWrap: 'wrap', gap: 0.5, mb: 0.5 }}>
                    <Chip label={job.employmentType} color="secondary" size="small" />
                    <Chip label={job.experienceLevel} color="info" size="small" />
                    <Chip label={`Salary: Rs. ${job.minSalary} - Rs. ${job.maxSalary}`} color="success" size="small" />
                    <Chip label={job.remoteAllowed ? 'Remote Allowed' : 'Onsite Only'} color={job.remoteAllowed ? 'success' : 'warning'} size="small" />
                  </Stack>
                  <Typography variant="body2" color="text.secondary" sx={{ fontSize: 13 }}>
                    <b>Location:</b> {job.location}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ fontSize: 13 }}>
                    <b>Application Deadline:</b> {job.applicationDeadline}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ fontSize: 13 }}>
                    <b>Positions Available:</b> {job.positionsAvailable}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ fontSize: 13 }}>
                    <b>Status:</b> {job.jobStatus}
                  </Typography>
                  <Divider sx={{ my: 1 }} />
                  <Typography variant="body2" color="text.primary" sx={{ fontWeight: 500, mb: 0.5 }}>
                    Required Skills
                  </Typography>
                  <Stack direction="row" spacing={0.5} sx={{ flexWrap: 'wrap', gap: 0.5, mb: 1 }}>
                    {job.requiredSkills.map(skill => (
                      <Chip key={skill} label={skill} color="default" size="small" />
                    ))}
                  </Stack>
                </CardContent>
                <CardActions sx={{ pt: 0, pb: 1, justifyContent: 'flex-end' }}>
                  <Button size="small" color="primary" onClick={() => setOpenCompany(company)}>
                    View Company
                  </Button>
                </CardActions>
              </Card>
            </Box>
          );
        })}
      </Box>

      {/* Company Dialog */}
      <Dialog open={!!openCompany} onClose={() => setOpenCompany(null)} maxWidth="sm" fullWidth>
        <DialogTitle>Company Profile</DialogTitle>
        <DialogContent>
          {openCompany && (
            <Box sx={{ textAlign: 'center', py: 2 }}>
              <Avatar src={openCompany.logo} alt={openCompany.name} sx={{ width: 80, height: 80, mx: 'auto', mb: 2 }} />
              <Typography variant="h6" fontWeight="bold" sx={{ mb: 1 }}>{openCompany.name}</Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>{openCompany.description}</Typography>
              <Divider sx={{ my: 2 }} />
              <Stack spacing={1}>
                <Typography variant="body2"><b>Website:</b> <a href={openCompany.website} target="_blank" rel="noopener noreferrer">{openCompany.website}</a></Typography>
                <Typography variant="body2"><b>Industry:</b> {openCompany.industry}</Typography>
                <Typography variant="body2"><b>Company Size:</b> {openCompany.size}</Typography>
                <Typography variant="body2"><b>Founded:</b> {openCompany.foundingYear}</Typography>
                <Typography variant="body2"><b>Headquarters:</b> {openCompany.headquarters}</Typography>
              </Stack>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenCompany(null)} color="secondary">Close</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
