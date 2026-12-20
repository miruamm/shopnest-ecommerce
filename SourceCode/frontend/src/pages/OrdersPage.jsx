import { useEffect, useState } from 'react';
import { Link as RouterLink, useLocation } from 'react-router-dom';
import { Accordion, AccordionDetails, AccordionSummary, Alert, Box, Button, Chip, Skeleton, Stack,
         Table, TableBody, TableCell, TableHead, TableRow, Typography } from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import ReceiptLongIcon from '@mui/icons-material/ReceiptLong';
import PageHeader from '../components/PageHeader';
import EmptyState from '../components/EmptyState';
import { api, formatDate, formatPrice } from '../api';

/** Transaction history: every past purchase with date, items and total. */
export default function OrdersPage() {
  const [orders, setOrders] = useState(null);
  const [error, setError] = useState(null);
  const highlight = useLocation().state?.highlight;

  useEffect(() => {
    api.get('/api/orders/my').then(setOrders).catch((e) => setError(e.message));
  }, []);

  const totalSpent = (orders || []).reduce((s, o) => s + Number(o.totalAmount), 0);

  return (
    <>
      <PageHeader title="My orders" subtitle={orders?.length ? `${orders.length} purchase${orders.length === 1 ? '' : 's'} · ${formatPrice(totalSpent)} in total` : 'Your purchase history'} />
      {error && <Alert severity="error">{error}</Alert>}
      {!orders && !error && <Stack spacing={2}>{[1, 2, 3].map((i) => <Skeleton key={i} variant="rounded" height={72} />)}</Stack>}
      {orders?.length === 0 && (
        <EmptyState icon={<ReceiptLongIcon />} title="No orders yet" text="When you buy something it will show up here."
          action={<Button variant="contained" component={RouterLink} to="/">Start shopping</Button>} />
      )}
      {orders?.map((o) => (
        <Accordion key={o.id} defaultExpanded={o.id === highlight} disableGutters
          sx={{ mb: 1.5, border: '1px solid #e3e5ee', borderRadius: '12px !important', '&:before': { display: 'none' },
                ...(o.id === highlight && { borderColor: 'secondary.main' }) }}>
          <AccordionSummary expandIcon={<ExpandMoreIcon />}>
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: { xs: 1, sm: 3 }, alignItems: 'center', width: '100%', pr: 1 }}>
              <Typography sx={{ fontWeight: 700, minWidth: 90 }}>Order #{o.id}</Typography>
              <Typography color="text.secondary" sx={{ minWidth: 170 }}>{formatDate(o.createdAt)}</Typography>
              <Typography color="text.secondary">{o.items.reduce((s, i) => s + i.quantity, 0)} items</Typography>
              <Box sx={{ flexGrow: 1 }} />
              <Chip size="small" color="success" label={o.status} />
              <Typography sx={{ fontWeight: 700, minWidth: 100, textAlign: 'right' }}>{formatPrice(o.totalAmount)}</Typography>
            </Box>
          </AccordionSummary>
          <AccordionDetails>
            <Box sx={{ overflowX: 'auto' }}>
              <Table size="small" aria-label={`Items of order ${o.id}`}>
                <TableHead>
                  <TableRow>
                    <TableCell>Product</TableCell>
                    <TableCell align="right">Unit price</TableCell>
                    <TableCell align="right">Qty</TableCell>
                    <TableCell align="right">Total</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {o.items.map((i) => (
                    <TableRow key={i.productId}>
                      <TableCell><RouterLink to={`/products/${i.productId}`}>{i.productName}</RouterLink></TableCell>
                      <TableCell align="right">{formatPrice(i.unitPrice)}</TableCell>
                      <TableCell align="right">{i.quantity}</TableCell>
                      <TableCell align="right">{formatPrice(i.lineTotal)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Box>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>Shipped to: {o.shippingAddress}</Typography>
          </AccordionDetails>
        </Accordion>
      ))}
    </>
  );
}
