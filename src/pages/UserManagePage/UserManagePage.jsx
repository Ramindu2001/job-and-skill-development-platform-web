import React, { useState, useEffect } from 'react';
import instance from '../../service/AxiosOrder';
import {
  Container, Typography, Box, TextField, Select, MenuItem, InputLabel, FormControl,
  Grid, Card, Avatar, Stack, Button
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';

function UserManagementPage() {
  const [users, setUsers] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('All');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Fetch users
  const fetchUsers = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await instance.get('/auth/get-user');
      setUsers(response.data);
    } catch (err) {
      setError(err.response?.data?.error || err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const filteredUsers = users.filter(user => {
    const matchesSearch = user.name?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filterType === 'All' || user.type === filterType;
    return matchesSearch && matchesFilter;
  });

  // Toggle user active status
  const handleActivityToggle = async (user_id, currentStatus) => {
    try {
      const url = `/auth/${currentStatus ? 'deactivate-user' : 'activate-user'}/${user_id}`;
      await instance.put(url);

      // Update local state
      setUsers(prevUsers =>
        prevUsers.map(user =>
          user.user_id === user_id ? { ...user, active: !currentStatus } : user
        )
      );
    } catch (error) {
      alert('Failed to update user status: ' + (error.response?.data?.error || error.message));
    }
  };

  return (
    <Container sx={{ py: 4 }}>
      {/* Search & Filter */}
      <Box mb={3} p={3} sx={{ backgroundColor: '#fff', borderRadius: 2, boxShadow: 2 }}>
        <Grid container spacing={2} mb={1}>
          <Grid item xs={12} md={8}>
            <TextField
              fullWidth
              placeholder="Search users by name..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              InputProps={{
                startAdornment: <SearchIcon sx={{ mr: 1 }} />
              }}
            />
          </Grid>
          <Grid item xs={12} md={4}>
            <FormControl fullWidth>
              <InputLabel>User Type</InputLabel>
              <Select
                value={filterType}
                label="User Type"
                onChange={(e) => setFilterType(e.target.value)}
              >
                <MenuItem value="All">All Types</MenuItem>
                <MenuItem value="job_seeker">Job Seeker</MenuItem>
                <MenuItem value="employer">Employer</MenuItem>
                <MenuItem value="trainer">Trainer</MenuItem>
                <MenuItem value="admin">Admin</MenuItem>
              </Select>
            </FormControl>
          </Grid>
        </Grid>
        <Typography variant="body2" color="text.secondary">
          Showing {filteredUsers.length} of {users.length} users
        </Typography>
      </Box>

      {/* Loading/Error */}
      {loading && <Typography>Loading users...</Typography>}
      {error && <Typography color="error">{error}</Typography>}

      {/* User Cards */}
      <Grid container spacing={3}>
        {filteredUsers.length === 0 && !loading && !error && (
          <Grid item xs={12}>
            <Box textAlign="center" py={5} bgcolor="#fff" borderRadius={2} boxShadow={2}>
              <Typography variant="h6" color="text.secondary">No users found</Typography>
              <Typography variant="body2" color="text.disabled">Try adjusting your search or filter criteria</Typography>
            </Box>
          </Grid>
        )}

        {filteredUsers.map(user => (
          <Grid item xs={12} sm={6} md={4} key={user.user_id}>
            <Card sx={{ p: 2, borderRadius: 3, boxShadow: 3 }}>
              <Stack direction="row" spacing={2} alignItems="center" mb={2}>
                <Avatar
                  src={
                    user.profilePic
                      ? `http://localhost:3000${user.profilePic}`
                      : 'https://via.placeholder.com/150?text=No+Image'
                  }
                  alt={user.name}
                  sx={{ width: 64, height: 64 }}
                />
                <Box>
                  <Typography variant="subtitle1" fontWeight={600}>{user.name}</Typography>
                  <Typography variant="body2" color="text.secondary">{user.type}</Typography>
                </Box>
              </Stack>

              <Typography variant="body2" sx={{ mb: 0.5 }}>
                <strong>Email:</strong> {user.email}
              </Typography>
              <Typography variant="body2" sx={{ mb: 2 }}>
                <strong>Phone:</strong> {user.phone || '-'}
              </Typography>

              <Stack direction="row" spacing={1}>
                <Button
                  variant="contained"
                  color={user.active ? 'warning' : 'success'}
                  onClick={() => handleActivityToggle(user.user_id, user.active)}
                >
                  {user.active ? 'Deactivate' : 'Activate'}
                </Button>
              </Stack>
            </Card>
          </Grid>
        ))}
      </Grid>
    </Container>
  );
}

export default UserManagementPage;
