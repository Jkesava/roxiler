import React, { useState, useEffect } from 'react';
import {
  Container,
  Typography,
  Box,
  Card,
  CardContent,
  Grid,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Rating,
  CircularProgress,
  Chip
} from '@mui/material';
import { Store as StoreIcon, Star as StarIcon, People as PeopleIcon } from '@mui/icons-material';
import { ownerAPI } from '../../services/api';
import { toast } from 'react-toastify';

const Dashboard = () => {
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboard();
  }, []);

  const fetchDashboard = async () => {
    try {
      const response = await ownerAPI.getDashboard();
      setDashboardData(response.data);
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to load dashboard');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <CircularProgress />
      </Box>
    );
  }

  if (!dashboardData) {
    return (
      <Container maxWidth="lg" sx={{ mt: 4 }}>
        <Typography variant="h5" color="error">
          No store found for your account
        </Typography>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Typography variant="h4" gutterBottom>
        Owner Dashboard
      </Typography>
      <Typography variant="h6" color="text.secondary" gutterBottom>
        {dashboardData.store.name}
      </Typography>

      {/* Stats Cards */}
      <Grid container spacing={3} sx={{ mb: 4, mt: 2 }}>
        <Grid item xs={12} sm={4}>
          <Card sx={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}>
            <CardContent>
              <Box display="flex" alignItems="center" justifyContent="space-between">
                <Box>
                  <Typography color="white" variant="h6">Store Name</Typography>
                  <Typography color="white" variant="body1" noWrap>
                    {dashboardData.store.name}
                  </Typography>
                </Box>
                <StoreIcon sx={{ fontSize: 50, color: 'rgba(255,255,255,0.3)' }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={4}>
          <Card sx={{ background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)' }}>
            <CardContent>
              <Box display="flex" alignItems="center" justifyContent="space-between">
                <Box>
                  <Typography color="white" variant="h6">Average Rating</Typography>
                  <Box display="flex" alignItems="center" gap={1}>
                    <Typography color="white" variant="h3">
                      {dashboardData.avgRating.toFixed(1)}
                    </Typography>
                    <Rating value={dashboardData.avgRating} readOnly size="small" sx={{ color: 'white' }} />
                  </Box>
                </Box>
                <StarIcon sx={{ fontSize: 50, color: 'rgba(255,255,255,0.3)' }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={4}>
          <Card sx={{ background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)' }}>
            <CardContent>
              <Box display="flex" alignItems="center" justifyContent="space-between">
                <Box>
                  <Typography color="white" variant="h6">Total Ratings</Typography>
                  <Typography color="white" variant="h3">
                    {dashboardData.totalRatings}
                  </Typography>
                </Box>
                <PeopleIcon sx={{ fontSize: 50, color: 'rgba(255,255,255,0.3)' }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Raters Table */}
      <Paper sx={{ p: 2 }}>
        <Typography variant="h6" gutterBottom>
          Customer Ratings
        </Typography>

        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Customer Name</TableCell>
                <TableCell>Email</TableCell>
                <TableCell>Rating</TableCell>
                <TableCell>Date</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {dashboardData.raters.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={4} align="center">
                    <Typography variant="body2" color="text.secondary">
                      No ratings yet
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : (
                dashboardData.raters.map((rater) => (
                  <TableRow key={rater.id} hover>
                    <TableCell>{rater.name}</TableCell>
                    <TableCell>{rater.email}</TableCell>
                    <TableCell>
                      <Box display="flex" alignItems="center" gap={1}>
                        <Rating value={rater.rating} readOnly size="small" />
                        <Chip 
                          label={rater.rating} 
                          color="primary" 
                          size="small" 
                        />
                      </Box>
                    </TableCell>
                    <TableCell>
                      {new Date(rater.created_at).toLocaleString()}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>
    </Container>
  );
};

export default Dashboard;
