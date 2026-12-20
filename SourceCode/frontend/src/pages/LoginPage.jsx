import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  createUserWithEmailAndPassword, GoogleAuthProvider, sendEmailVerification, sendPasswordResetEmail,
  signInWithEmailAndPassword, signInWithPopup, updateProfile,
} from 'firebase/auth';
import { Alert, Box, Button, Card, Divider, IconButton, InputAdornment, Link, Stack, Tab, Tabs, TextField, Typography } from '@mui/material';
import GoogleIcon from '@mui/icons-material/Google';
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';
import { auth, firebaseReady } from '../firebase';
import { useAuth } from '../context/AuthContext';
import { useNotify } from '../context/NotifyContext';

// Firebase error codes -> sentences a normal user understands.
const messages = {
  'auth/invalid-credential': 'E-mail or password is wrong.',
  'auth/invalid-email': 'Please enter a valid e-mail address.',
  'auth/email-already-in-use': 'An account with this e-mail already exists. Try logging in.',
  'auth/weak-password': 'Password must be at least 6 characters.',
  'auth/too-many-requests': 'Too many attempts. Please wait a minute and try again.',
  'auth/popup-closed-by-user': 'Google sign-in was closed before finishing.',
  'auth/popup-blocked': 'The browser blocked the Google window. Allow pop-ups for this site and try again.',
  'auth/network-request-failed': 'No internet connection.',
  'auth/operation-not-allowed': 'This sign-in method is not enabled in Firebase.',
};
const friendly = (e) => messages[e.code] || e.message;

export default function LoginPage() {
  const { isLoggedIn, firebaseUser, profile, profileError, refresh } = useAuth();
  const navigate = useNavigate();
  const from = useLocation().state?.from || '/';
  const notify = useNotify();
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  // Already logged in with a verified account (or Google) -> continue where the user wanted to go.
  useEffect(() => {
    if (isLoggedIn && profile && firebaseUser?.emailVerified) navigate(from, { replace: true });
  }, [isLoggedIn, profile, firebaseUser, from, navigate]);

  const set = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  const run = async (action) => {
    setBusy(true);
    setError(null);
    try {
      await action();
    } catch (e) {
      setError(friendly(e));
    } finally {
      setBusy(false);
    }
  };

  const submit = (e) => {
    e.preventDefault();
    run(async () => {
      if (mode === 'login') {
        await signInWithEmailAndPassword(auth, form.email, form.password);
      } else {
        const cred = await createUserWithEmailAndPassword(auth, form.email, form.password);
        await updateProfile(cred.user, { displayName: form.name.trim() });
        await sendEmailVerification(cred.user);
        await refresh();
        notify('Account created. Check your inbox to verify your e-mail.');
      }
    });
  };

  const google = () => run(() => signInWithPopup(auth, new GoogleAuthProvider()));
  const reset = () => run(async () => {
    if (!form.email) throw new Error('Type your e-mail first, then click "Forgot password".');
    await sendPasswordResetEmail(auth, form.email);
    notify('Password reset e-mail sent.');
  });

  if (!firebaseReady) {
    return (
      <Alert severity="warning" sx={{ maxWidth: 560, mx: 'auto' }}>
        Firebase is not configured yet. Copy <b>frontend/.env.example</b> to <b>frontend/.env</b>,
        fill in your Firebase web app values and restart <code>npm run dev</code>.
      </Alert>
    );
  }

  // Logged in, but the e-mail is not verified yet.
  if (isLoggedIn && !firebaseUser?.emailVerified) {
    return (
      <Card sx={{ maxWidth: 480, mx: 'auto', p: 4 }}>
        <Typography variant="h5" gutterBottom>Verify your e-mail</Typography>
        <Typography color="text.secondary" sx={{ mb: 3 }}>
          We sent a link to <b>{firebaseUser.email}</b>. Click it, then press the button below.
          You can already shop; admin rights need a verified e-mail.
        </Typography>
        {profileError && <Alert severity="error" sx={{ mb: 2 }}>{profileError}</Alert>}
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1}>
          <Button variant="contained" onClick={() => run(refresh)} disabled={busy}>I have verified</Button>
          <Button onClick={() => run(async () => { await sendEmailVerification(auth.currentUser); notify('E-mail sent again.'); })} disabled={busy}>Send again</Button>
          <Button onClick={() => navigate(from)}>Continue shopping</Button>
        </Stack>
      </Card>
    );
  }

  return (
    <Card sx={{ maxWidth: 440, mx: 'auto', p: { xs: 3, sm: 4 } }}>
      <Typography variant="h5" component="h1" sx={{ textAlign: 'center', mb: 1 }}>Welcome to ShopNest</Typography>
      <Tabs value={mode} onChange={(_, v) => { setMode(v); setError(null); }} variant="fullWidth" sx={{ mb: 3 }}>
        <Tab value="login" label="Log in" />
        <Tab value="register" label="Create account" />
      </Tabs>

      <Box component="form" onSubmit={submit} noValidate={false}>
        <Stack spacing={2}>
          {mode === 'register' && (
            <TextField label="Full name" required value={form.name} onChange={set('name')} autoComplete="name" />
          )}
          <TextField label="E-mail" type="email" required value={form.email} onChange={set('email')} autoComplete="email" />
          <TextField
            label="Password" required type={showPassword ? 'text' : 'password'} value={form.password} onChange={set('password')}
            autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
            helperText={mode === 'register' ? 'At least 6 characters' : ' '}
            slotProps={{ input: { endAdornment: (
              <InputAdornment position="end">
                <IconButton aria-label={showPassword ? 'Hide password' : 'Show password'} onClick={() => setShowPassword((s) => !s)} edge="end">
                  {showPassword ? <VisibilityOff /> : <Visibility />}
                </IconButton>
              </InputAdornment>) } }}
          />
          {error && <Alert severity="error">{error}</Alert>}
          <Button type="submit" variant="contained" size="large" disabled={busy}>
            {busy ? 'Please wait...' : mode === 'login' ? 'Log in' : 'Create account'}
          </Button>
          {mode === 'login' && (
            <Link component="button" type="button" onClick={reset} sx={{ alignSelf: 'center' }}>Forgot password?</Link>
          )}
        </Stack>
      </Box>

      <Divider sx={{ my: 3 }}>or</Divider>
      <Button fullWidth variant="outlined" size="large" startIcon={<GoogleIcon />} onClick={google} disabled={busy}>
        Continue with Google
      </Button>
    </Card>
  );
}
