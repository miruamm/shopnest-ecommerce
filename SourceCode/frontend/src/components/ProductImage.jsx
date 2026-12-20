import { Box } from '@mui/material';
import HeadphonesIcon from '@mui/icons-material/Headphones';
import MenuBookIcon from '@mui/icons-material/MenuBook';
import ChairIcon from '@mui/icons-material/Chair';
import CheckroomIcon from '@mui/icons-material/Checkroom';
import SportsSoccerIcon from '@mui/icons-material/SportsSoccer';
import ShoppingBagIcon from '@mui/icons-material/ShoppingBag';

const look = {
  Electronics: { Icon: HeadphonesIcon, bg: 'linear-gradient(135deg,#5c6bc0,#3949ab)' },
  Books: { Icon: MenuBookIcon, bg: 'linear-gradient(135deg,#ffb74d,#f57c00)' },
  Home: { Icon: ChairIcon, bg: 'linear-gradient(135deg,#4db6ac,#00897b)' },
  Fashion: { Icon: CheckroomIcon, bg: 'linear-gradient(135deg,#f06292,#c2185b)' },
  Sports: { Icon: SportsSoccerIcon, bg: 'linear-gradient(135deg,#81c784,#388e3c)' },
};

/** Shows the product photo, or a coloured icon by category when there is no photo. */
export default function ProductImage({ product, height = 180 }) {
  const { Icon, bg } = look[product.category] || { Icon: ShoppingBagIcon, bg: 'linear-gradient(135deg,#90a4ae,#546e7a)' };
  if (product.imageUrl) {
    return (
      <Box component="img" src={product.imageUrl} alt={product.name}
        sx={{ width: '100%', height, objectFit: 'cover', display: 'block', bgcolor: '#eceff1' }} />
    );
  }
  return (
    <Box role="img" aria-label={product.name}
      sx={{ height, background: bg, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <Icon sx={{ fontSize: height / 2.6, color: 'rgba(255,255,255,0.92)' }} />
    </Box>
  );
}
