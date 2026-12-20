import { Link as RouterLink } from 'react-router-dom';
import { Button } from '@mui/material';
import ExploreOffIcon from '@mui/icons-material/ExploreOff';
import EmptyState from '../components/EmptyState';

export default function NotFoundPage() {
  return (
    <EmptyState icon={<ExploreOffIcon />} title="Page not found" text="The page you are looking for does not exist."
      action={<Button variant="contained" component={RouterLink} to="/">Back to shop</Button>} />
  );
}
