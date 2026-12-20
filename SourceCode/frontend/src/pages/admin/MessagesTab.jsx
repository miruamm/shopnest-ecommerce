import { useCallback, useEffect, useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import { Alert, Box, Button, Card, CardContent, Chip, Skeleton, Stack, TextField, ToggleButton, ToggleButtonGroup, Typography } from '@mui/material';
import MarkEmailReadIcon from '@mui/icons-material/MarkEmailRead';
import EmptyState from '../../components/EmptyState';
import { api, formatDate } from '../../api';
import { useNotify } from '../../context/NotifyContext';

/** Customer questions about products. The admin writes an answer that appears on the product page. */
export default function MessagesTab({ onChange }) {
  const [filter, setFilter] = useState('unanswered');
  const [questions, setQuestions] = useState(null);
  const [answers, setAnswers] = useState({});
  const [error, setError] = useState(null);
  const notify = useNotify();

  const load = useCallback(() => {
    setQuestions(null);
    api.get(`/api/admin/questions?unansweredOnly=${filter === 'unanswered'}`)
      .then(setQuestions).catch((e) => setError(e.message));
  }, [filter]);
  useEffect(load, [load]);

  const reply = async (q) => {
    try {
      const updated = await api.put(`/api/admin/questions/${q.id}/answer`, { answer: answers[q.id] });
      notify('Answer published on the product page');
      setAnswers(({ [q.id]: _, ...rest }) => rest);
      setQuestions((prev) => filter === 'unanswered' ? prev.filter((x) => x.id !== q.id) : prev.map((x) => (x.id === q.id ? updated : x)));
      onChange?.();
    } catch (err) {
      notify(err.fieldErrors?.answer || err.message, 'error');
    }
  };

  return (
    <>
      <ToggleButtonGroup exclusive size="small" value={filter} onChange={(_, v) => v && setFilter(v)} sx={{ mb: 2 }}>
        <ToggleButton value="unanswered">Waiting for answer</ToggleButton>
        <ToggleButton value="all">All messages</ToggleButton>
      </ToggleButtonGroup>

      {error && <Alert severity="error">{error}</Alert>}
      {!questions && !error && <Skeleton variant="rounded" height={160} />}
      {questions?.length === 0 && (
        <EmptyState icon={<MarkEmailReadIcon />} title="All caught up" text="There are no messages waiting for an answer." />
      )}

      <Stack spacing={2}>
        {questions?.map((q) => (
          <Card key={q.id}>
            <CardContent>
              <Stack direction="row" spacing={1} sx={{ alignItems: 'center', mb: 1, flexWrap: 'wrap' }} useFlexGap>
                <Chip size="small" label={q.productName} component={RouterLink} to={`/products/${q.productId}`} clickable />
                <Typography variant="caption" color="text.secondary">from {q.askedBy} · {formatDate(q.createdAt)}</Typography>
                <Box sx={{ flexGrow: 1 }} />
                <Chip size="small" color={q.answer ? 'success' : 'warning'} label={q.answer ? 'Answered' : 'New'} />
              </Stack>
              <Typography sx={{ fontWeight: 600, mb: 2 }}>{q.question}</Typography>
              {q.answer && (
                <Alert icon={false} severity="success" sx={{ mb: 2 }}>
                  {q.answer}
                  <Typography variant="caption" sx={{ display: 'block' }}>answered {formatDate(q.answeredAt)}</Typography>
                </Alert>
              )}
              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1} component="form"
                onSubmit={(e) => { e.preventDefault(); reply(q); }}>
                <TextField fullWidth size="small" multiline maxRows={4}
                  label={q.answer ? 'Edit answer' : 'Write an answer'} value={answers[q.id] ?? ''}
                  onChange={(e) => setAnswers({ ...answers, [q.id]: e.target.value })}
                  slotProps={{ htmlInput: { maxLength: 2000 } }} />
                <Button type="submit" variant="contained" disabled={!answers[q.id]?.trim()}>
                  {q.answer ? 'Update' : 'Send answer'}
                </Button>
              </Stack>
            </CardContent>
          </Card>
        ))}
      </Stack>
    </>
  );
}
