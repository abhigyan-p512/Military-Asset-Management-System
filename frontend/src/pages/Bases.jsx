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
  IconButton,
  Chip,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import PersonAddIcon from '@mui/icons-material/PersonAdd';
import { baseService } from '../services/baseService';
import { userService } from '../services/userService';
import { useAuth } from '../context/AuthContext';

export default function Bases() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [commanderDialogOpen, setCommanderDialogOpen] = useState(false);
  const [selectedBase, setSelectedBase] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    location: '',
    description: '',
  });

  const { data: bases, isLoading } = useQuery({
    queryKey: ['bases'],
    queryFn: () => baseService.getAll(),
  });

  const { data: commanders } = useQuery({
    queryKey: ['commanders'],
    queryFn: () => userService.getCommanders(),
    enabled: commanderDialogOpen,
  });

  const createMutation = useMutation({
    mutationFn: baseService.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['bases'] });
      setOpen(false);
      setFormData({ name: '', location: '', description: '' });
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => baseService.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['bases'] });
      setOpen(false);
      setSelectedBase(null);
      setFormData({ name: '', location: '', description: '' });
    },
  });

  const assignCommanderMutation = useMutation({
    mutationFn: ({ baseId, userId }) => baseService.assignCommander(baseId, userId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['bases'] });
      queryClient.invalidateQueries({ queryKey: ['commanders'] });
      setCommanderDialogOpen(false);
      setSelectedBase(null);
    },
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (selectedBase) {
      updateMutation.mutate({ id: selectedBase.id, data: formData });
    } else {
      createMutation.mutate(formData);
    }
  };

  const handleEdit = (base) => {
    setSelectedBase(base);
    setFormData({
      name: base.name,
      location: base.location,
      description: base.description || '',
    });
    setOpen(true);
  };

  const handleAssignCommander = (base) => {
    setSelectedBase(base);
    setCommanderDialogOpen(true);
  };

  const handleCommanderAssign = (userId) => {
    assignCommanderMutation.mutate({
      baseId: selectedBase.id,
      userId,
    });
  };

  const handleClose = () => {
    setOpen(false);
    setSelectedBase(null);
    setFormData({ name: '', location: '', description: '' });
  };

  const getCommanderName = (base) => {
    const commander = base.users?.find(u => u.role === 'base_commander');
    return commander ? `${commander.firstName} ${commander.lastName}` : 'No commander assigned';
  };

  if (!user || user.role !== 'admin') {
    return (
      <Box>
        <Alert severity="error">You do not have permission to access this page.</Alert>
      </Box>
    );
  }

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3 }}>
        <Typography variant="h4">Bases</Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => {
            setSelectedBase(null);
            setFormData({ name: '', location: '', description: '' });
            setOpen(true);
          }}
        >
          New Base
        </Button>
      </Box>

      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Name</TableCell>
              <TableCell>Location</TableCell>
              <TableCell>Description</TableCell>
              <TableCell>Commander</TableCell>
              <TableCell align="right">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={5} align="center">
                  Loading...
                </TableCell>
              </TableRow>
            ) : bases && bases.length > 0 ? (
              bases.map((base) => (
                <TableRow key={base.id}>
                  <TableCell>{base.name}</TableCell>
                  <TableCell>{base.location}</TableCell>
                  <TableCell>{base.description || 'N/A'}</TableCell>
                  <TableCell>
                    <Chip
                      label={getCommanderName(base)}
                      color={base.users?.find(u => u.role === 'base_commander') ? 'success' : 'default'}
                      size="small"
                    />
                  </TableCell>
                  <TableCell align="right">
                    <IconButton
                      size="small"
                      onClick={() => handleEdit(base)}
                      color="primary"
                    >
                      <EditIcon />
                    </IconButton>
                    <IconButton
                      size="small"
                      onClick={() => handleAssignCommander(base)}
                      color="secondary"
                    >
                      <PersonAddIcon />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={5} align="center">
                  No bases found
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Create/Edit Base Dialog */}
      <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
        <form onSubmit={handleSubmit}>
          <DialogTitle>{selectedBase ? 'Edit Base' : 'New Base'}</DialogTitle>
          <DialogContent>
            <Grid container spacing={2} sx={{ mt: 1 }}>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Name"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Location"
                  required
                  value={formData.location}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Description"
                  multiline
                  rows={3}
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                />
              </Grid>
            </Grid>
            {(createMutation.isError || updateMutation.isError) && (
              <Alert severity="error" sx={{ mt: 2 }}>
                {createMutation.error?.response?.data?.error ||
                  updateMutation.error?.response?.data?.error ||
                  'Failed to save base'}
              </Alert>
            )}
          </DialogContent>
          <DialogActions>
            <Button onClick={handleClose}>Cancel</Button>
            <Button
              type="submit"
              variant="contained"
              disabled={createMutation.isPending || updateMutation.isPending}
            >
              {createMutation.isPending || updateMutation.isPending
                ? 'Saving...'
                : selectedBase
                ? 'Update'
                : 'Create'}
            </Button>
          </DialogActions>
        </form>
      </Dialog>

      {/* Assign Commander Dialog */}
      <Dialog
        open={commanderDialogOpen}
        onClose={() => {
          setCommanderDialogOpen(false);
          setSelectedBase(null);
        }}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Assign Commander to {selectedBase?.name}</DialogTitle>
        <DialogContent>
          {commanders && commanders.length > 0 ? (
            <Box sx={{ mt: 2 }}>
              {commanders.map((commander) => (
                <Box
                  key={commander.id}
                  sx={{
                    p: 2,
                    mb: 1,
                    border: '1px solid #e0e0e0',
                    borderRadius: 1,
                    cursor: 'pointer',
                    '&:hover': { bgcolor: '#f5f5f5' },
                  }}
                  onClick={() => handleCommanderAssign(commander.id)}
                >
                  <Typography variant="subtitle1">
                    {commander.firstName} {commander.lastName}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {commander.email} {commander.base ? `- Currently at ${commander.base.name}` : '- Unassigned'}
                  </Typography>
                </Box>
              ))}
            </Box>
          ) : (
            <Alert severity="info" sx={{ mt: 2 }}>
              No base commanders available. Please create a base commander user first.
            </Alert>
          )}
          {assignCommanderMutation.isError && (
            <Alert severity="error" sx={{ mt: 2 }}>
              {assignCommanderMutation.error?.response?.data?.error ||
                'Failed to assign commander'}
            </Alert>
          )}
        </DialogContent>
        <DialogActions>
          <Button
            onClick={() => {
              setCommanderDialogOpen(false);
              setSelectedBase(null);
            }}
          >
            Close
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

