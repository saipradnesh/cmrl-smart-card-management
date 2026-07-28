import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { Box, CircularProgress } from '@mui/material';
import { useAuth } from '../../context/AuthContext';
import type { OperatorRole } from '../../types';

interface ProtectedRouteProps {
  children: React.ReactNode;
  /** If provided, only operators with one of these roles can access the route. */
  allowedRoles?: OperatorRole[];
}

/**
 * Wraps a route so only authenticated operators can access it.
 *
 * - Unauthenticated users → redirected to /login (with `from` state preserved).
 * - Authenticated users without the required role → redirected to /unauthorized.
 * - While rehydrating auth state from storage → shows a centered spinner.
 */
const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children, allowedRoles }) => {
  const { isAuthenticated, isLoading, operator } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return (
      <Box
        display="flex"
        justifyContent="center"
        alignItems="center"
        minHeight="100vh"
        bgcolor="background.default"
      >
        <CircularProgress size={48} />
      </Box>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (allowedRoles && operator && !allowedRoles.includes(operator.role)) {
    return <Navigate to="/unauthorized" replace />;
  }

  return <>{children}</>;
};

export default ProtectedRoute;
