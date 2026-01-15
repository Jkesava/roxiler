import React, { useState, useEffect } from 'react';
import {
  Grid,
  Card,
  CardContent,
  Typography,
  Rating,
  Box,
  TextField,
  InputAdornment,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Chip
} from '@mui/material';
import { Search as SearchIcon, LocationOn as LocationIcon } from '@mui/icons-material';
import { userAPI } from '../../services/api';
import { toast } from 'react-toastify';

const StoreList = () => {
  const [stores, setStores] = useState([]);
  const [search, setSearch] = useState('');
  const [selectedStore, setSelectedStore] = useState(null);
  const [ratingValue, setRatingValue] = useState(0);
  const [openDialog, setOpenDialog] = useState(false);

  useEffect(() => {
    fetchStores();
  }, [search]);

  const fetchStores = async () => {
    try {
      const response = await userAPI.getStores({ search });
      setStores(response.data);
    } catch (error) {
      toast.error('Failed to load stores');
    }
  };

  const handleRateClick = (store) => {
    setSelectedStore(store);
    setRatingValue(store.userRating || 0);
    setOpenDialog(true);
  };

  const handleSubmitRating = async () => {
    if (ratingValue === 0) {
      toast.error('Please select a rating');
      return;
    }

    try {
      if (selectedStore.userRating) {
        await userAPI.updateRating(selectedStore.id, ratingValue);
        toast.success('Rating updated successfully');
      } else {
        await userAPI.submitRating({ store_id: selectedStore.id, rating: ratingValue });
        toast.success('Rating submitted successfully');
      }
      setOpenDialog(false);
      fetchStores();
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to submit rating');
    }
  };

  return (
    <Box>
      {/* Search Bar */}
      <TextField
        fullWidth
        placeholder="Search stores by name or address..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        InputProps={{
          startAdornment: (
            <InputAdornment position="start">
              <SearchIcon />
            </InputAdornment>
          )
        }}
        sx={{ mb: 3 }}
      />

      {/* Store Cards */}
      <Grid container spacing={3}>
        {stores.map((store) => (
          <Grid item xs={12} sm={6} md={4} key={store.id}>
            <Card 
              sx={{ 
                height: '100%', 
                display: 'flex', 
                flexDirection: 'column',
                transition: 'transform 0.2s',
                '&:hover': {
                  transform: 'translateY(-4px)',
                  boxShadow: 4
                }
              }}
            >
              <CardContent sx={{ flexGrow: 1 }}>
                <Typography variant="h6" gutterBottom noWrap>
                  {store.name}
                </Typography>

                <Box display="flex" alignItems="center" gap={0.5} mb={1}>
                  <LocationIcon fontSize="small" color="action" />
                  <Typography variant="body2" color="text.secondary" noWrap>
                    {store.address}
                  </Typography>
                </Box>

                <Box display="flex" alignItems="center" gap={1} mb={2}>
                  <Rating value={store.avgRating} precision={0.1} readOnly size="small" />
                  <Typography variant="body2" color="text.secondary">
                    {store.avgRating.toFixed(1)} ({store.totalRatings} ratings)
                  </Typography>
                </Box>

                {store.userRating && (
                  <Chip 
                    label={`Your Rating: ${store.userRating} ⭐`} 
                    color="primary" 
                    size="small" 
                    sx={{ mb: 2 }}
                  />
                )}

                <Button
                  fullWidth
                  variant={store.userRating ? 'outlined' : 'contained'}
                  onClick={() => handleRateClick(store)}
                >
                  {store.userRating ? 'Update Rating' : 'Rate Store'}
                </Button>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {stores.length === 0 && (
        <Box textAlign="center" py={4}>
          <Typography variant="h6" color="text.secondary">
            No stores found
          </Typography>
        </Box>
      )}

      {/* Rating Dialog */}
      <Dialog open={openDialog} onClose={() => setOpenDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>
          Rate {selectedStore?.name}
        </DialogTitle>
        <DialogContent>
          <Box display="flex" flexDirection="column" alignItems="center" py={2}>
            <Typography variant="body1" gutterBottom>
              How would you rate this store?
            </Typography>
            <Rating
              value={ratingValue}
              onChange={(event, newValue) => setRatingValue(newValue)}
              size="large"
              sx={{ mt: 2 }}
            />
            <Typography variant="caption" color="text.secondary" sx={{ mt: 1 }}>
              {ratingValue > 0 ? `${ratingValue} out of 5 stars` : 'Select a rating'}
            </Typography>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenDialog(false)}>Cancel</Button>
          <Button onClick={handleSubmitRating} variant="contained">
            Submit Rating
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default StoreList;

