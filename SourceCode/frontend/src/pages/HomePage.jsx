import { useEffect, useMemo, useState } from 'react';
import { Alert, Box, Button, Chip, InputAdornment, MenuItem, Paper, Skeleton, Stack, TextField, Typography } from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import SearchOffIcon from '@mui/icons-material/SearchOff';
import ProductCard from '../components/ProductCard';
import EmptyState from '../components/EmptyState';
import { api } from '../api';

const gridSx = { display: 'grid', gap: 3, gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr', md: 'repeat(3, 1fr)', lg: 'repeat(4, 1fr)' } };

export default function HomePage() {
  const [products, setProducts] = useState(null);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [sort, setSort] = useState('newest');

  const load = () => {
    setError(null);
    api.get('/api/products').then(setProducts).catch((e) => setError(e.message));
  };
  useEffect(load, []);

  const categories = useMemo(() => ['All', ...new Set((products || []).map((p) => p.category))], [products]);

  // Search, filter and sort happen in the browser: instant feedback while typing.
  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = (products || []).filter((p) =>
      (category === 'All' || p.category === category) &&
      (!q || p.name.toLowerCase().includes(q) || (p.description || '').toLowerCase().includes(q)));
    const sorters = {
      newest: (a, b) => b.id - a.id,
      priceAsc: (a, b) => a.price - b.price,
      priceDesc: (a, b) => b.price - a.price,
      name: (a, b) => a.name.localeCompare(b.name),
    };
    return [...list].sort(sorters[sort]);
  }, [products, search, category, sort]);

  return (
    <>
      <Paper sx={{ p: { xs: 3, md: 5 }, mb: 4, color: 'white', borderRadius: 4,
                   background: 'linear-gradient(120deg, #3949ab 0%, #5c6bc0 60%, #00897b 100%)' }}>
        <Typography variant="h4" component="h1">Find something you love</Typography>
        <Typography sx={{ opacity: 0.9, mt: 1, maxWidth: 560 }}>
          Browse the shop, ask the seller a question and track every purchase in one place.
        </Typography>
      </Paper>

      <Stack direction={{ xs: 'column', md: 'row' }} spacing={2} sx={{ mb: 2 }}>
        <TextField
          fullWidth placeholder="Search products..." value={search} onChange={(e) => setSearch(e.target.value)}
          slotProps={{ input: { startAdornment: <InputAdornment position="start"><SearchIcon /></InputAdornment> },
                       htmlInput: { 'aria-label': 'Search products' } }}
        />
        <TextField select label="Sort by" value={sort} onChange={(e) => setSort(e.target.value)} sx={{ minWidth: 200 }}>
          <MenuItem value="newest">Newest</MenuItem>
          <MenuItem value="priceAsc">Price: low to high</MenuItem>
          <MenuItem value="priceDesc">Price: high to low</MenuItem>
          <MenuItem value="name">Name A-Z</MenuItem>
        </TextField>
      </Stack>

      <Stack direction="row" spacing={1} useFlexGap sx={{ mb: 3, flexWrap: 'wrap' }}>
        {categories.map((c) => (
          <Chip key={c} label={c} clickable color={c === category ? 'primary' : 'default'}
            variant={c === category ? 'filled' : 'outlined'} onClick={() => setCategory(c)} />
        ))}
      </Stack>

      {error && (
        <Alert severity="error" action={<Button color="inherit" onClick={load}>Retry</Button>} sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      {!products && !error && (
        <Box sx={gridSx}>
          {Array.from({ length: 8 }).map((_, i) => <Skeleton key={i} variant="rounded" height={330} />)}
        </Box>
      )}

      {products && visible.length === 0 && (
        <EmptyState icon={<SearchOffIcon />} title="No products found" text="Try another search word or category."
          action={<Button onClick={() => { setSearch(''); setCategory('All'); }}>Clear filters</Button>} />
      )}

      {products && visible.length > 0 && (
        <>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            {visible.length} product{visible.length === 1 ? '' : 's'}
          </Typography>
          <Box sx={gridSx}>
            {visible.map((p) => <ProductCard key={p.id} product={p} />)}
          </Box>
        </>
      )}
    </>
  );
}
