import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  Grid,
  Paper,
  Typography,
  Box,
  Card,
  CardContent,
  TextField,
  MenuItem,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
} from '@mui/material';
import { dashboardService } from '../services/dashboardService';
import { baseService } from '../services/baseService';
import { useAuth } from '../context/AuthContext';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import TrendingDownIcon from '@mui/icons-material/TrendingDown';

const equipmentTypes = [
  { value: '', label: 'All Types' },
  { value: 'vehicle', label: 'Vehicle' },
  { value: 'weapon', label: 'Weapon' },
  { value: 'ammunition', label: 'Ammunition' },
  { value: 'equipment', label: 'Equipment' },
];

export default function Dashboard() {
  const { user } = useAuth();
  const [baseId, setBaseId] = useState(user?.baseId || '');
  const [equipmentType, setEquipmentType] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [netMovementDialog, setNetMovementDialog] = useState(false);

  const { data: bases } = useQuery({
    queryKey: ['bases'],
    queryFn: () => baseService.getAll(),
  });

  const { data: metrics, isLoading } = useQuery({
    queryKey: ['dashboard-metrics', baseId, equipmentType, startDate, endDate],
    queryFn: () =>
      dashboardService.getMetrics({
        baseId: baseId || undefined,
        equipmentType: equipmentType || undefined,
        startDate: startDate || undefined,
        endDate: endDate || undefined,
      }),
  });

  const metricCards = [
    {
      title: 'Opening Balance',
      value: metrics?.openingBalance || 0,
      color: '#1976d2',
    },
    {
      title: 'Closing Balance',
      value: metrics?.closingBalance || 0,
      color: '#2e7d32',
    },
    {
      title: 'Net Movement',
      value: metrics?.netMovement || 0,
      color: metrics && metrics.netMovement >= 0 ? '#2e7d32' : '#d32f2f',
      clickable: true,
    },
    {
      title: 'Assigned',
      value: metrics?.assigned || 0,
      color: '#ed6c02',
    },
    {
      title: 'Expended',
      value: metrics?.expended || 0,
      color: '#d32f2f',
    },
  ];

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Dashboard
      </Typography>

      <Paper sx={{ p: 2, mb: 3 }}>
        <Grid container spacing={2}>
          <Grid item xs={12} sm={6} md={3}>
            <TextField
              select
              fullWidth
              label="Base"
              value={baseId}
              onChange={(e) => setBaseId(e.target.value)}
              SelectProps={{ native: false }}
            >
              <MenuItem value="">All Bases</MenuItem>
              {bases?.map((base) => (
                <MenuItem key={base.id} value={base.id}>
                  {base.name}
                </MenuItem>
              ))}
            </TextField>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <TextField
              select
              fullWidth
              label="Equipment Type"
              value={equipmentType}
              onChange={(e) => setEquipmentType(e.target.value)}
            >
              {equipmentTypes.map((type) => (
                <MenuItem key={type.value} value={type.value}>
                  {type.label}
                </MenuItem>
              ))}
            </TextField>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <TextField
              fullWidth
              label="Start Date"
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              InputLabelProps={{ shrink: true }}
            />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <TextField
              fullWidth
              label="End Date"
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              InputLabelProps={{ shrink: true }}
            />
          </Grid>
        </Grid>
      </Paper>

      <Grid container spacing={3}>
        {metricCards.map((card) => (
          <Grid item xs={12} sm={6} md={4} key={card.title}>
            <Card
              sx={{
                cursor: card.clickable ? 'pointer' : 'default',
                '&:hover': card.clickable ? { boxShadow: 6 } : {},
              }}
              onClick={() => card.clickable && setNetMovementDialog(true)}
            >
              <CardContent>
                <Typography color="text.secondary" gutterBottom>
                  {card.title}
                </Typography>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Typography variant="h4" sx={{ color: card.color }}>
                    {isLoading ? '...' : card.value.toLocaleString()}
                  </Typography>
                  {card.title === 'Net Movement' && metrics && (
                    <>
                      {metrics.netMovement >= 0 ? (
                        <TrendingUpIcon sx={{ color: '#2e7d32' }} />
                      ) : (
                        <TrendingDownIcon sx={{ color: '#d32f2f' }} />
                      )}
                    </>
                  )}
                </Box>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      <Dialog open={netMovementDialog} onClose={() => setNetMovementDialog(false)} maxWidth="md" fullWidth>
        <DialogTitle>Net Movement Details</DialogTitle>
        <DialogContent>
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Type</TableCell>
                  <TableCell align="right">Quantity</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                <TableRow>
                  <TableCell>Purchases</TableCell>
                  <TableCell align="right">{metrics?.purchases || 0}</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell>Transfers In</TableCell>
                  <TableCell align="right">{metrics?.transfersIn || 0}</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell>Transfers Out</TableCell>
                  <TableCell align="right">{metrics?.transfersOut || 0}</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell><strong>Net Movement</strong></TableCell>
                  <TableCell align="right">
                    <strong>{metrics?.netMovement || 0}</strong>
                  </TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </TableContainer>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setNetMovementDialog(false)}>Close</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

