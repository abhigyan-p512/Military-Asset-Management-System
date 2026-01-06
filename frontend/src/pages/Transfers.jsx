import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Box,
  Typography,
  Paper,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Grid,
  MenuItem,
  Alert,
  Chip,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import { transferService } from '../services/transferService';
import { assetService } from '../services/assetService';
import { baseService } from '../services/baseService';
import { format } from 'date-fns';

export default function Transfers() {
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [formData, setFormData] = useState({
    assetId: '',
    fromBaseId: '',
    toBaseId: '',
    quantity: '',
    notes: '',
  });

  const { data: transfers, isLoading } = useQuery({
    queryKey: ['transfers'],
    queryFn: () => transferService.getAll(),
  });

  const { data: assets } = useQuery({
    queryKey: ['assets'],
    queryFn: () => assetService.getAll(),
  });

  const { data: bases } = useQuery({
    queryKey: ['bases'],
    queryFn: () => baseService.getAll(),
  });

  const createMutation = useMutation({
    mutationFn: transferService.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['transfers'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard-metrics'] });
      setOpen(false);
      setFormData({
        assetId: '',
        fromBaseId: '',
        toBaseId: '',
        quantity: '',
        notes: '',
      });
    },
  });

  const completeMutation = useMutation({
    mutationFn: transferService.complete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['transfers'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard-metrics'] });
      queryClient.invalidateQueries({ queryKey: ['assets'] });
    },
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    createMutation.mutate({
      assetId: formData.assetId,
      fromBaseId: formData.fromBaseId,
      toBaseId: formData.toBaseId,
      quantity: parseInt(formData.quantity),
      notes: formData.notes || undefined,
    });
  };

  const handleComplete = (id) => {
    if (window.confirm('Are you sure you want to complete this transfer?')) {
      completeMutation.mutate(id);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed':
        return 'success';
      case 'pending':
        return 'warning';
      case 'cancelled':
        return 'error';
      default:
        return 'default';
    }
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3 }}>
        <Typography variant="h4">Transfers</Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => setOpen(true)}
        >
          New Transfer
        </Button>
      </Box>

      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Date</TableCell>
              <TableCell>Asset</TableCell>
              <TableCell>From Base</TableCell>
              <TableCell>To Base</TableCell>
              <TableCell align="right">Quantity</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={7} align="center">
                  Loading...
                </TableCell>
              </TableRow>
            ) : transfers && transfers.length > 0 ? (
              transfers.map((transfer) => (
                <TableRow key={transfer.id}>
                  <TableCell>
                    {format(new Date(transfer.transferDate), 'MMM dd, yyyy')}
                  </TableCell>
                  <TableCell>{transfer.asset?.name || 'N/A'}</TableCell>
                  <TableCell>{transfer.fromBase?.name || 'N/A'}</TableCell>
                  <TableCell>{transfer.toBase?.name || 'N/A'}</TableCell>
                  <TableCell align="right">{transfer.quantity}</TableCell>
                  <TableCell>
                    <Chip
                      label={transfer.status}
                      color={getStatusColor(transfer.status)}
                      size="small"
                    />
                  </TableCell>
                  <TableCell>
                    {transfer.status === 'pending' && (
                      <Button
                        size="small"
                        startIcon={<CheckCircleIcon />}
                        onClick={() => handleComplete(transfer.id)}
                        disabled={completeMutation.isPending}
                      >
                        Complete
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={7} align="center">
                  No transfers found
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>

      <Dialog open={open} onClose={() => setOpen(false)} maxWidth="sm" fullWidth>
        <form onSubmit={handleSubmit}>
          <DialogTitle>New Transfer</DialogTitle>
          <DialogContent>
            <Grid container spacing={2} sx={{ mt: 1 }}>
              <Grid item xs={12}>
                <TextField
                  select
                  fullWidth
                  label="Asset"
                  required
                  value={formData.assetId}
                  onChange={(e) => setFormData({ ...formData, assetId: e.target.value })}
                  SelectProps={{
                    MenuProps: {
                      PaperProps: {
                        style: {
                          maxHeight: 300,
                        },
                      },
                      disablePortal: false,
                    },
                  }}
                  helperText={!assets || assets.length === 0 ? 'No assets available. Please create assets first.' : ''}
                >
                  {assets && assets.length > 0 ? (
                    assets.map((asset) => (
                      <MenuItem key={asset.id} value={asset.id}>
                        {asset.name} ({asset.equipmentType}) - Base: {bases?.find(b => b.id === asset.baseId)?.name}
                      </MenuItem>
                    ))
                  ) : (
                    <MenuItem disabled value="">
                      No assets available
                    </MenuItem>
                  )}
                </TextField>
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  select
                  fullWidth
                  label="From Base"
                  required
                  value={formData.fromBaseId}
                  onChange={(e) => setFormData({ ...formData, fromBaseId: e.target.value })}
                >
                  {bases?.map((base) => (
                    <MenuItem key={base.id} value={base.id}>
                      {base.name}
                    </MenuItem>
                  ))}
                </TextField>
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  select
                  fullWidth
                  label="To Base"
                  required
                  value={formData.toBaseId}
                  onChange={(e) => setFormData({ ...formData, toBaseId: e.target.value })}
                >
                  {bases?.map((base) => (
                    <MenuItem key={base.id} value={base.id}>
                      {base.name}
                    </MenuItem>
                  ))}
                </TextField>
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Quantity"
                  type="number"
                  required
                  value={formData.quantity}
                  onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Notes"
                  multiline
                  rows={3}
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                />
              </Grid>
            </Grid>
            {createMutation.isError && (
              <Alert severity="error" sx={{ mt: 2 }}>
                {createMutation.error instanceof Error
                  ? createMutation.error.message
                  : 'Failed to create transfer'}
              </Alert>
            )}
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit" variant="contained" disabled={createMutation.isPending}>
              {createMutation.isPending ? 'Creating...' : 'Create'}
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </Box>
  );
}

