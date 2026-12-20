import { useState } from 'react';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import { Alert, Box, Button, Card, Divider, IconButton, MenuItem, Stack, TextField, Typography } from '@mui/material';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutlined';
import RemoveShoppingCartIcon from '@mui/icons-material/RemoveShoppingCart';
import LockIcon from '@mui/icons-material/Lock';
import ProductImage from '../components/ProductImage';
import PageHeader from '../components/PageHeader';
import EmptyState from '../components/EmptyState';
import { api, formatPrice } from '../api';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useNotify } from '../context/NotifyContext';

export default function CartPage() {
  const cart = useCart();
  const { isLoggedIn } = useAuth();
  const notify = useNotify();
  const navigate = useNavigate();
  const [address, setAddress] = useState('');
  const [error, setError] = useState(null);
  const [placing, setPlacing] = useState(false);

  if (cart.items.length === 0) {
    return (
      <>
        <PageHeader title="Your cart" />
        <EmptyState icon={<RemoveShoppingCartIcon />} title="Your cart is empty" text="Add some products and they will appear here."
          action={<Button variant="contained" component={RouterLink} to="/">Go shopping</Button>} />
      </>
    );
  }

  const checkout = async (e) => {
    e.preventDefault();
    setPlacing(true);
    setError(null);
    try {
      const order = await api.post('/api/orders', {
        shippingAddress: address,
        items: cart.items.map((i) => ({ productId: i.productId, quantity: i.quantity })),
      });
      cart.clear();
      notify(`Thank you! Order #${order.id} was placed.`);
      navigate('/orders', { state: { highlight: order.id } });
    } catch (err) {
      setError(err.message);
    } finally {
      setPlacing(false);
    }
  };

  return (
    <>
      <PageHeader title="Your cart" subtitle={`${cart.count} item${cart.count === 1 ? '' : 's'}`} />
      <Box sx={{ display: 'grid', gap: 3, gridTemplateColumns: { xs: '1fr', md: '2fr 1fr' }, alignItems: 'start' }}>
        <Card>
          {cart.items.map((item, index) => (
            <Box key={item.productId}>
              {index > 0 && <Divider />}
              <Stack direction="row" spacing={2} sx={{ p: 2, alignItems: 'center' }}>
                <Box sx={{ width: 72, flexShrink: 0, borderRadius: 2, overflow: 'hidden' }}>
                  <ProductImage product={{ ...item, name: item.name }} height={72} />
                </Box>
                <Box sx={{ flexGrow: 1, minWidth: 0 }}>
                  <Typography component={RouterLink} to={`/products/${item.productId}`} noWrap
                    sx={{ fontWeight: 600, color: 'text.primary', textDecoration: 'none', display: 'block' }}>
                    {item.name}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">{formatPrice(item.price)} each</Typography>
                </Box>
                <TextField select size="small" label="Qty" value={item.quantity} sx={{ width: 80 }}
                  onChange={(e) => cart.setQuantity(item.productId, Number(e.target.value))}>
                  {Array.from({ length: Math.min(item.stock, 20) }, (_, i) => i + 1).map((n) => (
                    <MenuItem key={n} value={n}>{n}</MenuItem>
                  ))}
                </TextField>
                <Typography sx={{ width: 110, textAlign: 'right', fontWeight: 600, display: { xs: 'none', sm: 'block' } }}>
                  {formatPrice(item.price * item.quantity)}
                </Typography>
                <IconButton aria-label={`Remove ${item.name}`} onClick={() => cart.remove(item.productId)}>
                  <DeleteOutlineIcon />
                </IconButton>
              </Stack>
            </Box>
          ))}
        </Card>

        <Card component="form" onSubmit={checkout} sx={{ p: 3, position: { md: 'sticky' }, top: { md: 88 } }}>
          <Typography variant="h6" gutterBottom>Order summary</Typography>
          <Stack direction="row" sx={{ justifyContent: 'space-between', mb: 1 }}>
            <Typography color="text.secondary">Subtotal</Typography><Typography>{formatPrice(cart.total)}</Typography>
          </Stack>
          <Stack direction="row" sx={{ justifyContent: 'space-between', mb: 2 }}>
            <Typography color="text.secondary">Shipping</Typography><Typography color="success.main">Free</Typography>
          </Stack>
          <Divider sx={{ mb: 2 }} />
          <Stack direction="row" sx={{ justifyContent: 'space-between', mb: 3 }}>
            <Typography variant="h6">Total</Typography><Typography variant="h6" color="primary">{formatPrice(cart.total)}</Typography>
          </Stack>

          {isLoggedIn ? (
            <>
              <TextField fullWidth required multiline minRows={2} label="Shipping address" value={address}
                onChange={(e) => setAddress(e.target.value)} slotProps={{ htmlInput: { maxLength: 300 } }} sx={{ mb: 2 }} />
              {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
              <Button fullWidth size="large" type="submit" variant="contained" startIcon={<LockIcon />}
                disabled={placing || !address.trim()}>
                {placing ? 'Placing order...' : 'Place order'}
              </Button>
            </>
          ) : (
            <Button fullWidth size="large" variant="contained" component={RouterLink} to="/login" state={{ from: '/cart' }}>
              Log in to checkout
            </Button>
          )}
        </Card>
      </Box>
    </>
  );
}
