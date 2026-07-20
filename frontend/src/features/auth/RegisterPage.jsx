import { Alert, Button, IconButton, InputAdornment, TextField } from '@mui/material';
import { useMutation } from '@tanstack/react-query';
import { ArrowRight, Eye, EyeOff, Lock, Mail, Phone, ShieldCheck, User } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { register } from '../../services/authApi.js';
import { AuthShell } from './AuthShell.jsx';

export function RegisterPage() {
  const navigate = useNavigate();
  const [validationError, setValidationError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const mutation = useMutation({
    mutationFn: register,
    onSuccess: () => navigate('/'),
  });

  function submit(event) {
    event.preventDefault();
    setValidationError('');

    const form = new FormData(event.currentTarget);
    const fullName = form.get('fullName');
    const email = form.get('email');
    const phone = form.get('phone');
    const password = form.get('password');
    const confirmPassword = form.get('confirmPassword');

    if (password !== confirmPassword) {
      setValidationError('Passwords do not match. Please re-enter identical passwords.');
      return;
    }

    mutation.mutate({
      fullName,
      email,
      phone,
      password,
    });
  }

  return (
    <AuthShell title="Create Account" subtitle="Register a new academic user for paper analysis.">
      <form className="space-y-4" onSubmit={submit}>
        {validationError && (
          <Alert severity="error" sx={{ borderRadius: '10px' }}>
            {validationError}
          </Alert>
        )}
        {mutation.isError && (
          <Alert severity="error" sx={{ borderRadius: '10px' }}>
            Registration failed. Please verify your details or backend server status.
          </Alert>
        )}

        {/* Full Name Input */}
        <TextField
          name="fullName"
          label="Full Name"
          fullWidth
          required
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <User size={18} className="text-indigo-600 dark:text-indigo-400" />
              </InputAdornment>
            ),
          }}
          sx={{ '& .MuiOutlinedInput-root': { borderRadius: '12px' } }}
        />

        {/* Email Address Input */}
        <TextField
          name="email"
          label="Email Address"
          type="email"
          fullWidth
          required
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <Mail size={18} className="text-indigo-600 dark:text-indigo-400" />
              </InputAdornment>
            ),
          }}
          sx={{ '& .MuiOutlinedInput-root': { borderRadius: '12px' } }}
        />

        {/* Phone Number Input (Optional) */}
        <TextField
          name="phone"
          label="Phone Number (Optional)"
          type="tel"
          fullWidth
          placeholder="e.g. +1 555-0199"
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <Phone size={18} className="text-indigo-600 dark:text-indigo-400" />
              </InputAdornment>
            ),
          }}
          sx={{ '& .MuiOutlinedInput-root': { borderRadius: '12px' } }}
        />

        {/* Password Input */}
        <TextField
          name="password"
          label="Password"
          type={showPassword ? 'text' : 'password'}
          fullWidth
          required
          inputProps={{ minLength: 8 }}
          helperText="Must be at least 8 characters"
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <Lock size={18} className="text-indigo-600 dark:text-indigo-400" />
              </InputAdornment>
            ),
            endAdornment: (
              <InputAdornment position="end">
                <IconButton
                  size="small"
                  onClick={() => setShowPassword((prev) => !prev)}
                  edge="end"
                  sx={{ color: '#64748b' }}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </IconButton>
              </InputAdornment>
            ),
          }}
          sx={{ '& .MuiOutlinedInput-root': { borderRadius: '12px' } }}
        />

        {/* Confirm Password Input */}
        <TextField
          name="confirmPassword"
          label="Confirm Password"
          type={showConfirmPassword ? 'text' : 'password'}
          fullWidth
          required
          inputProps={{ minLength: 8 }}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <ShieldCheck size={18} className="text-indigo-600 dark:text-indigo-400" />
              </InputAdornment>
            ),
            endAdornment: (
              <InputAdornment position="end">
                <IconButton
                  size="small"
                  onClick={() => setShowConfirmPassword((prev) => !prev)}
                  edge="end"
                  sx={{ color: '#64748b' }}
                >
                  {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </IconButton>
              </InputAdornment>
            ),
          }}
          sx={{ '& .MuiOutlinedInput-root': { borderRadius: '12px' } }}
        />

        {/* Submit Action Button */}
        <Button
          type="submit"
          variant="contained"
          fullWidth
          size="large"
          disabled={mutation.isPending}
          sx={{
            py: 1.4,
            fontWeight: 800,
            borderRadius: '12px',
            textTransform: 'none',
            fontSize: '0.95rem',
            background: 'linear-gradient(135deg, #4f46e5 0%, #6366f1 50%, #8b5cf6 100%)',
            boxShadow: '0 6px 25px -4px rgba(79, 70, 229, 0.4)',
            '&:hover': {
              background: 'linear-gradient(135deg, #4338ca 0%, #4f46e5 50%, #7c3aed 100%)',
            },
          }}
        >
          {mutation.isPending ? 'Creating Account...' : 'Register Account'}
        </Button>

        {/* Login Navigation Link */}
        <div className="pt-2 text-center text-xs font-medium text-slate-600 dark:text-slate-400">
          Already registered?{' '}
          <Link
            className="group inline-flex items-center gap-1 font-bold text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300"
            to="/login"
          >
            <span>Login to your account</span>
            <ArrowRight size={14} className="transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>
      </form>
    </AuthShell>
  );
}
