import { Link as RouterLink } from 'react-router-dom';
import { Box, Button, Card, CardActionArea, CardActions, CardContent, Typography } from '@mui/material';
import AddShoppingCartIcon from '@mui/icons-material/AddShoppingCart';
import ProductImage from './ProductImage';
import StockChip from './StockChip';
import { formatPrice } from '../api';
import { useCart } from '../context/CartContext';
import { useNotify } from '../context/NotifyContext';

export default function ProductCard({ product }) {
  const cart = useCart();
  const notify = useNotify();
  const soldOut = product.stock === 0;

  const addToCart = () => {
    if (cart.add(product, 1)) notify(`"${product.name}" added to cart`);
    else notify('You already have all available items in your cart', 'info');
  };

  return (
    <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column', transition: 'box-shadow .2s',
                '&:hover': { boxShadow: 4 } }}>
      <CardActionArea component={RouterLink} to={`/products/${product.id}`} sx={{ flexGrow: 1, alignItems: 'stretch' }}>
        <ProductImage product={product} height={170} />
        <CardContent>
          <Typography variant="overline" color="text.secondary">{product.category}</Typography>
          <Typography variant="h6" component="h2" sx={{ lineHeight: 1.3, mb: 1 }}>{product.name}</Typography>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 1 }}>
            <Typography variant="h6" color="primary">{formatPrice(product.price)}</Typography>
            <StockChip stock={product.stock} />
          </Box>
        </CardContent>
      </CardActionArea>
      <CardActions sx={{ px: 2, pb: 2 }}>
        <Button fullWidth variant="contained" startIcon={<AddShoppingCartIcon />} disabled={soldOut} onClick={addToCart}>
          {soldOut ? 'Sold out' : 'Add to cart'}
        </Button>
      </CardActions>
    </Card>
  );
}
