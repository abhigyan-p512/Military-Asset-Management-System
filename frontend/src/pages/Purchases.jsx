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
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import { purchaseService } from '../services/purchaseService';
import { assetService } from '../services/assetService';
import { baseService } from '../services/baseService';
import { useAuth } from '../context/AuthContext';
import { format } from 'date-fns';

export default function Purchases() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [formData, setFormData] = useState({
    assetId: '',
    baseId: user?.baseId || '',
    quantity: '',
    unitPrice: '',
    supplier: '',
    invoiceNumber: '',
  });

  const { data: purchases, isLoading, isError, error } = useQuery({
    queryKey: ['purchases'],
    queryFn: () => purchaseService.getAll(),
    retry: 1,
  });

  const { data: assets, isLoading: assetsLoading, isError: assetsError } = useQuery({
    queryKey: ['assets'],
    queryFn: () => assetService.getAll(),
    retry: 1,
  });

  const { data: bases } = useQuery({
    queryKey: ['bases'],
    queryFn: () => baseService.getAll(),
  });

  const createMutation = useMutation({
    mutationFn: purchaseService.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['purchases'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard-metrics'] });
      setOpen(false);
      setFormData({
        assetId: '',
        baseId: user?.baseId || '',
        quantity: '',
        unitPrice: '',
        supplier: '',
        invoiceNumber: '',
      });
    },
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    const selectedAsset = assets?.find(asset => asset.id === formData.assetId);
    
    // Use provided unitPrice or fall back to asset's unitPrice
    let unitPriceToUse = formData.unitPrice ? parseFloat(formData.unitPrice) : null;
    if (!unitPriceToUse || isNaN(unitPriceToUse)) {
      if (selectedAsset?.unitPrice) {
        unitPriceToUse = parseFloat(selectedAsset.unitPrice);
      } else {
        alert('Please enter a unit price or select an asset with a unit price set.');
        return;
      }
    }
    
    if (unitPriceToUse <= 0) {
      alert('Unit price must be greater than 0.');
      return;
    }
    
    createMutation.mutate({
      assetId: formData.assetId,
      baseId: formData.baseId,
      quantity: parseInt(formData.quantity),
      unitPrice: unitPriceToUse,
      supplier: formData.supplier || undefined,
      invoiceNumber: formData.invoiceNumber || undefined,
    });
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3 }}>
        <Typography variant="h4">Purchases</Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => setOpen(true)}
        >
          New Purchase
        </Button>
      </Box>

      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Date</TableCell>
              <TableCell>Asset</TableCell>
              <TableCell>Base</TableCell>
              <TableCell align="right">Quantity</TableCell>
              <TableCell align="right">Unit Price</TableCell>
              <TableCell align="right">Total Amount</TableCell>
              <TableCell>Supplier</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={7} align="center">
                  Loading...
                </TableCell>
              </TableRow>
            ) : isError ? (
              <TableRow>
                <TableCell colSpan={7} align="center">
                  Error: {error?.response?.data?.error || 
                     (error instanceof Error ? error.message : 'Failed to load purchases')}
                </TableCell>
              </TableRow>
            ) : purchases && purchases.length > 0 ? (
              purchases.map((purchase) => (
                <TableRow key={purchase.id}>
                  <TableCell>
                    {purchase.purchaseDate 
                      ? format(new Date(purchase.purchaseDate), 'MMM dd, yyyy')
                      : 'N/A'}
                  </TableCell>
                  <TableCell>{purchase.asset?.name || 'N/A'}</TableCell>
                  <TableCell>{purchase.base?.name || 'N/A'}</TableCell>
                  <TableCell align="right">{purchase.quantity || 0}</TableCell>
                  <TableCell align="right">
                    ${purchase.unitPrice ? parseFloat(purchase.unitPrice).toFixed(2) : '0.00'}
                  </TableCell>
                  <TableCell align="right">
                    ${purchase.totalAmount ? parseFloat(purchase.totalAmount).toFixed(2) : '0.00'}
                  </TableCell>
                  <TableCell>{purchase.supplier || 'N/A'}</TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={7} align="center">
                  No purchases found
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>

      <Dialog open={open} onClose={() => setOpen(false)} maxWidth="sm" fullWidth>
        <form onSubmit={handleSubmit}>
          <DialogTitle>New Purchase</DialogTitle>
          <DialogContent>
            <Grid container spacing={2} sx={{ mt: 1 }}>
              <Grid item xs={12}>
                <TextField
                  select
                  fullWidth
                  label="Asset"
                  required
                  value={formData.assetId}
                  onChange={(e) => {
                    const selectedAssetId = e.target.value;
                    const selectedAsset = assets?.find(asset => asset.id === selectedAssetId);
                    setFormData({ 
                      ...formData, 
                      assetId: selectedAssetId,
                      // Auto-populate unit price from asset if not already set
                      unitPrice: formData.unitPrice || (selectedAsset?.unitPrice ? parseFloat(selectedAsset.unitPrice).toFixed(2) : '')
                    });
                  }}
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
                  helperText={
                    assetsError 
                      ? 'Error loading assets. Please refresh the page.' 
                      : assetsLoading 
                      ? 'Loading assets...' 
                      : !assets || assets.length === 0 
                      ? 'No assets available. Please create assets first.' 
                      : formData.assetId && assets?.find(a => a.id === formData.assetId)?.unitPrice
                      ? `Unit Price: $${parseFloat(assets.find(a => a.id === formData.assetId).unitPrice).toFixed(2)}`
                      : formData.assetId && !assets?.find(a => a.id === formData.assetId)?.unitPrice
                      ? 'Warning: This asset does not have a unit price set.'
                      : ''
                  }
                  disabled={assetsLoading || assetsError}
                >
                  {assetsLoading ? (
                    <MenuItem disabled value="">
                      Loading...
                    </MenuItem>
                  ) : assetsError ? (
                    <MenuItem disabled value="">
                      Error loading assets
                    </MenuItem>
                  ) : assets && assets.length > 0 ? (
                    assets.map((asset) => (
                      <MenuItem key={asset.id} value={asset.id}>
                        {asset.name} ({asset.equipmentType})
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
                  fullWidth
                  label="Unit Price"
                  type="number"
                  inputProps={{ step: "0.01", min: "0" }}
                  value={formData.unitPrice}
                  onChange={(e) => setFormData({ ...formData, unitPrice: e.target.value })}
                  placeholder={
                    formData.assetId && assets?.find(a => a.id === formData.assetId)?.unitPrice
                      ? `Default: $${parseFloat(assets.find(a => a.id === formData.assetId).unitPrice).toFixed(2)}`
                      : "Enter unit price"
                  }
                  helperText={
                    formData.assetId && assets?.find(a => a.id === formData.assetId)?.unitPrice && !formData.unitPrice
                      ? `Asset default: $${parseFloat(assets.find(a => a.id === formData.assetId).unitPrice).toFixed(2)}`
                      : formData.unitPrice
                      ? `Total: $${(parseFloat(formData.unitPrice || 0) * parseFloat(formData.quantity || 0)).toFixed(2)}`
                      : ''
                  }
                />
              </Grid>
              <Grid item xs={12} sm={6}>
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
                  select
                  fullWidth
                  label="Base"
                  required
                  value={formData.baseId}
                  onChange={(e) => setFormData({ ...formData, baseId: e.target.value })}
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
                  fullWidth
                  label="Supplier"
                  value={formData.supplier}
                  onChange={(e) => setFormData({ ...formData, supplier: e.target.value })}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Invoice Number"
                  value={formData.invoiceNumber}
                  onChange={(e) => setFormData({ ...formData, invoiceNumber: e.target.value })}
                />
              </Grid>
            </Grid>
            {createMutation.isError && (
              <Alert severity="error" sx={{ mt: 2 }}>
                {createMutation.error?.response?.data?.error ||
                  (createMutation.error instanceof Error
                    ? createMutation.error.message
                    : 'Failed to create purchase')}
                {createMutation.error?.response?.data?.details && (
                  <div style={{ fontSize: '0.875rem', marginTop: '4px' }}>
                    {createMutation.error.response.data.details}
                  </div>
                )}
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

