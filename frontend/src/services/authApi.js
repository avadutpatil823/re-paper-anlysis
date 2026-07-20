import { apiClient } from './apiClient.js';
import { tokenStore } from './tokenStore.js';

export async function login(payload) {
  const { data } = await apiClient.post('/auth/login', payload);
  tokenStore.setSession(data);
  return data;
}

export async function register(payload) {
  const { data } = await apiClient.post('/auth/register', payload);
  tokenStore.setSession(data);
  return data;
}

export async function forgotPassword(payload) {
  const { data } = await apiClient.post('/auth/forgot-password', payload);
  return data;
}

export async function getProfile() {
  const { data } = await apiClient.get('/auth/profile');
  return data;
}

