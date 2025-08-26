import React, { useState, useMemo, useEffect } from "react";
import instance from '../../service/AxiosOrder';
import {
  Container,
  Grid,
  Paper,
  Box,
  Typography,
  TextField,
  InputAdornment,
  Select,
  MenuItem,
  Avatar,
  Chip,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  IconButton,
  Stack,
  Link
} from "@mui/material";
import {
  Search as SearchIcon,
  Person as PersonIcon,
  Mail as MailIcon,
  Phone as PhoneIcon,
  LocationOn as LocationOnIcon,
  OpenInNew as OpenInNewIcon,
  Star as StarIcon,
  School as SchoolIcon,
  Work as WorkIcon,
  Close as CloseIcon,
  CheckCircle as CheckCircleIcon,
  Cancel as CancelIcon
} from "@mui/icons-material";

// Base path for this module
const API_BASE = "/job-applications"; 

const ApplicationsPage = () => {
  const [applications, setApplications] = useState([]);
  const [selectedSeeker, setSelectedSeeker] = useState(null);
  const [showProfile, setShowProfile] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const fetchApplications = async () => {
    try {
      const res = await instance.get(`${API_BASE}/applications`);
      setApplications(res.data);
    } catch (err) {
      console.error("Error fetching applications:", err);
    }
  };

  useEffect(() => {
    fetchApplications();
  }, []);

  const handleViewProfile = async (seekerId, appId) => {
    try {
      const res = await instance.get(`${API_BASE}/applicant/${seekerId}`);
      setSelectedSeeker({ ...res.data, application_id: appId });
      setShowProfile(true);
    } catch (err) {
      console.error("Error fetching profile:", err);
    }
  };

  const handleShortlist = async () => {
    try {
      await instance.put(`${API_BASE}/shortlist/${selectedSeeker.application_id}`);
      await fetchApplications();
      setShowProfile(false);
    } catch (err) {
      console.error("Error shortlisting:", err);
    }
  };

  const handleReject = async () => {
    try {
      await instance.put(`${API_BASE}/reject/${selectedSeeker.application_id}`);
      await fetchApplications();
      setShowProfile(false);
    } catch (err) {
      console.error("Error rejecting:", err);
    }
  };

  const filteredApplications = useMemo(() => {
    return applications.filter((app) => {
      const matchesSearch = app.job_title
        ?.toLowerCase()
        .includes(searchTerm.toLowerCase());
      const matchesStatus =
        statusFilter === "all" || app.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [applications, searchTerm, statusFilter]);

  const getStatusColor = (status) => {
    switch (status) {
      case "pending":
        return "warning";
      case "shortlisted":
        return "success";
      case "rejected":
        return "error";
      default:
        return "default";
    }
  };

  const ApplicationCard = ({ application }) => (
    <Paper variant="outlined" sx={{ p: 2 }}>
      <Stack direction="row" spacing={2} alignItems="center">
        <Box flex={1}>
          <Typography variant="h6">
            {application.first_name} {application.last_name}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Applied for "{application.job_title}"
          </Typography>
        </Box>
        <Chip
          label={application.status}
          color={getStatusColor(application.status)}
          size="small"
        />
      </Stack>

      <Stack direction="row" spacing={2} mt={2}>
        <Stack direction="row" spacing={1} alignItems="center">
          <LocationOnIcon fontSize="small" />
          <Typography variant="body2">
            {application.current_location}
          </Typography>
        </Stack>
        <Stack direction="row" spacing={1} alignItems="center">
          <MailIcon fontSize="small" />
          <Typography variant="body2">{application.email}</Typography>
        </Stack>
      </Stack>

      <Button
        variant="contained"
        fullWidth
        sx={{ mt: 2 }}
        onClick={() =>
          handleViewProfile(application.profile_id, application.application_id)
        }
      >
        View Profile
      </Button>
    </Paper>
  );

  return (
    <Container sx={{ py: 4 }}>
      <Stack direction={{ xs: "column", sm: "row" }} spacing={2} mb={3}>
        <TextField
          placeholder="Search by job title..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon fontSize="small" />
              </InputAdornment>
            )
          }}
        />
        <Select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <MenuItem value="all">All Applications</MenuItem>
          <MenuItem value="pending">Pending</MenuItem>
          <MenuItem value="shortlisted">Shortlisted</MenuItem>
          <MenuItem value="rejected">Rejected</MenuItem>
        </Select>
        <Typography
          variant="body2"
          color="text.secondary"
          sx={{ alignSelf: "center" }}
        >
          {filteredApplications.length} of {applications.length} applications
        </Typography>
      </Stack>

      {filteredApplications.length === 0 ? (
        <Box textAlign="center" py={6}>
          <PersonIcon fontSize="large" color="disabled" />
          <Typography variant="h6" mt={2}>
            No applications match your search
          </Typography>
        </Box>
      ) : (
        <Grid container spacing={2}>
          {filteredApplications.map((application) => (
            <Grid
              item
              xs={12}
              md={6}
              lg={4}
              key={application.application_id}
            >
              <ApplicationCard application={application} />
            </Grid>
          ))}
        </Grid>
      )}

      {/* Profile Modal */}
      {showProfile && selectedSeeker && (
        <Dialog
          open={showProfile}
          onClose={() => setShowProfile(false)}
          fullWidth
          maxWidth="lg"
          scroll="paper"
        >
          <DialogTitle
            sx={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center"
            }}
          >
            Profile Details
            <IconButton onClick={() => setShowProfile(false)}>
              <CloseIcon />
            </IconButton>
          </DialogTitle>
          <DialogContent dividers>
            <Stack direction="row" spacing={4} mb={4}>
              <Avatar
                src={`http://localhost:3000${selectedSeeker.profile_pic}`}
                sx={{ width: 96, height: 96 }}
              />
              <Box flex={1}>
                <Typography variant="h4" fontWeight="bold">
                  {selectedSeeker.first_name} {selectedSeeker.last_name}
                </Typography>
                <Typography
                  variant="body1"
                  color="text.secondary"
                  mb={3}
                >
                  {selectedSeeker.summary}
                </Typography>

                <Grid
                  container
                  spacing={2}
                  fontSize="0.9rem"
                  color="text.secondary"
                >
                  <Grid
                    item
                    xs={12}
                    sm={6}
                    display="flex"
                    alignItems="center"
                    gap={1}
                  >
                    <MailIcon fontSize="small" />{" "}
                    <Typography>{selectedSeeker.email}</Typography>
                  </Grid>
                  <Grid
                    item
                    xs={12}
                    sm={6}
                    display="flex"
                    alignItems="center"
                    gap={1}
                  >
                    <PhoneIcon fontSize="small" />{" "}
                    <Typography>{selectedSeeker.phone}</Typography>
                  </Grid>
                  <Grid
                    item
                    xs={12}
                    sm={6}
                    display="flex"
                    alignItems="center"
                    gap={1}
                  >
                    <LocationOnIcon fontSize="small" />{" "}
                    <Typography>{selectedSeeker.current_location}</Typography>
                  </Grid>
                  {selectedSeeker.linkdin_profile && (
                    <Grid
                      item
                      xs={12}
                      sm={6}
                      display="flex"
                      alignItems="center"
                      gap={1}
                    >
                      <OpenInNewIcon fontSize="small" />
                      <Link
                        href={selectedSeeker.linkdin_profile}
                        target="_blank"
                        rel="noopener"
                        underline="hover"
                        color="primary"
                      >
                        LinkedIn Profile
                      </Link>
                    </Grid>
                  )}
                </Grid>
              </Box>
            </Stack>

            {/* Skills */}
            <Box mb={4}>
              <Stack
                direction="row"
                spacing={1}
                alignItems="center"
                mb={1}
              >
                <StarIcon fontSize="small" />
                <Typography variant="h6">Skills</Typography>
              </Stack>
              <Stack direction="row" spacing={1} flexWrap="wrap">
                {selectedSeeker.skills.map((skill, idx) => (
                  <Chip
                    key={idx}
                    label={skill.skill_name}
                    size="small"
                    sx={{
                      bgcolor: "primary.light",
                      color: "primary.main"
                    }}
                  />
                ))}
              </Stack>
            </Box>

            {/* Education */}
            <Box mb={4}>
              <Stack
                direction="row"
                spacing={1}
                alignItems="center"
                mb={1}
              >
                <SchoolIcon fontSize="small" />
                <Typography variant="h6">Education</Typography>
              </Stack>
              <Stack spacing={2}>
                {selectedSeeker.education.map((edu, idx) => (
                  <Box
                    key={idx}
                    sx={{
                      borderLeft: 3,
                      borderColor: "primary.main",
                      pl: 2
                    }}
                  >
                    <Typography fontWeight="bold">
                      {edu.degree}
                    </Typography>
                    <Typography>{edu.institution_name}</Typography>
                    <Typography
                      variant="body2"
                      color="text.secondary"
                    >
                      {edu.discription}
                    </Typography>
                    <Typography
                      variant="caption"
                      color="text.secondary"
                    >
                      {edu.duration}
                    </Typography>
                  </Box>
                ))}
              </Stack>
            </Box>

            {/* Experience */}
            <Box mb={4}>
              <Stack
                direction="row"
                spacing={1}
                alignItems="center"
                mb={1}
              >
                <WorkIcon fontSize="small" />
                <Typography variant="h6">Experience</Typography>
              </Stack>
              <Stack spacing={2}>
                {selectedSeeker.experience.map((exp, idx) => (
                  <Box
                    key={idx}
                    sx={{
                      borderLeft: 3,
                      borderColor: "success.main",
                      pl: 2
                    }}
                  >
                    <Stack
                      direction="row"
                      justifyContent="space-between"
                      alignItems="center"
                      mb={0.5}
                    >
                      <Typography fontWeight="bold">
                        {exp.position}
                      </Typography>
                      {exp.is_current && (
                        <Chip
                          label="Current"
                          size="small"
                          color="success"
                          sx={{ fontSize: "0.75rem" }}
                        />
                      )}
                    </Stack>
                    <Typography>{exp.company_name}</Typography>
                    <Typography
                      variant="body2"
                      color="text.secondary"
                      mb={1}
                    >
                      {exp.job_description}
                    </Typography>
                    <Typography
                      variant="caption"
                      color="text.secondary"
                    >
                      {exp.duration}
                    </Typography>
                  </Box>
                ))}
              </Stack>
            </Box>

            {/* Resume */}
            {selectedSeeker.resume_path && (
              <Box mb={2}>
                <Typography
                  variant="h6"
                  fontWeight="medium"
                  mb={1}
                >
                  Resume
                </Typography>
                <Button
                  variant="outlined"
                  startIcon={<OpenInNewIcon />}
                  component="a"
                  href={`http://localhost:3000${selectedSeeker.resume_path}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  View Resume
                </Button>
              </Box>
            )}
          </DialogContent>
          <DialogActions>
            <Button
              onClick={handleShortlist}
              variant="outlined"
              startIcon={<CheckCircleIcon />}
              color="success"
            >
              Shortlist
            </Button>
            <Button
              onClick={handleReject}
              variant="outlined"
              startIcon={<CancelIcon />}
              color="error"
            >
              Reject
            </Button>
          </DialogActions>
        </Dialog>
      )}
    </Container>
  );
};

export default ApplicationsPage;
