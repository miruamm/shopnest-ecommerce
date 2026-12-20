import { Chip } from '@mui/material';

/** Colour tells the stock at a glance: red = none, orange = few, green = fine. */
export default function StockChip({ stock, size = 'small' }) {
  if (stock === 0) return <Chip size={size} color="error" label="Out of stock" />;
  if (stock <= 5) return <Chip size={size} color="warning" label={`Only ${stock} left`} />;
  return <Chip size={size} color="success" variant="outlined" label="In stock" />;
}
