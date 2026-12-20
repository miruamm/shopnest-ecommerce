import { useEffect, useMemo, useState } from 'react';
import { Alert, Box, Button, InputAdornment, Skeleton, Stack, Table, TableBody, TableCell, TableHead, TableRow, TextField, Typography } from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import StockChip from '../../components/StockChip';
import { api, formatPrice } from '../../api';
import { useNotify } from '../../context/NotifyContext';

export default function StockTab() {
  const [products, setProducts] = useState(null);
  const [drafts, setDrafts] = useState({}); // productId -> new stock typed by the admin
  const [search, setSearch] = useState('');
  const [error, setError] = useState(null);
  const notify = useNotify();

  useEffect(() => {
    api.get('/api/products').then(setProducts).catch((e) => setError(e.message));
  }, []);

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    // Lowest stock first: the products that need attention are on top.
    return (products || []).filter((p) => !q || p.name.toLowerCase().includes(q)).sort((a, b) => a.stock - b.stock);
  }, [products, search]);

  const save = async (product) => {
    const value = Number(drafts[product.id]);
    try {
      const updated = await api.patch(`/api/admin/products/${product.id}/stock`, { stock: value });
      setProducts((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
      setDrafts(({ [product.id]: _, ...rest }) => rest);
      notify(`Stock of "${updated.name}" is now ${updated.stock}`);
    } catch (err) {
      notify(err.fieldErrors?.stock || err.message, 'error');
    }
  };

  if (error) return <Alert severity="error">{error}</Alert>;
  if (!products) return <Skeleton variant="rounded" height={300} />;

  return (
    <>
      <TextField size="small" placeholder="Search product..." value={search} onChange={(e) => setSearch(e.target.value)} sx={{ mb: 2, width: { xs: '100%', sm: 320 } }}
        slotProps={{ input: { startAdornment: <InputAdornment position="start"><SearchIcon /></InputAdornment> }, htmlInput: { 'aria-label': 'Search product' } }} />
      <Box sx={{ overflowX: 'auto' }}>
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>Product</TableCell>
              <TableCell>Price</TableCell>
              <TableCell>Status</TableCell>
              <TableCell sx={{ width: 260 }}>New stock</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {visible.map((p) => {
              const draft = drafts[p.id];
              const changed = draft !== undefined && draft !== '' && Number(draft) !== p.stock;
              const invalid = draft !== undefined && (draft === '' || Number(draft) < 0 || !Number.isInteger(Number(draft)));
              return (
                <TableRow key={p.id} hover>
                  <TableCell>
                    <Typography sx={{ fontWeight: 600 }}>{p.name}</Typography>
                    <Typography variant="caption" color="text.secondary">{p.category} · current: {p.stock}</Typography>
                  </TableCell>
                  <TableCell>{formatPrice(p.price)}</TableCell>
                  <TableCell><StockChip stock={p.stock} /></TableCell>
                  <TableCell>
                    <Stack direction="row" spacing={1} component="form" onSubmit={(e) => { e.preventDefault(); if (changed && !invalid) save(p); }}>
                      <TextField size="small" type="number" value={draft ?? p.stock} error={invalid} sx={{ width: 110 }}
                        onChange={(e) => setDrafts({ ...drafts, [p.id]: e.target.value })}
                        slotProps={{ htmlInput: { min: 0, step: 1, 'aria-label': `New stock for ${p.name}` } }} />
                      <Button type="submit" variant="contained" disabled={!changed || invalid}>Save</Button>
                    </Stack>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </Box>
    </>
  );
}
