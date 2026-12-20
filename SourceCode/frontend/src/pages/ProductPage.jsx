import { useEffect, useState } from 'react';
import { Link as RouterLink, useParams } from 'react-router-dom';
import { Alert, Box, Breadcrumbs, Button, Card, Divider, IconButton, Link, Paper, Skeleton, Stack, TextField, Typography } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import RemoveIcon from '@mui/icons-material/Remove';
import AddShoppingCartIcon from '@mui/icons-material/AddShoppingCart';
import ProductImage from '../components/ProductImage';
import StockChip from '../components/StockChip';
import QuestionsSection from '../components/QuestionsSection';
import { api, formatPrice } from '../api';
import { useCart } from '../context/CartContext';
import { useNotify } from '../context/NotifyContext';

export default function ProductPage() {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [error, setError] = useState(null);
  const [qty, setQty] = useState(1);
  const cart = useCart();
  const notify = useNotify();

  useEffect(() => {
    setProduct(null);
    setError(null);
    setQty(1);
    api.get(`/api/products/${id}`).then(setProduct).catch((e) => setError(e.message));
  }, [id]);

  if (error) return <Alert severity="error">{error} <Link component={RouterLink} to="/">Back to shop</Link></Alert>;
  if (!product) return <Skeleton variant="rounded" height={360} />;

  const inCart = cart.items.find((i) => i.productId === product.id)?.quantity || 0;
  const canAdd = Math.max(0, product.stock - inCart);

  const add = () => {
    if (cart.add(product, qty)) notify(`${qty} × "${product.name}" added to cart`);
    else notify('No more stock available for this product', 'warning');
    setQty(1);
  };

  return (
    <>
      <Breadcrumbs sx={{ mb: 2 }}>
        <Link component={RouterLink} to="/" underline="hover" color="inherit">Shop</Link>
        <Typography color="text.secondary">{product.category}</Typography>
        <Typography color="text.primary">{product.name}</Typography>
      </Breadcrumbs>

      <Card sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, overflow: 'hidden', mb: 4 }}>
        <ProductImage product={product} height={360} />
        <Box sx={{ p: { xs: 3, md: 4 } }}>
          <Typography variant="overline" color="text.secondary">{product.category}</Typography>
          <Typography variant="h4" component="h1" gutterBottom>{product.name}</Typography>
          <Stack direction="row" spacing={2} sx={{ alignItems: 'center', mb: 2 }}>
            <Typography variant="h5" color="primary">{formatPrice(product.price)}</Typography>
            <StockChip stock={product.stock} size="medium" />
          </Stack>
          <Typography color="text.secondary" sx={{ mb: 3, whiteSpace: 'pre-line' }}>
            {product.description || 'No description.'}
          </Typography>
          <Divider sx={{ mb: 3 }} />

          {product.stock > 0 ? (
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ alignItems: { sm: 'center' } }}>
              <Paper variant="outlined" sx={{ display: 'flex', alignItems: 'center', alignSelf: 'flex-start' }}>
                <IconButton aria-label="Decrease quantity" onClick={() => setQty((q) => Math.max(1, q - 1))} disabled={qty <= 1}><RemoveIcon /></IconButton>
                <TextField value={qty} variant="standard" sx={{ width: 48 }}
                  onChange={(e) => setQty(Math.max(1, Math.min(canAdd || 1, Number(e.target.value.replace(/\D/g, '')) || 1)))}
                  slotProps={{ input: { disableUnderline: true }, htmlInput: { 'aria-label': 'Quantity', style: { textAlign: 'center' }, inputMode: 'numeric' } }} />
                <IconButton aria-label="Increase quantity" onClick={() => setQty((q) => Math.min(canAdd, q + 1))} disabled={qty >= canAdd}><AddIcon /></IconButton>
              </Paper>
              <Button size="large" variant="contained" startIcon={<AddShoppingCartIcon />} onClick={add} disabled={canAdd === 0}>
                {canAdd === 0 ? 'All in your cart' : 'Add to cart'}
              </Button>
            </Stack>
          ) : (
            <Alert severity="info">This product is out of stock. Ask a question below to learn when it is back.</Alert>
          )}
          {inCart > 0 && (
            <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
              You have {inCart} in your <Link component={RouterLink} to="/cart">cart</Link>.
            </Typography>
          )}
        </Box>
      </Card>

      <QuestionsSection productId={product.id} />
    </>
  );
}
