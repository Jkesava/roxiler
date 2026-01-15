import React from 'react';
import { Container, Typography, Box } from '@mui/material';
import StoreList from './StoreList';

const Dashboard = () => {
  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Typography variant="h4" gutterBottom>
        User Dashboard
      </Typography>
      <Typography variant="body1" color="text.secondary" gutterBottom>
        Browse stores and submit your ratings
      </Typography>

      <Box sx={{ mt: 3 }}>
        <StoreList />
      </Box>
    </Container>
  );
};

export default Dashboard;

