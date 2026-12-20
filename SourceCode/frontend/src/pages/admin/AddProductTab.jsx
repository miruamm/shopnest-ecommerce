import { useState } from 'react';
import { Alert, Box, Button, InputAdornment, MenuItem, Stack, TextField, Typography } from '@mui/material';
import ProductCard from '../../components/ProductCard';
import { api } from '../../api';
import { useNotify } from '../../context/NotifyContext';

const CATEGORIES = ['Electronics', 'Books', 'Home', 'Fashion', 'Sports', 'Other'];
const empty = { name: '', description: '', category: 'Electronics', price: '', stock: '', imageUrl: '' };

export default function AddProductTab({ onCreated }) {
  const [form, setForm] = useState(empty);
  const [errors, setErrors] = useState({});
  const [error, setError] = useState(null);
  const [saving, setSaving] = useState(false);
  const notify = useNotify();

  const set = (field) => (e) => {
    setForm({ ...form, [field]: e.target.value });
    setErrors({ ...errors, [field]: undefined });
  };

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const created = await api.post('/api/admin/products', {
        ...form,
        price: form.price === '' ? null : Number(form.price),
        stock: form.stock === '' ? null : Number(form.stock),
      });
      notify(`"${created.name}" was added to the shop`);
      setForm(empty);
      onCreated?.();
    } catch (err) {
      setErrors(err.fieldErrors || {});
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  // Live preview: the admin sees exactly how the card will look in the shop.
  const preview = { id: 0, ...form, price: Number(form.price) || 0, stock: Number(form.stock) || 0,
                    name: form.name || 'Product name' };

  return (
    <Box sx={{ display: 'grid', gap: 4, gridTemplateColumns: { xs: '1fr', md: '3fr 2fr' } }}>
      <Box component="form" onSubmit={submit}>
        <Stack spacing={2}>
          <TextField label="Product name" required value={form.name} onChange={set('name')}
            error={Boolean(errors.name)} helperText={errors.name} slotProps={{ htmlInput: { maxLength: 150 } }} />
          <TextField label="Description" multiline minRows={3} value={form.description} onChange={set('description')}
            error={Boolean(errors.description)} helperText={errors.description || `${form.description.length}/2000`}
            slotProps={{ htmlInput: { maxLength: 2000 } }} />
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
            <TextField select label="Category" value={form.category} onChange={set('category')} fullWidth
              error={Boolean(errors.category)} helperText={errors.category}>
              {CATEGORIES.map((c) => <MenuItem key={c} value={c}>{c}</MenuItem>)}
            </TextField>
            <TextField label="Price" required type="number" value={form.price} onChange={set('price')} fullWidth
              error={Boolean(errors.price)} helperText={errors.price}
              slotProps={{ input: { startAdornment: <InputAdornment position="start">₺</InputAdornment> },
                           htmlInput: { min: 0.01, step: 0.01 } }} />
            <TextField label="Stock" required type="number" value={form.stock} onChange={set('stock')} fullWidth
              error={Boolean(errors.stock)} helperText={errors.stock} slotProps={{ htmlInput: { min: 0, step: 1 } }} />
          </Stack>
          <TextField label="Image URL (optional)" value={form.imageUrl} onChange={set('imageUrl')}
            error={Boolean(errors.imageUrl)} helperText={errors.imageUrl || 'Leave empty to use a category icon'} />
          {error && <Alert severity="error">{error}</Alert>}
          <Stack direction="row" spacing={1}>
            <Button type="submit" variant="contained" size="large" disabled={saving}>{saving ? 'Saving...' : 'Add product'}</Button>
            <Button onClick={() => { setForm(empty); setErrors({}); setError(null); }}>Clear</Button>
          </Stack>
        </Stack>
      </Box>
      <Box>
        <Typography variant="overline" color="text.secondary">Preview</Typography>
        <Box sx={{ maxWidth: 300, pointerEvents: 'none' }} aria-hidden inert><ProductCard product={preview} /></Box>
      </Box>
    </Box>
  );
}
