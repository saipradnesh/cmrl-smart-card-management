import React, { useEffect, useState } from 'react';
import {
  Box, Typography, Card, CardContent, Grid, Chip, CircularProgress,
  Alert, Divider, TextField, InputAdornment, Paper,
} from '@mui/material';
import TrainIcon      from '@mui/icons-material/Train';
import SearchIcon     from '@mui/icons-material/Search';
import SwapCallsIcon  from '@mui/icons-material/SwapCalls';
import axiosInstance  from '../../api/axiosInstance';
import { extractErrorMessage } from '../../utils/errorUtils';
import type { ApiResponse, MetroLine, StationResponse } from '../../types';

const LINE_CONFIG: Record<MetroLine, { label: string; color: string }> = {
  BLUE_LINE:  { label: 'Blue Line — Washermenpet ↔ Airport', color: '#1565C0' },
  GREEN_LINE: { label: 'Green Line — Wimco Nagar ↔ St. Thomas Mount', color: '#2E7D32' },
};

const StationsPage: React.FC = () => {
  const [stations,  setStations]  = useState<StationResponse[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error,     setError]     = useState<string | null>(null);
  const [search,    setSearch]    = useState('');

  useEffect(() => {
    (async () => {
      setIsLoading(true);
      try {
        const { data } = await axiosInstance.get<ApiResponse<StationResponse[]>>('/v1/stations');
        setStations(data.data);
      } catch (err) {
        setError(extractErrorMessage(err));
      } finally { setIsLoading(false); }
    })();
  }, []);

  const filtered = stations.filter(s =>
    !search ||
    s.stationName.toLowerCase().includes(search.toLowerCase()) ||
    s.stationCode.toLowerCase().includes(search.toLowerCase()) ||
    (s.stationNameTamil ?? '').includes(search)
  );

  const byLine = (line: MetroLine) => filtered.filter(s => s.line === line)
    .sort((a, b) => a.sequenceNumber - b.sequenceNumber);

  return (
    <Box>
      <Box mb={3}>
        <Typography variant="h4" fontWeight={700}>Stations</Typography>
        <Typography variant="body2" color="text.secondary">
          {stations.length} stations across {Object.keys(LINE_CONFIG).length} lines
        </Typography>
      </Box>

      <Card sx={{ mb: 3 }}>
        <CardContent sx={{ py: 2 }}>
          <TextField label="Search by station name or code"
            value={search} onChange={e => setSearch(e.target.value)}
            fullWidth size="small"
            InputProps={{ startAdornment: (<InputAdornment position="start"><SearchIcon color="action" /></InputAdornment>) }}
          />
        </CardContent>
      </Card>

      {error && <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError(null)}>{error}</Alert>}
      {isLoading && <Box display="flex" justifyContent="center" py={6}><CircularProgress /></Box>}

      {!isLoading && (['BLUE_LINE', 'GREEN_LINE'] as MetroLine[]).map(line => {
        const lineStations = byLine(line);
        const cfg = LINE_CONFIG[line];
        return (
          <Card key={line} sx={{ mb: 3 }}>
            <Box sx={{ height: 4, background: cfg.color }} />
            <CardContent>
              <Box display="flex" alignItems="center" gap={1.5} mb={2}>
                <TrainIcon sx={{ color: cfg.color }} />
                <Typography variant="h6" fontWeight={700} color={cfg.color}>
                  {cfg.label}
                </Typography>
                <Chip label={`${lineStations.length} stations`} size="small"
                  sx={{ bgcolor: cfg.color, color: 'white', ml: 'auto' }} />
              </Box>
              <Divider sx={{ mb: 2 }} />
              <Grid container spacing={1.5}>
                {lineStations.map(station => (
                  <Grid item xs={12} sm={6} md={4} lg={3} key={station.id}>
                    <Paper
                      variant="outlined"
                      sx={{
                        p: 1.5, borderRadius: 2,
                        borderColor: station.isInterchange ? cfg.color : undefined,
                        borderWidth: station.isInterchange ? 2 : 1,
                        position: 'relative',
                      }}
                    >
                      {station.isInterchange && (
                        <Box position="absolute" top={6} right={8}>
                          <SwapCallsIcon sx={{ fontSize: 16, color: cfg.color }} />
                        </Box>
                      )}
                      <Box display="flex" alignItems="center" gap={1} mb={0.5}>
                        <Chip label={station.stationCode} size="small"
                          sx={{ bgcolor: cfg.color, color: 'white', fontSize: '0.65rem', height: 18 }} />
                        {station.zone && (
                          <Typography variant="caption" color="text.secondary">Zone {station.zone}</Typography>
                        )}
                      </Box>
                      <Typography variant="body2" fontWeight={600}>{station.stationName}</Typography>
                      {station.stationNameTamil && (
                        <Typography variant="caption" color="text.secondary" display="block">
                          {station.stationNameTamil}
                        </Typography>
                      )}
                    </Paper>
                  </Grid>
                ))}
                {lineStations.length === 0 && (
                  <Grid item xs={12}>
                    <Typography color="text.secondary" textAlign="center" py={2}>
                      No stations match your search
                    </Typography>
                  </Grid>
                )}
              </Grid>
            </CardContent>
          </Card>
        );
      })}
    </Box>
  );
};

export default StationsPage;
