import React, { useState, useMemo, useEffect } from "react";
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
  Cancel as CancelIcon,
} from "@mui/icons-material";

import instance from '../../service/AxiosOrder';

const CourseEnrolmentPage = () => {
  const [enrolments, setEnrolments] = useState([]);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [showProfile, setShowProfile] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  // ✅ fetch enrolments
  const fetchEnrolments = async () => {
    try {
      const res = await instance.get("/course-enrollments/enrollments");
      setEnrolments(res.data);
    } catch (err) {
      console.error("Error fetching enrolments:", err);
    }
  };

  useEffect(() => {
    fetchEnrolments();
  }, []);

  // ✅ view profile
  const handleViewProfile = async (studentId, enrolmentId) => {
    try {
      const res = await instance.get(`/course-enrollments/student/${studentId}`);
      setSelectedStudent({ ...res.data, enrolment_id: enrolmentId });
      setShowProfile(true);
    } catch (err) {
      console.error("Error fetching student profile:", err);
    }
  };

  // ✅ shortlist
  const handleShortlist = async () => {
    try {
      await instance.put(`/course-enrollments/shortlist/${selectedStudent.enrolment_id}`);
      await fetchEnrolments();
      setShowProfile(false);
    } catch (err) {
      console.error("Error shortlisting enrolment:", err);
    }
  };

  // ✅ reject
  const handleReject = async () => {
    try {
      await instance.put(`/course-enrollments/reject/${selectedStudent.enrolment_id}`);
      await fetchEnrolments();
      setShowProfile(false);
    } catch (err) {
      console.error("Error rejecting enrolment:", err);
    }
  };

  const filteredEnrolments = useMemo(() => {
    return enrolments.filter((enrol) => {
      const matchesSearch = enrol.course_title
        ?.toLowerCase()
        .includes(searchTerm.toLowerCase());
      const matchesStatus =
        statusFilter === "all" || enrol.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [enrolments, searchTerm, statusFilter]);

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

  const EnrolmentCard = ({ enrol }) => (
    <Paper variant="outlined" sx={{ p: 2 }}>
      <Stack direction="row" spacing={2} alignItems="center">
        <Box flex={1}>
          <Typography variant="h6">
            {enrol.first_name} {enrol.last_name}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Enrolled for "{enrol.course_title}"
          </Typography>
        </Box>
        <Chip
          label={enrol.status}
          color={getStatusColor(enrol.status)}
          size="small"
        />
      </Stack>

      <Stack direction="row" spacing={2} mt={2}>
        <Stack direction="row" spacing={1} alignItems="center">
          <LocationOnIcon fontSize="small" />
          <Typography variant="body2">{enrol.current_location}</Typography>
        </Stack>
        <Stack direction="row" spacing={1} alignItems="center">
          <MailIcon fontSize="small" />
          <Typography variant="body2">{enrol.email}</Typography>
        </Stack>
      </Stack>

      <Button
        variant="contained"
        fullWidth
        sx={{ mt: 2 }}
        onClick={() =>
          handleViewProfile(enrol.profile_id, enrol.enrolment_id || enrol.enrollment_id)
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
          placeholder="Search by course title..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon fontSize="small" />
              </InputAdornment>
            ),
          }}
        />
        <Select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <MenuItem value="all">All Enrolments</MenuItem>
          <MenuItem value="pending">Pending</MenuItem>
          <MenuItem value="shortlisted">Shortlisted</MenuItem>
          <MenuItem value="rejected">Rejected</MenuItem>
        </Select>
        <Typography variant="body2" color="text.secondary" sx={{ alignSelf: "center" }}>
          {filteredEnrolments.length} of {enrolments.length} enrolments
        </Typography>
      </Stack>

      {filteredEnrolments.length === 0 ? (
        <Box textAlign="center" py={6}>
          <PersonIcon fontSize="large" color="disabled" />
          <Typography variant="h6" mt={2}>
            No enrolments match your search
          </Typography>
        </Box>
      ) : (
        <Grid container spacing={2}>
          {filteredEnrolments.map((enrol) => (
            <Grid key={enrol.enrolment_id || enrol.enrollment_id} item xs={12} sm={6} md={4}>
              <EnrolmentCard enrol={enrol} />
            </Grid>
          ))}
        </Grid>
      )}

      {/* Profile Modal */}
      {showProfile && selectedStudent && (
        <Dialog
          open={showProfile}
          onClose={() => setShowProfile(false)}
          fullWidth
          maxWidth="lg"
          scroll="paper"
        >
          <DialogTitle
            sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}
          >
            Profile Details
            <IconButton onClick={() => setShowProfile(false)}>
              <CloseIcon />
            </IconButton>
          </DialogTitle>
          <DialogContent dividers>
            <Stack direction="row" spacing={4} mb={4}>
              <Avatar
                src={selectedStudent.profile_pic ? `http://localhost:3000${selectedStudent.profile_pic}` : undefined}
                sx={{ width: 96, height: 96 }}
              />
              <Box flex={1}>
                <Typography variant="h4" fontWeight="bold">
                  {selectedStudent.first_name} {selectedStudent.last_name}
                </Typography>
                <Typography variant="body1" color="text.secondary" mb={3}>
                  {selectedStudent.summary}
                </Typography>

                <Grid container spacing={2} fontSize="0.9rem" color="text.secondary">
                  <Grid item xs={12} sm={6} display="flex" alignItems="center" gap={1}>
                    <MailIcon fontSize="small" /> <Typography>{selectedStudent.email}</Typography>
                  </Grid>
                  <Grid item xs={12} sm={6} display="flex" alignItems="center" gap={1}>
                    <PhoneIcon fontSize="small" /> <Typography>{selectedStudent.phone}</Typography>
                  </Grid>
                  <Grid item xs={12} sm={6} display="flex" alignItems="center" gap={1}>
                    <LocationOnIcon fontSize="small" /> <Typography>{selectedStudent.current_location}</Typography>
                  </Grid>
                  {selectedStudent.linkdin_profile && (
                    <Grid item xs={12} sm={6} display="flex" alignItems="center" gap={1}>
                      <OpenInNewIcon fontSize="small" />
                      <Link href={selectedStudent.linkdin_profile} target="_blank" rel="noopener" underline="hover" color="primary">
                        LinkedIn Profile
                      </Link>
                    </Grid>
                  )}
                </Grid>
              </Box>
            </Stack>

            {/* Skills */}
            <Box mb={4}>
              <Stack direction="row" spacing={1} alignItems="center" mb={1}>
                <StarIcon fontSize="small" />
                <Typography variant="h6">Skills</Typography>
              </Stack>
              <Stack direction="row" spacing={1} flexWrap="wrap">
                {selectedStudent.skills?.map((skill) => (
                  <Chip key={skill.id || skill.skill_name} label={skill.skill_name} size="small" sx={{ bgcolor: "primary.light", color: "primary.main" }} />
                ))}
              </Stack>
            </Box>

            {/* Education */}
            <Box mb={4}>
              <Stack direction="row" spacing={1} alignItems="center" mb={1}>
                <SchoolIcon fontSize="small" />
                <Typography variant="h6">Education</Typography>
              </Stack>
              <Stack spacing={2}>
                {selectedStudent.education?.map((edu) => (
                  <Box key={edu.id || edu.degree + edu.institution_name} sx={{ borderLeft: 3, borderColor: "primary.main", pl: 2 }}>
                    <Typography fontWeight="bold">{edu.degree}</Typography>
                    <Typography>{edu.institution_name}</Typography>
                    <Typography variant="body2" color="text.secondary">{edu.discription}</Typography>
                    <Typography variant="caption" color="text.secondary">{edu.duration}</Typography>
                  </Box>
                ))}
              </Stack>
            </Box>

            {/* Experience */}
            <Box mb={4}>
              <Stack direction="row" spacing={1} alignItems="center" mb={1}>
                <WorkIcon fontSize="small" />
                <Typography variant="h6">Experience</Typography>
              </Stack>
              <Stack spacing={2}>
                {selectedStudent.experience?.map((exp) => (
                  <Box key={exp.id || exp.position + exp.company_name} sx={{ borderLeft: 3, borderColor: "success.main", pl: 2 }}>
                    <Stack direction="row" justifyContent="space-between" alignItems="center" mb={0.5}>
                      <Typography fontWeight="bold">{exp.position}</Typography>
                      {exp.is_current && <Chip label="Current" size="small" color="success" sx={{ fontSize: "0.75rem" }} />}
                    </Stack>
                    <Typography>{exp.company_name}</Typography>
                    <Typography variant="body2" color="text.secondary" mb={1}>{exp.job_description}</Typography>
                    <Typography variant="caption" color="text.secondary">{exp.duration}</Typography>
                  </Box>
                ))}
              </Stack>
            </Box>

            {/* Resume */}
            {selectedStudent.resume_path && (
              <Box mb={2}>
                <Typography variant="h6" fontWeight="medium" mb={1}>
                  Resume
                </Typography>
                <Button
                  variant="outlined"
                  startIcon={<OpenInNewIcon />}
                  component="a"
                  href={`http://localhost:3000${selectedStudent.resume_path}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  View Resume
                </Button>
              </Box>
            )}
          </DialogContent>
          <DialogActions>
            <Button onClick={handleShortlist} variant="outlined" startIcon={<CheckCircleIcon />} color="success">
              Shortlist
            </Button>
            <Button onClick={handleReject} variant="outlined" startIcon={<CancelIcon />} color="error">
              Reject
            </Button>
          </DialogActions>
        </Dialog>
      )}
    </Container>
  );
};

export default CourseEnrolmentPage;
