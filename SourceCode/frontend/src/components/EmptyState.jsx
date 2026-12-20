import { Box, Paper, Typography } from '@mui/material';

/** Friendly message instead of an empty page, with a button that tells what to do next. */
export default function EmptyState({ icon, title, text, action }) {
  return (
    <Paper variant="outlined" sx={{ p: 6, textAlign: 'center', bgcolor: 'background.paper' }}>
      <Box sx={{ color: 'text.disabled', '& svg': { fontSize: 56 } }}>{icon}</Box>
      <Typography variant="h6" sx={{ mt: 1 }}>{title}</Typography>
      {text && <Typography color="text.secondary" sx={{ mb: 2 }}>{text}</Typography>}
      {action}
    </Paper>
  );
}
