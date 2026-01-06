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
  Tabs,
  Tab,
  Chip,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import { assignmentService } from '../services/assignmentService';
import { expenditureService } from '../services/expenditureService';
import { assetService } from '../services/assetService';
import { format } from 'date-fns';

function TabPanel(props) {
  const { children, value, index, ...other } = props;
  return (
    <div role="tabpanel" hidden={value !== index} {...other}>
      {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
    </div>
  );
}

export default function Assignments() {
  const queryClient = useQueryClient();
  const [tabValue, setTabValue] = useState(0);
  const [assignmentOpen, setAssignmentOpen] = useState(false);
  const [expenditureOpen, setExpenditureOpen] = useState(false);
  const [assignmentData, setAssignmentData] = useState({
    assetId: '',
    quantity: '',
    assignedToPersonnel: '',
    personnelId: '',
    unit: '',
    notes: '',
    assignmentDate: format(new Date(), 'yyyy-MM-dd'),
  });
  const [expenditureData, setExpenditureData] = useState({
    assetId: '',
    quantity: '',
    reason: '',
    operationId: '',
    notes: '',
  });

  const { data: assignments, isLoading: assignmentsLoading } = useQuery({
    queryKey: ['assignments'],
    queryFn: () => assignmentService.getAll(),
  });

  const { data: expenditures, isLoading: expendituresLoading } = useQuery({
    queryKey: ['expenditures'],
    queryFn: () => expenditureService.getAll(),
  });

  const { data: assets } = useQuery({
    queryKey: ['assets'],
    queryFn: () => assetService.getAll(),
  });

  const createAssignmentMutation = useMutation({
    mutationFn: assignmentService.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['assignments'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard-metrics'] });
      setAssignmentOpen(false);
      setAssignmentData({
        assetId: '',
        quantity: '',
        assignedToPersonnel: '',
        personnelId: '',
        unit: '',
        notes: '',
        assignmentDate: format(new Date(), 'yyyy-MM-dd'),
      });
    },
  });

  const createExpenditureMutation = useMutation({
    mutationFn: expenditureService.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['expenditures'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard-metrics'] });
      queryClient.invalidateQueries({ queryKey: ['assets'] });
      setExpenditureOpen(false);
      setExpenditureData({
        assetId: '',
        quantity: '',
        reason: '',
        operationId: '',
        notes: '',
      });
    },
  });

  const handleAssignmentSubmit = (e) => {
    e.preventDefault();
    createAssignmentMutation.mutate({
      assetId: assignmentData.assetId,
      quantity: parseInt(assignmentData.quantity),
      assignedToPersonnel: assignmentData.assignedToPersonnel,
      personnelId: assignmentData.personnelId || undefined,
      unit: assignmentData.unit || undefined,
      notes: assignmentData.notes || undefined,
      assignmentDate: assignmentData.assignmentDate,
    });
  };

  const handleExpenditureSubmit = (e) => {
    e.preventDefault();
    createExpenditureMutation.mutate({
      assetId: expenditureData.assetId,
      quantity: parseInt(expenditureData.quantity),
      reason: expenditureData.reason || undefined,
      operationId: expenditureData.operationId || undefined,
      notes: expenditureData.notes || undefined,
    });
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3 }}>
        <Typography variant="h4">Assignments & Expenditures</Typography>
      </Box>

      <Paper>
        <Tabs value={tabValue} onChange={(_e, newValue) => setTabValue(newValue)}>
          <Tab label="Assignments" />
          <Tab label="Expenditures" />
        </Tabs>

        <TabPanel value={tabValue} index={0}>
          <Box sx={{ display: 'flex', justifyContent: 'flex-end', mb: 2 }}>
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={() => setAssignmentOpen(true)}
            >
              New Assignment
            </Button>
          </Box>
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Date</TableCell>
                  <TableCell>Asset</TableCell>
                  <TableCell>Assigned To</TableCell>
                  <TableCell>Unit</TableCell>
                  <TableCell align="right">Quantity</TableCell>
                  <TableCell>Status</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {assignmentsLoading ? (
                  <TableRow>
                    <TableCell colSpan={6} align="center">
                      Loading...
                    </TableCell>
                  </TableRow>
                ) : assignments && assignments.length > 0 ? (
                  assignments.map((assignment) => (
                    <TableRow key={assignment.id}>
                      <TableCell>
                        {assignment.assignmentDate
                          ? format(new Date(assignment.assignmentDate), 'MMM dd, yyyy')
                          : 'N/A'}
                      </TableCell>
                      <TableCell>{assignment.asset?.name || 'N/A'}</TableCell>
                      <TableCell>{assignment.assignedToPersonnel}</TableCell>
                      <TableCell>{assignment.unit || 'N/A'}</TableCell>
                      <TableCell align="right">{assignment.quantity}</TableCell>
                      <TableCell>
                        <Chip
                          label={assignment.isActive ? 'Active' : 'Returned'}
                          color={assignment.isActive ? 'success' : 'default'}
                          size="small"
                        />
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={6} align="center">
                      No assignments found
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </TabPanel>

        <TabPanel value={tabValue} index={1}>
          <Box sx={{ display: 'flex', justifyContent: 'flex-end', mb: 2 }}>
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={() => setExpenditureOpen(true)}
            >
              New Expenditure
            </Button>
          </Box>
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Date</TableCell>
                  <TableCell>Asset</TableCell>
                  <TableCell align="right">Quantity</TableCell>
                  <TableCell>Reason</TableCell>
                  <TableCell>Operation ID</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {expendituresLoading ? (
                  <TableRow>
                    <TableCell colSpan={5} align="center">
                      Loading...
                    </TableCell>
                  </TableRow>
                ) : expenditures && expenditures.length > 0 ? (
                  expenditures.map((expenditure) => (
                    <TableRow key={expenditure.id}>
                      <TableCell>
                        {format(new Date(expenditure.expenditureDate), 'MMM dd, yyyy')}
                      </TableCell>
                      <TableCell>{expenditure.asset?.name || 'N/A'}</TableCell>
                      <TableCell align="right">{expenditure.quantity}</TableCell>
                      <TableCell>{expenditure.reason || 'N/A'}</TableCell>
                      <TableCell>{expenditure.operationId || 'N/A'}</TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={5} align="center">
                      No expenditures found
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </TabPanel>
      </Paper>

      {/* Assignment Dialog */}
      <Dialog open={assignmentOpen} onClose={() => setAssignmentOpen(false)} maxWidth="sm" fullWidth>
        <form onSubmit={handleAssignmentSubmit}>
          <DialogTitle>New Assignment</DialogTitle>
          <DialogContent>
            <Grid container spacing={2} sx={{ mt: 1 }}>
              <Grid item xs={12}>
                <TextField
                  select
                  fullWidth
                  label="Asset"
                  required
                  value={assignmentData.assetId}
                  onChange={(e) => setAssignmentData({ ...assignmentData, assetId: e.target.value })}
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
                  label="Assigned To Personnel"
                  required
                  value={assignmentData.assignedToPersonnel}
                  onChange={(e) => setAssignmentData({ ...assignmentData, assignedToPersonnel: e.target.value })}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Personnel ID"
                  value={assignmentData.personnelId}
                  onChange={(e) => setAssignmentData({ ...assignmentData, personnelId: e.target.value })}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Unit"
                  value={assignmentData.unit}
                  onChange={(e) => setAssignmentData({ ...assignmentData, unit: e.target.value })}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Assignment Date"
                  type="date"
                  value={assignmentData.assignmentDate}
                  onChange={(e) => setAssignmentData({ ...assignmentData, assignmentDate: e.target.value })}
                  InputLabelProps={{ shrink: true }}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Quantity"
                  type="number"
                  required
                  value={assignmentData.quantity}
                  onChange={(e) => setAssignmentData({ ...assignmentData, quantity: e.target.value })}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Notes"
                  multiline
                  rows={3}
                  value={assignmentData.notes}
                  onChange={(e) => setAssignmentData({ ...assignmentData, notes: e.target.value })}
                />
              </Grid>
            </Grid>
            {createAssignmentMutation.isError && (
              <Alert severity="error" sx={{ mt: 2 }}>
                {createAssignmentMutation.error instanceof Error
                  ? createAssignmentMutation.error.message
                  : 'Failed to create assignment'}
              </Alert>
            )}
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setAssignmentOpen(false)}>Cancel</Button>
            <Button type="submit" variant="contained" disabled={createAssignmentMutation.isPending}>
              {createAssignmentMutation.isPending ? 'Creating...' : 'Create'}
            </Button>
          </DialogActions>
        </form>
      </Dialog>

      {/* Expenditure Dialog */}
      <Dialog open={expenditureOpen} onClose={() => setExpenditureOpen(false)} maxWidth="sm" fullWidth>
        <form onSubmit={handleExpenditureSubmit}>
          <DialogTitle>New Expenditure</DialogTitle>
          <DialogContent>
            <Grid container spacing={2} sx={{ mt: 1 }}>
              <Grid item xs={12}>
                <TextField
                  select
                  fullWidth
                  label="Asset"
                  required
                  value={expenditureData.assetId}
                  onChange={(e) => setExpenditureData({ ...expenditureData, assetId: e.target.value })}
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
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Quantity"
                  type="number"
                  required
                  value={expenditureData.quantity}
                  onChange={(e) => setExpenditureData({ ...expenditureData, quantity: e.target.value })}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Reason"
                  value={expenditureData.reason}
                  onChange={(e) => setExpenditureData({ ...expenditureData, reason: e.target.value })}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Operation ID"
                  value={expenditureData.operationId}
                  onChange={(e) => setExpenditureData({ ...expenditureData, operationId: e.target.value })}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Notes"
                  multiline
                  rows={3}
                  value={expenditureData.notes}
                  onChange={(e) => setExpenditureData({ ...expenditureData, notes: e.target.value })}
                />
              </Grid>
            </Grid>
            {createExpenditureMutation.isError && (
              <Alert severity="error" sx={{ mt: 2 }}>
                {createExpenditureMutation.error instanceof Error
                  ? createExpenditureMutation.error.message
                  : 'Failed to create expenditure'}
              </Alert>
            )}
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setExpenditureOpen(false)}>Cancel</Button>
            <Button type="submit" variant="contained" disabled={createExpenditureMutation.isPending}>
              {createExpenditureMutation.isPending ? 'Creating...' : 'Create'}
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </Box>
  );
}

