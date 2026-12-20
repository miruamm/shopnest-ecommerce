import { useCallback, useEffect, useState } from 'react';
import { Badge, Box, Card, Tab, Tabs } from '@mui/material';
import AddBoxIcon from '@mui/icons-material/AddBox';
import InventoryIcon from '@mui/icons-material/Inventory';
import MailIcon from '@mui/icons-material/Mail';
import PageHeader from '../../components/PageHeader';
import AddProductTab from './AddProductTab';
import StockTab from './StockTab';
import MessagesTab from './MessagesTab';
import { api } from '../../api';

/** Admin page with the three required tabs. */
export default function AdminPage() {
  const [tab, setTab] = useState(0);
  const [unanswered, setUnanswered] = useState(0);

  const countUnanswered = useCallback(() => {
    api.get('/api/admin/questions?unansweredOnly=true').then((q) => setUnanswered(q.length)).catch(() => {});
  }, []);
  useEffect(countUnanswered, [countUnanswered]);

  return (
    <>
      <PageHeader title="Admin panel" subtitle="Manage products, stock and customer messages" />
      <Card>
        <Tabs value={tab} onChange={(_, v) => setTab(v)} variant="scrollable" allowScrollButtonsMobile
          sx={{ borderBottom: 1, borderColor: 'divider', px: 1 }}>
          <Tab icon={<AddBoxIcon />} iconPosition="start" label="Add product" />
          <Tab icon={<InventoryIcon />} iconPosition="start" label="Stock" />
          <Tab iconPosition="start" label="Messages"
            icon={<Badge badgeContent={unanswered} color="error"><MailIcon /></Badge>} />
        </Tabs>
        <Box sx={{ p: { xs: 2, md: 3 } }}>
          {tab === 0 && <AddProductTab onCreated={() => setTab(1)} />}
          {tab === 1 && <StockTab />}
          {tab === 2 && <MessagesTab onChange={countUnanswered} />}
        </Box>
      </Card>
    </>
  );
}
