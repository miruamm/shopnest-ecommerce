import { Navigate, useLocation } from 'react-router-dom';
import { Box, CircularProgress } from '@mui/material';
import { useAuth } from '../context/AuthContext';

/** Page guard: not logged in -> go to login; adminOnly and not admin -> go home. */
export default function RequireAuth({ children, adminOnly = false }) {
  const { loading, isLoggedIn, isAdmin, profile, profileError } = useAuth();
  const location = useLocation();

  if (loading || (isLoggedIn && !profile && !profileError)) {
    return <Box sx={{ display: 'flex', justifyContent: 'center', py: 10 }}><CircularProgress /></Box>;
  }
  if (!isLoggedIn) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  if (adminOnly && !isAdmin) return <Navigate to="/" replace />;
  return children;
}
