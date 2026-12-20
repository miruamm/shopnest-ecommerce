import { useEffect, useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import { Alert, Avatar, Box, Button, Card, CardContent, Chip, Stack, TextField, Typography } from '@mui/material';
import QuestionAnswerIcon from '@mui/icons-material/QuestionAnswer';
import StorefrontIcon from '@mui/icons-material/Storefront';
import { api, formatDate } from '../api';
import { useAuth } from '../context/AuthContext';
import { useNotify } from '../context/NotifyContext';

/** Questions about one product: anyone can read them, logged-in users can ask. */
export default function QuestionsSection({ productId }) {
  const { isLoggedIn } = useAuth();
  const notify = useNotify();
  const [questions, setQuestions] = useState(null);
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);
  const [fieldError, setFieldError] = useState('');

  useEffect(() => {
    api.get(`/api/products/${productId}/questions`).then(setQuestions).catch(() => setQuestions([]));
  }, [productId]);

  const ask = async (e) => {
    e.preventDefault();
    setSending(true);
    setFieldError('');
    try {
      const created = await api.post(`/api/products/${productId}/questions`, { question: text });
      setQuestions((prev) => [created, ...(prev || [])]);
      setText('');
      notify('Your question was sent. The seller will answer soon.');
    } catch (err) {
      setFieldError(err.fieldErrors?.question || err.message);
    } finally {
      setSending(false);
    }
  };

  return (
    <Box component="section" aria-labelledby="qa-title">
      <Stack direction="row" spacing={1} sx={{ alignItems: 'center', mb: 2 }}>
        <QuestionAnswerIcon color="primary" />
        <Typography id="qa-title" variant="h5" component="h2">Questions & answers</Typography>
      </Stack>

      {isLoggedIn ? (
        <Card component="form" onSubmit={ask} sx={{ p: 2, mb: 3 }}>
          <TextField fullWidth multiline minRows={2} label="Ask the seller about this product"
            value={text} onChange={(e) => setText(e.target.value)} error={Boolean(fieldError)}
            helperText={fieldError || `${text.length}/1000`} slotProps={{ htmlInput: { maxLength: 1000 } }} />
          <Box sx={{ textAlign: 'right', mt: 1 }}>
            <Button type="submit" variant="contained" disabled={sending || text.trim().length < 5}>
              {sending ? 'Sending...' : 'Send question'}
            </Button>
          </Box>
        </Card>
      ) : (
        <Alert severity="info" sx={{ mb: 3 }}>
          <RouterLink to="/login">Log in</RouterLink> to ask a question about this product.
        </Alert>
      )}

      {questions?.length === 0 && <Typography color="text.secondary">No questions yet. Be the first to ask!</Typography>}

      <Stack spacing={2}>
        {questions?.map((q) => (
          <Card key={q.id}>
            <CardContent>
              <Stack direction="row" spacing={1.5}>
                <Avatar sx={{ width: 32, height: 32, bgcolor: 'primary.light', fontSize: 14 }}>{q.askedBy[0]?.toUpperCase()}</Avatar>
                <Box sx={{ flexGrow: 1 }}>
                  <Typography sx={{ fontWeight: 600 }}>{q.question}</Typography>
                  <Typography variant="caption" color="text.secondary">{q.askedBy} · {formatDate(q.createdAt)}</Typography>
                </Box>
                {!q.answer && <Chip size="small" label="Waiting for answer" />}
              </Stack>
              {q.answer && (
                <Stack direction="row" spacing={1.5} sx={{ mt: 2, ml: { sm: 5 }, p: 1.5, bgcolor: '#eef0fb', borderRadius: 2 }}>
                  <Avatar sx={{ width: 32, height: 32, bgcolor: 'secondary.main' }}><StorefrontIcon fontSize="small" /></Avatar>
                  <Box>
                    <Typography>{q.answer}</Typography>
                    <Typography variant="caption" color="text.secondary">Seller · {formatDate(q.answeredAt)}</Typography>
                  </Box>
                </Stack>
              )}
            </CardContent>
          </Card>
        ))}
      </Stack>
    </Box>
  );
}
