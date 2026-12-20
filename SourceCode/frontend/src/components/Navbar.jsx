import { Link as RouterLink, NavLink, useNavigate } from 'react-router-dom';
import { AppBar, Badge, Box, Button, Container, IconButton, Toolbar, Tooltip, Typography } from '@mui/material';
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart';
import StorefrontIcon from '@mui/icons-material/Storefront';
import ReceiptLongIcon from '@mui/icons-material/ReceiptLong';
import AdminPanelSettingsIcon from '@mui/icons-material/AdminPanelSettings';
import LogoutIcon from '@mui/icons-material/Logout';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

const navSx = { color: 'text.primary', '&.active': { color: 'primary.main', bgcolor: 'action.selected' } };

export default function Navbar() {
  const { isLoggedIn, isAdmin, firebaseUser, logout, loading } = useAuth();
  const { count } = useCart();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <AppBar position="sticky" color="inherit" elevation={0} sx={{ borderBottom: '1px solid #e3e5ee' }}>
      <Container maxWidth="lg">
        <Toolbar disableGutters sx={{ gap: 1 }}>
          <StorefrontIcon color="primary" />
          <Typography variant="h6" component={RouterLink} to="/"
            sx={{ color: 'primary.main', textDecoration: 'none', fontWeight: 800, mr: 2 }}>
            ShopNest
          </Typography>
          <Box sx={{ flexGrow: 1 }} />

          {isLoggedIn && (
            <Button component={NavLink} to="/orders" startIcon={<ReceiptLongIcon />} sx={navSx}>
              <Box component="span" sx={{ display: { xs: 'none', sm: 'inline' } }}>My orders</Box>
            </Button>
          )}
          {isAdmin && (
            <Button component={NavLink} to="/admin" startIcon={<AdminPanelSettingsIcon />} sx={navSx}>
              <Box component="span" sx={{ display: { xs: 'none', sm: 'inline' } }}>Admin</Box>
            </Button>
          )}
          <Tooltip title="Cart">
            <IconButton component={RouterLink} to="/cart" aria-label={`Cart, ${count} items`} color="primary">
              <Badge badgeContent={count} invisible={count === 0} color="secondary"><ShoppingCartIcon /></Badge>
            </IconButton>
          </Tooltip>
          {isLoggedIn ? (
            <Tooltip title={`Log out ${firebaseUser?.email || ''}`}>
              <IconButton onClick={handleLogout} aria-label="Log out"><LogoutIcon /></IconButton>
            </Tooltip>
          ) : loading ? null : (
            <Button variant="contained" component={RouterLink} to="/login">Log in</Button>
          )}
        </Toolbar>
      </Container>
    </AppBar>
  );
}
