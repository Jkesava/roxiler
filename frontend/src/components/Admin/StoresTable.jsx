import React, { useState, useEffect } from 'react';
import {
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Box,
  Typography,
  Rating,
  TableSortLabel
} from '@mui/material';
import { adminAPI } from '../../services/api';
import { toast } from 'react-toastify';

const StoresTable = () => {
  const [stores, setStores] = useState([]);
  const [filters, setFilters] = useState({ name: '', email: '', sort: 'avgRating:desc' });

  useEffect(() => {
    fetchStores();
  }, [filters]);

  const fetchStores = async () => {
    try {
      const response = await adminAPI.getStores(filters);
      setStores(response.data);
    } catch (error) {
      toast.error('Failed to load stores');
    }
  };

  const handleFilterChange = (field, value) => {
    setFilters(prev => ({ ...prev, [field]: value }));
  };

  return (
    <Paper sx={{ p: 2 }}>
      <Typography variant="h6" gutterBottom>
        Stores Management
      </Typography>

      {/* Filters */}
      <Box sx={{ display: 'flex', gap: 2, mb: 2, flexWrap: 'wrap' }}>
        <TextField
          label="Search by Name"
          size="small"
          value={filters.name}
          onChange={(e) => handleFilterChange('name', e.target.value)}
          sx={{ minWidth: 200 }}
        />
        <TextField
          label="Search by Email"
          size="small"
          value={filters.email}
          onChange={(e) => handleFilterChange('email', e.target.value)}
          sx={{ minWidth: 200 }}
        />
      </Box>

      {/* Table */}
      <TableContainer>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>
                <TableSortLabel
                  active={filters.sort.startsWith('name')}
                  direction={filters.sort === 'name:asc' ? 'asc' : 'desc'}
                  onClick={() => handleFilterChange('sort', filters.sort === 'name:asc' ? 'name:desc' : 'name:asc')}
                >
                  Name
                </TableSortLabel>
              </TableCell>
              <TableCell>Email</TableCell>
              <TableCell>Address</TableCell>
              <TableCell>
                <TableSortLabel
                  active={filters.sort.startsWith('avgRating')}
                  direction={filters.sort === 'avgRating:asc' ? 'asc' : 'desc'}
                  onClick={() => handleFilterChange('sort', filters.sort === 'avgRating:asc' ? 'avgRating:desc' : 'avgRating:asc')}
                >
                  Average Rating
                </TableSortLabel>
              </TableCell>
              <TableCell>Total Ratings</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {stores.map((store) => (
              <TableRow key={store.id} hover>
                <TableCell>{store.name}</TableCell>
                <TableCell>{store.email}</TableCell>
                <TableCell>{store.address || 'N/A'}</TableCell>
                <TableCell>
                  <Box display="flex" alignItems="center" gap={1}>
                    <Rating value={store.avgRating} precision={0.1} readOnly size="small" />
                    <Typography variant="body2">
                      ({store.avgRating.toFixed(1)})
                    </Typography>
                  </Box>
                </TableCell>
                <TableCell>{store.ratingCount}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </Paper>
  );
};

export default StoresTable;

