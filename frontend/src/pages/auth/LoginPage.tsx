import React, { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  Box,
  Card,
  CardContent,
  TextField,
  Button,
  Typography,
  InputAdornment,
  IconButton,
  Alert,
  CircularProgress,
  Divider,
} from '@mui/material';
import PersonOutlineIcon from '@mui/icons-material/PersonOutline';
import LockOutlinedIcon  from '@mui/icons-material/LockOutlined';
import VisibilityIcon    from '@mui/icons-material/Visibility';
import VisibilityOffIcon from '@mui/icons-material/VisibilityOff';
import TrainIcon         from '@mui/icons-material/Train';
import { useForm, Controller } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { useAuth } from '../../context/AuthContext';
import { CMRL_COLORS } from '../../theme/theme';
import { extractErrorMessage } from '../../utils/errorUtils';

// ── Validation schema ─────────────────────────────────────────
const schema = yup.object({
  username: yup
    .string()
    .required('Username is required')
    .max(50, 'Username must not exceed 50 characters'),
  password: yup
    .string()
    .required('Password is required')
    .min(4, 'Password must be at least 4 characters'),
});

type FormValues = yup.InferType<typeof schema>;

// ── Component ─────────────────────────────────────────────────
const LoginPage: React.FC = () => {
  const { login, isAuthenticated } = useAuth();
  const navigate   = useNavigate();
  const location   = useLocation();
  const from       = (location.state as { from?: { pathname: string } })?.from?.pathname ?? '/dashboard';

  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError]   = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Redirect if already logged in
  useEffect(() => {
    if (isAuthenticated) navigate(from, { replace: true });
  }, [isAuthenticated, navigate, from]);

  const { control, handleSubmit, formState: { errors } } = useForm<FormValues>({
    resolver: yupResolver(schema),
    defaultValues: { username: '', password: '' },
  });

  const onSubmit = async (values: FormValues) => {
    setServerError(null);
    setIsSubmitting(true);
    try {
      await login({ username: values.username, password: values.password });
      navigate(from, { replace: true });
    } catch (err) {
      setServerError(extractErrorMessage(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: `linear-gradient(135deg, ${CMRL_COLORS.sidebarBg} 0%, ${CMRL_COLORS.metroBlue} 60%, #1976D2 100%)`,
        px: 2,
      }}
    >
      <Box sx={{ width: '100%', maxWidth: 440 }}>
        {/* Logo / Branding */}
        <Box textAlign="center" mb={3}>
          <Box
            sx={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: 72,
              height: 72,
              borderRadius: '50%',
              bgcolor: 'rgba(255,255,255,0.15)',
              mb: 2,
            }}
          >
            <TrainIcon sx={{ fontSize: 40, color: 'white' }} />
          </Box>
          <Typography variant="h5" fontWeight={700} color="white" letterSpacing={0.5}>
            CMRL Smart Card
          </Typography>
          <Typography variant="body2" color="rgba(255,255,255,0.7)" mt={0.5}>
            Ticket Office Machine — Operator Portal
          </Typography>
        </Box>

        {/* Login card */}
        <Card elevation={24} sx={{ borderRadius: 3, overflow: 'hidden' }}>
          {/* Card top accent bar */}
          <Box sx={{ height: 4, background: `linear-gradient(90deg, ${CMRL_COLORS.metroGold}, #FFF176)` }} />

          <CardContent sx={{ px: 4, py: 4 }}>
            <Typography variant="h6" fontWeight={600} gutterBottom>
              Operator Sign In
            </Typography>
            <Typography variant="body2" color="text.secondary" mb={3}>
              Enter your credentials to access the system
            </Typography>

            {serverError && (
              <Alert severity="error" sx={{ mb: 2 }} onClose={() => setServerError(null)}>
                {serverError}
              </Alert>
            )}

            <Box
              component="form"
              onSubmit={handleSubmit(onSubmit)}
              noValidate
              aria-label="Login form"
            >
              {/* Username */}
              <Controller
                name="username"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label="Username"
                    fullWidth
                    autoFocus
                    autoComplete="username"
                    margin="normal"
                    error={!!errors.username}
                    helperText={errors.username?.message}
                    disabled={isSubmitting}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <PersonOutlineIcon color="action" />
                        </InputAdornment>
                      ),
                    }}
                    inputProps={{ 'aria-label': 'Username' }}
                  />
                )}
              />

              {/* Password */}
              <Controller
                name="password"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label="Password"
                    type={showPassword ? 'text' : 'password'}
                    fullWidth
                    autoComplete="current-password"
                    margin="normal"
                    error={!!errors.password}
                    helperText={errors.password?.message}
                    disabled={isSubmitting}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <LockOutlinedIcon color="action" />
                        </InputAdornment>
                      ),
                      endAdornment: (
                        <InputAdornment position="end">
                          <IconButton
                            onClick={() => setShowPassword((p) => !p)}
                            edge="end"
                            aria-label={showPassword ? 'Hide password' : 'Show password'}
                            size="small"
                          >
                            {showPassword ? <VisibilityOffIcon /> : <VisibilityIcon />}
                          </IconButton>
                        </InputAdornment>
                      ),
                    }}
                    inputProps={{ 'aria-label': 'Password' }}
                  />
                )}
              />

              <Button
                type="submit"
                fullWidth
                variant="contained"
                size="large"
                disabled={isSubmitting}
                sx={{ mt: 3, mb: 1, py: 1.5, fontSize: '1rem', fontWeight: 600 }}
              >
                {isSubmitting ? (
                  <CircularProgress size={24} color="inherit" />
                ) : (
                  'Sign In'
                )}
              </Button>
            </Box>

            <Divider sx={{ my: 2 }} />

            <Typography variant="caption" color="text.secondary" align="center" display="block">
              For demo: username&nbsp;<strong>operator1</strong> / password&nbsp;<strong>Admin@1234</strong>
            </Typography>
          </CardContent>
        </Card>

        <Typography variant="caption" color="rgba(255,255,255,0.5)" align="center" display="block" mt={3}>
          © {new Date().getFullYear()} Chennai Metro Rail Limited — Demo System
        </Typography>
      </Box>
    </Box>
  );
};

export default LoginPage;
