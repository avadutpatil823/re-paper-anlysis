import { Alert, Button, TextField } from '@mui/material';
import { useMutation } from '@tanstack/react-query';
import { Link, useNavigate } from 'react-router-dom';
import { login } from '../../services/authApi.js';
import { AuthShell } from './AuthShell.jsx';

export function LoginPage() {
  const navigate = useNavigate();
  const mutation = useMutation({
    mutationFn: login,
    onSuccess: () => navigate('/'),
  });

  function submit(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    mutation.mutate({
      email: form.get('email'),
      password: form.get('password'),
    });
  }

  return (
    <AuthShell title="Welcome back" subtitle="Sign in to continue your local research workspace.">
      <form className="space-y-4" onSubmit={submit}>
        {mutation.isError && <Alert severity="error">Login failed. Check your backend and credentials.</Alert>}
        <TextField name="email" label="Email" type="email" fullWidth required />
        <TextField name="password" label="Password" type="password" fullWidth required />
        <Button type="submit" variant="contained" fullWidth size="large" disabled={mutation.isPending}>
          {mutation.isPending ? 'Signing in...' : 'Login'}
        </Button>
        <p className="text-center text-sm text-slate-500 dark:text-slate-400">
          No account? <Link className="font-semibold text-teal-700 dark:text-teal-300" to="/register">Register</Link>
        </p>
      </form>
    </AuthShell>
  );
}

